export function requestProtocol(req, trustProxyHeaders) {
  if (trustProxyHeaders) {
    const forwardedProtocol = String(req.headers['x-forwarded-proto'] ?? '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (forwardedProtocol === 'http' || forwardedProtocol === 'https') return forwardedProtocol;
  }
  return req.socket.encrypted ? 'https' : 'http';
}

export function securityHeaders(req, contentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'", trustProxyHeaders = false) {
  const headers = {
    'content-security-policy': contentSecurityPolicy,
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  };
  if (requestProtocol(req, trustProxyHeaders) === 'https') {
    headers['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
  }
  return headers;
}
