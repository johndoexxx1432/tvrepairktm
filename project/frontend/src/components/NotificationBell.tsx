import React, { useEffect, useState, useRef } from "react";



import { useData } from "../contexts/DataContext";
import NotificationsPanel from './NotificationsPanel';

interface NotificationBellProps {
  className?: string;
  iconClassName?: string;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ className = "", iconClassName = "" }) => {
  const { unreadNotificationCount } = useData();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const displayCount = unreadNotificationCount > 99 ? "99+" : String(unreadNotificationCount);

  const togglePanel = () => {
    setIsPanelOpen(prev => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setIsPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={bellRef}>
      <button
        onClick={togglePanel}
        className={`relative p-2 text-black hover:text-blue-600 focus:outline-none ${className}`.trim()}
        aria-label={`Toggle notifications panel. ${unreadNotificationCount} unread notifications.`}
        aria-haspopup="true"
        aria-expanded={isPanelOpen}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${iconClassName}`.trim()} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadNotificationCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-[1.15rem] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-5 text-white ring-2 ring-white">
            {displayCount}
          </span>
        )}
      </button>
      {isPanelOpen && <NotificationsPanel onClose={() => setIsPanelOpen(false)} />}
    </div>
  );
};

export default NotificationBell;
