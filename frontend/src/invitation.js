export function invitationToken(value) {
  const input = value.trim();
  if (/^[A-Za-z0-9_-]{20,200}$/.test(input)) return input;

  try {
    const link = new URL(input, 'http://localhost');
    if (!['http:', 'https:'].includes(link.protocol)) return '';
    const pathToken = link.pathname.match(/^\/(?:join|login\/candidate)\/([^/]+)\/?$/)?.[1];
    if (!pathToken && !/^\/(?:join|login\/candidate)\/?$/.test(link.pathname)) return '';
    const token = link.searchParams.get('token')?.trim() ?? (pathToken ? decodeURIComponent(pathToken) : '');
    return /^[A-Za-z0-9_-]{20,200}$/.test(token) ? token : '';
  } catch {
    return '';
  }
}
