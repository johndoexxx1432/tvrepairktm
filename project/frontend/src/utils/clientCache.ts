export type CacheEnvelope<T> = {
  data: T;
  updatedAt: number;
  version: number;
};

const CACHE_PREFIX = "tvrepair-cache";
const CURRENT_VERSION = 1;

const safeStorage = () => {
  if (typeof window === "undefined") return null;
  try {
    const storage = window.localStorage;
    const testKey = `${CACHE_PREFIX}:test`;
    storage.setItem(testKey, "1");
    storage.removeItem(testKey);
    return storage;
  } catch {
    return null;
  }
};

export const buildCacheKey = (key: string) => `${CACHE_PREFIX}:${key.replace(/^:+/, "")}`;

export const readCache = <T,>(key: string): CacheEnvelope<T> | null => {
  const storage = safeStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(buildCacheKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (parsed?.version !== CURRENT_VERSION || !("data" in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeCache = <T,>(key: string, data: T) => {
  const storage = safeStorage();
  if (!storage) return;

  try {
    const payload: CacheEnvelope<T> = {
      data,
      updatedAt: Date.now(),
      version: CURRENT_VERSION,
    };
    storage.setItem(buildCacheKey(key), JSON.stringify(payload));
  } catch (error) {
    console.warn(`Unable to write cache for ${key}:`, error);
  }
};

export const removeCache = (key: string) => {
  const storage = safeStorage();
  if (!storage) return;
  storage.removeItem(buildCacheKey(key));
};

export const cachedFetch = async <T,>(
  key: string,
  fetcher: () => Promise<T>,
  options: { onFreshData?: (data: T) => void; keepEmptyArrays?: boolean } = {},
): Promise<{ data: T | undefined; fromCache: boolean; updatedAt?: number }> => {
  const cached = readCache<T>(key);
  const hasUsefulCache = cached && (!Array.isArray(cached.data) || cached.data.length > 0 || options.keepEmptyArrays);

  if (hasUsefulCache) {
    fetcher()
      .then((fresh) => {
        writeCache(key, fresh);
        options.onFreshData?.(fresh);
      })
      .catch((error) => console.warn(`Background refresh failed for ${key}:`, error));

    return { data: cached.data, fromCache: true, updatedAt: cached.updatedAt };
  }

  const fresh = await fetcher();
  writeCache(key, fresh);
  return { data: fresh, fromCache: false, updatedAt: Date.now() };
};
