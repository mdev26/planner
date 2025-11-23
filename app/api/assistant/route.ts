import { NextResponse } from "next/server";

type AssistantBody = {
  prompt: string;
  areaName?: string;
};

const MODEL = "gpt-4o-mini";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured." },
      { status: 400 }
    );
  }

  let body: AssistantBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.prompt?.trim()) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  const systemPrompt =
    "You are Atlas, a helpful planning assistant. When given a short brief and optional area context, return a concise JSON array of tasks with `title`, optional `description`, optional `dueDate` (ISO or natural language), and optional `priority` (low, medium, high). Respond ONLY with JSON.";

  const userPrompt = `Brief: ${body.prompt}${
    body.areaName ? `\nArea: ${body.areaName}` : ""
  }`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json(
        { error: "Assistant request failed", details: error },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content =
      data.choices?.[0]?.message?.content ??
      JSON.stringify([{ title: "Untitled task" }]);

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = [{ title: content }];
    }

    return NextResponse.json({ suggestions: parsed });
  } catch (error) {
    return NextResponse.json(
      { error: "Assistant request failed", details: String(error) },
      { status: 500 }
    );
  }
}
