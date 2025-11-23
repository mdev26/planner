import { format } from "date-fns";
import type { ClassValue } from "clsx";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const todayISO = () => new Date().toISOString().split("T")[0];

export const formatDate = (date?: string) => {
  if (!date) return "No date";
  try {
    return format(new Date(date), "EEE, MMM d");
  } catch {
    return date;
  }
};
