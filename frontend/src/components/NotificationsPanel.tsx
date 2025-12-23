import React from "react";

import { Link } from "react-router-dom";

import { useData } from "../contexts/DataContext";
import { AppNotification } from "../types";

interface NotificationsPanelProps {
  onClose: () => void;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ onClose }) => {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationAsRead,
    markAllCurrentUserNotificationsAsRead,
  } = useData();

  const displayedNotifications = notifications.slice(0, 10);

  const handleNotificationClick = (notification: AppNotification) => {
    if (!notification.isRead) {
      markNotificationAsRead(notification.id);
    }
    onClose(); 
  };

  const handleMarkAllRead = () => {
    markAllCurrentUserNotificationsAsRead();
  };
  
  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };


  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 max-h-[calc(100vh-100px)] flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
        {unreadNotificationCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs text-blue-600 hover:text-blue-800 hover:underline focus:outline-none"
          >
            Mark all as read
          </button>
        )}
      </div>
      <div className="overflow-y-auto flex-grow">
        {displayedNotifications.length === 0 ? (
          <p className="text-center text-gray-500 py-10 px-4">You have no notifications yet.</p>
        ) : (
          <ul role="listbox" aria-label="Notifications list">
            {displayedNotifications.map((notification) => (
              <li
                key={notification.id}
                className={`border-b border-gray-100 last:border-b-0 ${!notification.isRead ? "bg-blue-50" : "bg-white"}`}
                role="option"
                aria-selected={false} 
              >
                <Link
                  to={notification.link || "#"}
                  onClick={() => handleNotificationClick(notification)}
                  className={`block px-4 py-3 hover:bg-gray-100 transition-colors duration-150 ${notification.link ? "" : "pointer-events-none"}`}
                >
                  <div className="flex items-start space-x-3">
                    {!notification.isRead && (
                      <span className="mt-1 flex-shrink-0 h-2 w-2 rounded-full bg-blue-500" aria-hidden="true"></span>
                    )}
                    <div className={`flex-1 ${notification.isRead ? "pl-5" : ""}`}>
                      <p className={`text-sm font-semibold ${!notification.isRead ? "text-blue-700" : "text-gray-800"}`}>{notification.title}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-1.5">{formatTimeAgo(notification.timestamp)}</p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {notifications.length > displayedNotifications.length && (
        <div className="px-4 py-3 border-t border-gray-200 text-center">
          <Link to="/all-notifications" onClick={onClose} className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline">
            View All Notifications
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;
