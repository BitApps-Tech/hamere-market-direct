const STORAGE_KEY = "hp_admin_dismissed_notifications";

export function getDismissedNotificationIds(): Set<string> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((x) => typeof x === "string"));
  } catch {
    return new Set();
  }
}

const SYNC_EVENT = "hp-notifications-dismiss-sync";

export function dismissNotificationId(id: string): void {
  const s = getDismissedNotificationIds();
  if (s.has(id)) return;
  s.add(id);
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...s]));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SYNC_EVENT));
  }
}
