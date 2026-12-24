import localFont from "next/font/local";

/** Main text files are preloaded. next/font adds a size-matched fallback, so nothing jumps when they arrive. */
export const display = localFont({ src: "../fonts/baloo-latin.woff2", weight: "600 800", display: "swap", variable: "--f-display", adjustFontFallback: "Arial" });
export const body = localFont({ src: "../fonts/dmsans-latin.woff2", weight: "400 700", display: "swap", variable: "--f-body", adjustFontFallback: "Arial" });
