import React from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../contexts/DataContext";
import { AppNotification } from "../types";

interface NotificationsPanelProps {
  onClose: () => void;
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

const normalizeLink = (link?: string | null) => {
  if (!link) return null;
  return link.replace(/^#/, "");
};

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationCount,
    isNotificationsLoading,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
  } = useData();

  const displayedNotifications = notifications.slice(0, 10);

  const handleNotificationClick = async (notification: AppNotification) => {
    await markNotificationAsRead(notification.id);
    onClose();

    const link = normalizeLink(notification.link);
    if (link) {
      if (/^https?:\/\//i.test(link)) {
        window.location.href = link;
        return;
      }
      navigate(link);
    }
  };

  const handleMarkAllRead = async () => {
    await markAllCurrentUserNotificationsAsRead();
  };
  
  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.max(Math.floor((now.getTime() - past.getTime()) / 1000), 0);

    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="absolute right-0 mt-2 flex max-h-[calc(100vh-100px)] w-[min(calc(100vw-1.5rem),24rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 focus:outline-none z-50">
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Notifications</h3>
            <p className="text-xs text-gray-500">{unreadNotificationCount} unread</p>
          </div>
          {unreadNotificationCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>
      <div className="flex-grow overflow-y-auto">
        {isNotificationsLoading && displayedNotifications.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-gray-500">Loading notifications...</p>
        ) : displayedNotifications.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-gray-500">You have no notifications yet.</p>
        ) : (
          <ul role="listbox" aria-label="Notifications list" className="divide-y divide-gray-100">
            {displayedNotifications.map((notification) => {
              const unread = !notification.isRead;
              return (
                <li
                  key={notification.id}
                  className={unread ? "bg-blue-50/80" : "bg-white"}
                  role="option"
                  aria-selected={false}
                >
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                  >
                    <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white text-lg shadow-sm ring-1 ring-gray-100" aria-hidden="true">
                      {typeIcon[String(notification.type)] || "🔔"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm font-semibold ${unread ? "text-blue-800" : "text-gray-800"}`}>
                        {notification.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-gray-600">{notification.message}</span>
                      <span className="mt-1.5 flex items-center gap-2 text-xs text-gray-400">
                        {unread && <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />}
                        {formatTimeAgo(notification.timestamp)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {notifications.length > displayedNotifications.length && (
        <div className="border-t border-gray-200 px-4 py-3 text-center text-xs font-medium text-gray-500">
          Showing latest {displayedNotifications.length} notifications
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;
