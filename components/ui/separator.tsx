"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Separator = ({
  className,
  orientation = "horizontal"
}: {
  className?: string;
  orientation?: "horizontal" | "vertical";
}) => (
  <div
    role="separator"
    className={cn(
      "bg-border",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className
    )}
  />
);
