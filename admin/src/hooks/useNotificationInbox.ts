import { useState, useMemo, useCallback, useEffect } from "react";
import {
  getDismissedNotificationIds,
  dismissNotificationId as persistDismiss,
} from "@/utils/notificationDismissals";

/**
 * Dismissed IDs in sessionStorage; re-syncs when any code path calls dismiss.
 */
export function useNotificationInbox() {
  const [bump, setBump] = useState(0);
  const dismissed = useMemo(() => getDismissedNotificationIds(), [bump]);

  useEffect(() => {
    const onSync = () => setBump((x) => x + 1);
    window.addEventListener("hp-notifications-dismiss-sync", onSync);
    return () => window.removeEventListener("hp-notifications-dismiss-sync", onSync);
  }, []);

  const dismiss = useCallback((id: string) => {
    persistDismiss(id);
  }, []);
  return { dismissed, dismiss };
}
