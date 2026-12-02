import * as React from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Bell, RefreshCw, ExternalLink, ShoppingBag, MessageSquare, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetNotificationsQuery, useMarkMessageAsReadMutation } from "@/api/apiSlice";
import { useNotificationInbox } from "@/hooks/useNotificationInbox";
import {
  type InboxNotification,
  getNotificationTargetPath,
  applyNotificationAction,
} from "@/lib/notificationNavigation";
import { cn } from "@/lib/utils";

function iconForType(type: string) {
  if (type === "order") return ShoppingBag;
  if (type === "message") return MessageSquare;
  if (type === "alert") return AlertTriangle;
  return Bell;
}

export function NotificationsModern() {
  const navigate = useNavigate();
  const location = useLocation();
  const focusId = (location.state as { focusId?: string } | null)?.focusId;
  const { data, isLoading, refetch } = useGetNotificationsQuery(undefined);
  const [markRead] = useMarkMessageAsReadMutation();
  const { dismissed, dismiss } = useNotificationInbox();

  const rawList: InboxNotification[] = (data?.data as InboxNotification[]) || [];
  const list = React.useMemo(
    () => rawList.filter((n) => !dismissed.has(n.id)),
    [rawList, dismissed]
  );

  const rowRefs = React.useRef<Record<string, HTMLLIElement | null>>({});

  React.useEffect(() => {
    if (!focusId) return;
    const el = rowRefs.current[focusId];
    if (el) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [focusId, list]);

  const [busyId, setBusyId] = React.useState<string | null>(null);

  const onOpen = async (n: InboxNotification) => {
    setBusyId(n.id);
    try {
      await applyNotificationAction(n, (id) => markRead(id).unwrap(), dismiss);
      await refetch();
    } catch {
      toast.error("Could not update this notification. Try again.");
    } finally {
      setBusyId(null);
    }
    navigate(getNotificationTargetPath(n));
  };

  const onRowActivate = async (n: InboxNotification) => {
    setBusyId(n.id);
    try {
      await applyNotificationAction(n, (id) => markRead(id).unwrap(), dismiss);
      await refetch();
    } catch {
      toast.error("Could not mark notification.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Bell className="h-7 w-7 text-primary" />
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            In-app activity: recent orders, messages, and alerts. Open an item
            to mark it seen and jump to the right screen.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch().then(() => toast.success("Refreshed"))}
          className="shrink-0"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity feed</CardTitle>
          <CardDescription>
            {list.length} active notification{list.length === 1 ? "" : "s"}{" "}
            (dismissed session alerts stay hidden)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-10 text-center text-muted-foreground text-sm">Loading…</div>
          ) : list.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm">
              You&apos;re all caught up. New activity will show up here.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((n) => {
                const Icon = iconForType(n.type);
                const isFocus = focusId === n.id;
                return (
                  <li
                    key={n.id}
                    ref={(el) => {
                      rowRefs.current[n.id] = el;
                    }}
                    className={cn(
                      "p-4 sm:p-5 transition-colors",
                      isFocus && "bg-primary/10 ring-1 ring-inset ring-primary/30"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex gap-3 min-w-0">
                        <div className="shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-semibold text-foreground text-sm sm:text-base">
                              {n.title}
                            </h2>
                            <Badge variant="secondary" className="text-[10px] uppercase">
                              {n.type}
                            </Badge>
                            {n.unread && (
                              <span className="text-[10px] font-medium text-primary">New</span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">{n.time}</p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:items-end gap-2 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          className="w-full sm:w-auto"
                          disabled={busyId === n.id}
                          onClick={() => onOpen(n)}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open
                        </Button>
                        <button
                          type="button"
                          className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
                          disabled={busyId === n.id}
                          onClick={() => onRowActivate(n)}
                        >
                          Mark seen only
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Tip: use{" "}
        <Link to="/orders" className="text-primary hover:underline">
          Orders
        </Link>
        ,{" "}
        <Link to="/messages" className="text-primary hover:underline">
          Messages
        </Link>
        , and{" "}
        <Link to="/menu/items" className="text-primary hover:underline">
          Menu items
        </Link>{" "}
        for day-to-day work.
      </p>
    </div>
  );
}

export default NotificationsModern;
