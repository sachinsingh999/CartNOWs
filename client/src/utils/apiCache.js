import axios from "axios";

// In-memory cache map holding { inFlight, data, timestamp, ttl }
const cache = new Map();
const STORAGE_PREFIX = "cartnow_api_";

const stableStringify = (obj) => {
  if (!obj || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return JSON.stringify(obj.map((v) => (typeof v === "object" ? JSON.parse(stableStringify(v)) : v)));
  const sorted = {};
  Object.keys(obj)
    .sort()
    .forEach((k) => {
      if (obj[k] !== undefined) sorted[k] = obj[k];
    });
  return JSON.stringify(sorted);
};

/**
 * Generate a unique deterministic cache key based on method, URL, options, and body
 */
const generateCacheKey = (url, config = {}, method = "GET", body = undefined) => {
  try {
    return stableStringify({
      method,
      url,
      params: config?.params,
      headers: config?.headers,
      body,
    });
  } catch (e) {
    return `${method}_${url}_${Date.now()}`;
  }
};

const readFromStorage = (key) => {
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data !== undefined) {
      return parsed;
    }
  } catch (e) {}
  return null;
};

const writeToStorage = (key, data, ttl) => {
  const payload = JSON.stringify({ data, timestamp: Date.now(), ttl });
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, payload);
  } catch (e) {
    // Evict older cartnow_api_ entries if sessionStorage quota is tight
    try {
      const apiKeys = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          let ts = 0;
          try {
            ts = JSON.parse(sessionStorage.getItem(k) || "{}").timestamp || 0;
          } catch {}
          apiKeys.push({ k, ts });
        }
      }
      apiKeys.sort((a, b) => a.ts - b.ts);
      const evictCount = Math.max(1, Math.ceil(apiKeys.length / 2));
      for (let i = 0; i < evictCount; i++) {
        sessionStorage.removeItem(apiKeys[i].k);
      }
      sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, payload);
    } catch {}
  }
};

const removeFromStorage = (key) => {
  try {
    sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch (e) {}
};

/**
 * Synchronously retrieve cached data if available (from memory or sessionStorage).
 * Allows components to render immediately in 0ms without waiting for network.
 */
export const getSyncCachedData = (url, config = {}, options = {}) => {
  const { method = "GET", body = undefined, allowStale = false, maxStaleMs = 1800000 } = options;
  const key = generateCacheKey(url, config, method, body);
  const now = Date.now();

  const isValid = (entry) => {
    if (!entry || !entry.data) return false;
    const age = now - entry.timestamp;
    if (age < (entry.ttl || 300000)) return true;
    return allowStale && age < maxStaleMs;
  };

  // 1. Check in-memory cache
  const memCached = cache.get(key);
  if (isValid(memCached)) {
    return memCached.data;
  }

  // 2. Check sessionStorage cache and hydrate memory cache
  const parsed = readFromStorage(key);
  if (isValid(parsed)) {
    cache.set(key, {
      inFlight: null,
      data: parsed.data,
      timestamp: parsed.timestamp,
      ttl: parsed.ttl || 300000,
    });
    return parsed.data;
  }

  return null;
};

const performCachedRequest = (method, url, body, config = {}, ttl = 300000, options = {}) => {
  const { forceRefresh = false, onRevalidate = null } = options;
  const key = generateCacheKey(url, config, method, body);
  const now = Date.now();

  let cached = cache.get(key);
  if (!cached) {
    const stored = readFromStorage(key);
    if (stored) {
      cached = {
        inFlight: null,
        data: stored.data,
        timestamp: stored.timestamp,
        ttl: stored.ttl || ttl,
      };
      cache.set(key, cached);
    }
  }

  // Deduplicate identical concurrent in-flight requests
  if (!forceRefresh && cached?.inFlight) {
    return cached.inFlight;
  }

  const isFresh = cached?.data && now - cached.timestamp < (cached.ttl || ttl);

  // Fresh cache hit (from memory or hydrated from sessionStorage)
  if (!forceRefresh && isFresh) {
    return Promise.resolve({ data: cached.data, status: 200, cached: true });
  }

  const executeNetwork = () => {
    const reqPromise =
      method === "POST"
        ? axios.post(url, body, config)
        : axios.get(url, config);

    const promise = reqPromise
      .then((res) => {
        if (res?.data) {
          cache.set(key, {
            inFlight: null,
            data: res.data,
            timestamp: Date.now(),
            ttl,
          });
          writeToStorage(key, res.data, ttl);
        } else {
          const existing = cache.get(key);
          if (existing) existing.inFlight = null;
        }
        return res;
      })
      .catch((err) => {
        const existing = cache.get(key);
        if (existing?.data) {
          existing.inFlight = null;
        } else {
          cache.delete(key);
          removeFromStorage(key);
        }
        throw err;
      });

    cache.set(key, {
      inFlight: promise,
      data: cached?.data || null,
      timestamp: cached?.timestamp || 0,
      ttl,
    });

    return promise;
  };

  // True Stale-While-Revalidate when caller provides an onRevalidate callback
  if (!forceRefresh && cached?.data && typeof onRevalidate === "function") {
    executeNetwork()
      .then((freshRes) => {
        onRevalidate(freshRes);
      })
      .catch(() => {});
    return Promise.resolve({ data: cached.data, status: 200, stale: true });
  }

  return executeNetwork();
};

/**
 * Perform a cached GET request with memory + sessionStorage hydration,
 * concurrent request deduplication, and optional SWR revalidation callback.
 */
export const cachedGet = (url, config = {}, ttl = 300000, options = {}) => {
  return performCachedRequest("GET", url, undefined, config, ttl, options);
};

/**
 * Perform a cached POST request (for read-only POST endpoints like /api/wishlist/get).
 */
export const cachedPost = (url, data = {}, config = {}, ttl = 300000, options = {}) => {
  return performCachedRequest("POST", url, data, config, ttl, options);
};

/**
 * Clear a specific cache entry, entries matching a URL substring, or the entire cache.
 */
export const clearApiCache = (url = null, config = {}) => {
  if (url) {
    // Delete exact key plus any keys whose serialized URL matches
    const getKey = generateCacheKey(url, config, "GET");
    cache.delete(getKey);
    removeFromStorage(getKey);

    for (const k of Array.from(cache.keys())) {
      if (k.includes(url)) cache.delete(k);
    }
    try {
      const keys = Object.keys(sessionStorage);
      keys.forEach((k) => {
        if (k.startsWith(STORAGE_PREFIX) && k.includes(url)) {
          sessionStorage.removeItem(k);
        }
      });
    } catch (e) {}
  } else {
    cache.clear();
    try {
      const keys = Object.keys(sessionStorage);
      keys.forEach((k) => {
        if (k.startsWith(STORAGE_PREFIX)) {
          sessionStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }
};
