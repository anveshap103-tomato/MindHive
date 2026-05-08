/**
 * localStorage utility with expiration support.
 */

export function setItem(key, value, ttlMinutes = null) {
  const item = {
    value,
    timestamp: Date.now(),
    ...(ttlMinutes && { expiry: Date.now() + ttlMinutes * 60 * 1000 }),
  };
  try {
    localStorage.setItem(key, JSON.stringify(item));
  } catch (e) {
    console.warn('localStorage setItem failed:', e);
  }
}

export function getItem(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const item = JSON.parse(raw);
    if (item.expiry && Date.now() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch (e) {
    console.warn('localStorage getItem failed:', e);
    return null;
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('localStorage removeItem failed:', e);
  }
}
