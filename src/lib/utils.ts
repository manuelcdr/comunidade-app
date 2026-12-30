import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "/comunidade/" and "/comunidade" are the same page: static hosting adds the final slash. */
export const pagePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";
