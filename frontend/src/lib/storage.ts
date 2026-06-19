/**
 * Safe LocalStorage utilities that swallow parsing errors and return default values.
 */

export function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (err) {
    console.error(`[Storage] Error reading localStorage key "${key}":`, err);
    return defaultValue;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[Storage] Error setting localStorage key "${key}":`, err);
  }
}
