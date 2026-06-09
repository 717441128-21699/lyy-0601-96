interface StorageItem<T> {
  value: T;
  expiresAt?: number;
}

export const storage = {
  get<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultValue ?? null;

      const parsed: StorageItem<T> = JSON.parse(item);

      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem(key);
        return defaultValue ?? null;
      }

      return parsed.value;
    } catch {
      return defaultValue ?? null;
    }
  },

  set<T>(key: string, value: T, ttl?: number): void {
    try {
      const item: StorageItem<T> = { value };
      if (ttl) {
        item.expiresAt = Date.now() + ttl * 1000;
      }
      localStorage.setItem(key, JSON.stringify(item));
    } catch {
      console.warn(`Failed to save ${key} to localStorage`);
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  has(key: string): boolean {
    try {
      const item = localStorage.getItem(key);
      if (!item) return false;

      const parsed: StorageItem<unknown> = JSON.parse(item);
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem(key);
        return false;
      }

      return true;
    } catch {
      return false;
    }
  },

  clear(): void {
    localStorage.clear();
  },

  getExpiry(key: string): number | null {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;

      const parsed: StorageItem<unknown> = JSON.parse(item);
      return parsed.expiresAt ?? null;
    } catch {
      return null;
    }
  },
};
