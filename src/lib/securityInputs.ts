/** Reject browser URL normalization tricks; only same-origin relative paths are allowed. */
export function safeNextPath(value: string | null, origin: string): string | null {
  if (!value || !value.startsWith("/") || /[\\\u0000-\u0020]/.test(value)) return null;
  try {
    const url = new URL(value, origin);
    return url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

/** Quote a PostgREST filter value, escaping both parser syntax and LIKE wildcards. */
export function literalSearchPattern(value: string): string {
  const escaped = value.replace(/\\/g, "\\\\").replace(/[%_*]/g, "\\$&");
  return JSON.stringify(`%${escaped}%`);
}