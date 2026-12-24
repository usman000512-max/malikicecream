/** Only ever redirect to a path on this site. */
export const safeNext = (value: string | null | undefined, fallback = "/account") =>
  value && value.length < 500 && /^\/(?![/\\])[\x21-\x7e]*$/.test(value) && !value.includes("\\") ? value : fallback;
