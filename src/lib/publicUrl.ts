/**
 * Public origin of this API (no trailing slash).
 * Used for absolute file URLs when the frontend is on another host.
 */
export function getPublicApiOrigin(): string {
  const raw = (
    process.env.PUBLIC_API_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    ""
  ).trim();
  return raw.replace(/\/+$/, "");
}

export function publicApiPath(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const origin = getPublicApiOrigin();
  return origin ? `${origin}${path}` : path;
}
