export function resolveExpectedOrigin(headers: {
  xForwardedHost?: string | null;
  host?: string | null;
  xForwardedProto?: string | null;
  fallbackOrigin: string;
  fallbackProtocol: string;
}): string {
  const host = headers.xForwardedHost ?? headers.host;
  if (!host) {
    return headers.fallbackOrigin;
  }
  const protocol =
    headers.xForwardedProto ?? headers.fallbackProtocol.replace(":", "");
  return `${protocol}://${host}`;
}

export function validateCsrfRequestHeaders(params: {
  contentType: string | null;
  origin: string | null;
  expectedOrigin: string;
}): boolean {
  if (
    !params.contentType ||
    !params.contentType.toLowerCase().includes("application/json")
  ) {
    return false;
  }
  if (!params.origin) {
    return false;
  }
  return params.origin === params.expectedOrigin;
}
