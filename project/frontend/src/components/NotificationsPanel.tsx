import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useData } from "../contexts/DataContext";
import { useToast } from "../contexts/ToastContext";
import { subscribeUser, getPushPermissionState, PushPermissionState } from "../services/pushService";
import { AppNotification } from "../types";
import { isExternalNotificationLink, resolveNotificationLink } from "../utils/notificationNavigation";

interface NotificationsPanelProps {
  onClose: () => void;
  fullPage?: boolean;
}

const typeIcon: Record<string, string> = {
  REPAIR_SUBMITTED: "🛠️",
  REPAIR_STATUS_CHANGED: "🔄",
  QUOTE_CREATED: "💬",
  QUOTE_APPROVED: "✅",
  QUOTE_DECLINED: "⚠️",
  PICKUP_SCHEDULED: "🚚",
  DELIVERY_SCHEDULED: "📦",
  WARRANTY_CLAIM_SUBMITTED: "🛡️",
  WARRANTY_CLAIM_UPDATED: "📝",
};

type FilterKey = "all" | "unread" | "repairs" | "quotes" | "warranty";

const filterLabels: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "repairs", label: "Repairs" },
  { key: "quotes", label: "Quotes" },
  { key: "warranty", label: "Warranty" },
];

const matchesFilter = (notification: AppNotification, filter: FilterKey) => {
  const type = String(notification.type);
  if (filter === "unread") return !notification.isRead;
  if (filter === "repairs") return type.includes("REPAIR") || type.includes("PICKUP") || type.includes("DELIVERY");
  if (filter === "quotes") return type.includes("QUOTE");
  if (filter === "warranty") return type.includes("WARRANTY");
  return true;
};

const formatTimeAgo = (timestamp: string) => {
  const diffInSeconds = Math.max(Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000), 0);
  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ onClose, fullPage = false }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [pushPermission, setPushPermission] = useState<PushPermissionState>(getPushPermissionState());
  const [isEnablingPush, setIsEnablingPush] = useState(false);
  const {
    notifications,
    unreadNotificationCount,
    isNotificationsLoading,
    hasMoreNotifications,
    fetchNotifications,
    loadMoreNotifications,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
    deleteCurrentUserNotification,
  } = useData();

  useEffect(() => {
    fetchNotifications({ silent: notifications.length > 0 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (fullPage) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [fullPage, onClose]);

  const filteredNotifications = useMemo(
    () => notifications.filter((notification) => matchesFilter(notification, filter)),
    [filter, notifications],
  );

  const handleNotificationClick = async (notification: AppNotification) => {
    markNotificationAsRead(notification.id).catch(() => undefined);
    const link = resolveNotificationLink(notification, currentUser);
    if (!fullPage) onClose();

    if (isExternalNotificationLink(link)) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(link);
  };

  const handleEnablePush = async () => {
    setIsEnablingPush(true);
    try {
      await subscribeUser();
      setPushPermission(getPushPermissionState());
      addToast("Push notifications enabled on this device.", "success");
    } catch (error: any) {
      setPushPermission(getPushPermissionState());
      addToast(error?.message || "Could not enable push notifications.", "warning");
    } finally {
      setIsEnablingPush(false);
    }
  };

  const content = (
    <div
      ref={panelRef}
      role={fullPage ? undefined : "dialog"}
      aria-modal={fullPage ? undefined : "true"}
      aria-labelledby="notifications-title"
      className={fullPage ? "mx-auto flex min-h-[70vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200" : "fixed inset-0 z-[100] flex bg-slate-950/45 backdrop-blur-sm sm:justify-end"}
      onClick={(event) => event.stopPropagation()}
    >
      <div className={fullPage ? "flex min-h-[70vh] flex-col" : "flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-2xl sm:rounded-l-3xl"}>
        <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="notifications-title" className="text-xl font-bold text-slate-950">Notifications</h2>
              <p className="mt-1 text-sm text-slate-500">{unreadNotificationCount} unread notification{unreadNotificationCount === 1 ? "" : "s"}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => fetchNotifications()} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" type="button">Refresh</button>
              {unreadNotificationCount > 0 && (
                <button onClick={markAllCurrentUserNotificationsAsRead} className="rounded-full bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700" type="button">Mark all read</button>
              )}
              {!fullPage && (
                <button ref={closeButtonRef} onClick={onClose} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Close notifications" type="button">✕</button>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {filterLabels.map((item) => (
              <button key={item.key} onClick={() => setFilter(item.key)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${filter === item.key ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} type="button">
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Push permission: <strong>{pushPermission}</strong>{pushPermission === "denied" ? " — enable it from browser settings to receive alerts." : ""}
              </span>
              {(pushPermission === "default" || pushPermission === "granted") && (
                <button onClick={handleEnablePush} disabled={isEnablingPush || pushPermission === "granted"} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-blue-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-60" type="button">
                  {pushPermission === "granted" ? "Enabled" : isEnablingPush ? "Enabling..." : "Enable notifications"}
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50/60">
          {isNotificationsLoading && notifications.length === 0 ? (
            <p className="px-6 py-16 text-center text-sm text-slate-500">Loading notifications...</p>
          ) : filteredNotifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-4xl" aria-hidden>🔔</p>
              <p className="mt-3 text-base font-semibold text-slate-900">No notifications here yet.</p>
              <p className="mt-1 text-sm text-slate-500">Repair, quote, and warranty updates will appear here.</p>
            </div>
          ) : (
            <ul aria-label="Notifications list" className="divide-y divide-slate-200">
              {filteredNotifications.map((notification) => {
                const unread = !notification.isRead;
                return (
                  <li key={notification.id} className={unread ? "bg-blue-50/80" : "bg-white"}>
                    <div className="flex gap-3 px-5 py-4 sm:px-6">
                      <button type="button" onClick={() => handleNotificationClick(notification)} className="flex min-w-0 flex-1 items-start gap-3 text-left focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <span className="mt-0.5 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm ring-1 ring-slate-200" aria-hidden>{typeIcon[String(notification.type)] || "🔔"}</span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm font-bold ${unread ? "text-blue-900" : "text-slate-900"}`}>{notification.title}</span>
                          <span className="mt-1 block text-sm leading-6 text-slate-600">{notification.message}</span>
                          <span className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-400">{unread && <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden />} {formatTimeAgo(notification.timestamp)}</span>
                        </span>
                      </button>
                      <button type="button" onClick={() => deleteCurrentUserNotification(notification.id)} className="self-start rounded-full px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete notification: ${notification.title}`}>Delete</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {!fullPage ? <Link to="/notifications" onClick={onClose} className="text-sm font-bold text-blue-700 hover:text-blue-900">View all notifications</Link> : <span className="text-sm text-slate-500">Showing {filteredNotifications.length} notifications</span>}
            {hasMoreNotifications && (
              <button type="button" onClick={loadMoreNotifications} disabled={isNotificationsLoading} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                {isNotificationsLoading ? "Loading..." : "Load more"}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );

  if (fullPage) return content;
  return <div className="fixed inset-0 z-[100]" onClick={onClose}>{content}</div>;
};

export default NotificationsPanel;
