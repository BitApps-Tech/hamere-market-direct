import type { NavigateFunction } from "react-router-dom";

export type InboxNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  time: string;
  unread?: boolean;
  created_at?: string;
};

/** Related admin screen (from hub “Open” / quick actions). */
export function getNotificationTargetPath(n: InboxNotification): string {
  if (n.type === "order") return "/orders";
  if (n.type === "message") return "/messages";
  if (n.type === "alert") return "/menu/items";
  return "/dashboard";
}

type MarkRead = (id: number) => Promise<unknown>;

/**
 * Mark message notifications as read, dismiss other types client-side, then
 * go to the notifications hub (and let RTK refetch to refresh counts).
 */
export async function applyNotificationAction(
  n: InboxNotification,
  markMessageAsRead: MarkRead,
  dismiss: (id: string) => void
) {
  if (n.type === "message") {
    const raw = n.id.replace(/^message_/, "");
    const mid = Number.parseInt(raw, 10);
    if (!Number.isNaN(mid)) {
      try {
        await markMessageAsRead(mid);
      } catch {
        // hub still opens; count may not drop until next successful read
      }
    }
  } else {
    dismiss(n.id);
  }
}

export function goToNotificationHub(
  navigate: NavigateFunction,
  n: InboxNotification
) {
  navigate("/notifications", { state: { focusId: n.id } });
}
