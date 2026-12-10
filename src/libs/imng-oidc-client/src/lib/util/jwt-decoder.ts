export function jwtDecoder<TYPE>(rawToken?: string): TYPE | undefined {
  if (!rawToken) {
    return undefined;
  }
  const splits = rawToken?.split('.');
  if (splits?.length > 1) {
    const payload = splits[1];
    return JSON.parse(window.atob(payload)) as TYPE;
  } else {
    return undefined;
  }
}
