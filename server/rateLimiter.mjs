const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_CLIENTS = 2_048;

function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/**
 * Creates an in-memory sliding-window limiter with bounded per-client state.
 * This is a per-process guardrail; multi-instance deployments also need edge/shared limits.
 */
export function createRateLimiter({
  windowMs = DEFAULT_WINDOW_MS,
  maxRequestsPerClient = 30,
  maxRequestsGlobal = 60,
  maxClients = DEFAULT_MAX_CLIENTS,
  now = Date.now,
} = {}) {
  const duration = positiveInteger(windowMs, DEFAULT_WINDOW_MS);
  const perClientLimit = positiveInteger(maxRequestsPerClient, 30);
  const globalLimit = positiveInteger(maxRequestsGlobal, 60);
  const clientCapacity = positiveInteger(maxClients, DEFAULT_MAX_CLIENTS);
  const clientRequests = new Map();
  let globalRequests = [];

  function pruneExpiredClients(timestamp) {
    for (const [clientId, state] of clientRequests) {
      if (timestamp - state.lastSeen >= duration) {
        clientRequests.delete(clientId);
      } else {
        // Map order is least-recently-used first, so newer entries cannot be expired.
        break;
      }
    }
  }

  function allow(clientId) {
    const timestamp = now();
    globalRequests = globalRequests.filter((requestTime) => timestamp - requestTime < duration);
    if (globalRequests.length >= globalLimit) return false;

    const key = String(clientId || 'unknown').slice(0, 128);
    const previous = clientRequests.get(key);
    const recent = (previous?.requests ?? []).filter((requestTime) => timestamp - requestTime < duration);

    // Touch the key to keep least-recently-used entries at the front of the map.
    clientRequests.delete(key);
    pruneExpiredClients(timestamp);

    if (recent.length >= perClientLimit) {
      clientRequests.set(key, { requests: recent, lastSeen: timestamp });
      return false;
    }

    while (!clientRequests.has(key) && clientRequests.size >= clientCapacity) {
      const leastRecentlyUsed = clientRequests.keys().next().value;
      if (leastRecentlyUsed === undefined) break;
      clientRequests.delete(leastRecentlyUsed);
    }

    recent.push(timestamp);
    clientRequests.set(key, { requests: recent, lastSeen: timestamp });
    globalRequests.push(timestamp);
    return true;
  }

  return {
    allow,
    get clientCount() {
      return clientRequests.size;
    },
    get globalRequestCount() {
      return globalRequests.length;
    },
  };
}
