import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";

const formatTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function NotificationBell() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await getMyNotifications();
      setNotifications(response.notifications || []);
      setUnreadCount(response.unreadCount || 0);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      setUpdating(true);
      await markAllNotificationsRead();
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark notifications as read:", error);
    } finally {
      setUpdating(false);
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationRead(item._id);
        setNotifications((current) => current.map((notification) =>
          notification._id === item._id ? { ...notification, isRead: true } : notification
        ));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      }
    }

    setOpen(false);
    if (item.complaint?._id) {
      navigate(user?.role === "citizen"
        ? `/citizen/complaints/${item.complaint._id}`
        : `/staff/complaints/${item.complaint._id}`);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications();
        }}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        className="relative rounded-xl border border-[#DDE4D6] bg-white p-2.5 text-[#365344] transition hover:bg-[#F2F5ED]"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5E86C] px-1 text-[10px] font-black text-[#123D2C]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[min(92vw,390px)] overflow-hidden rounded-2xl border border-[#DDE4D6] bg-white shadow-2xl shadow-[#123D2C]/15">
          <div className="flex items-center justify-between border-b border-[#E8ECE3] px-4 py-4">
            <div>
              <h3 className="font-bold text-[#123D2C]">Notifications</h3>
              <p className="mt-0.5 text-xs text-gray-500">{unreadCount} unread</p>
            </div>
            <button type="button" onClick={handleMarkAllRead} disabled={!unreadCount || updating} className="flex items-center gap-1.5 text-xs font-semibold text-[#668D3D] hover:text-[#123D2C] disabled:opacity-40">
              {updating ? <LoaderCircle size={14} className="animate-spin" /> : <CheckCheck size={14} />}
              Mark all read
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-gray-500"><LoaderCircle size={17} className="animate-spin" /> Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-gray-500">You're all caught up. New updates will appear here.</p>
            ) : notifications.map((item) => (
              <button
                type="button"
                key={item._id}
                onClick={() => handleNotificationClick(item)}
                className={`block w-full border-b border-[#F0F2EC] px-4 py-4 text-left transition hover:bg-[#F7F9F4] ${item.isRead ? "bg-white" : "bg-[#F4F7EE]"}`}
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.isRead ? "bg-gray-300" : "bg-[#83A947]"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#123D2C]">{item.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-gray-600">{item.message}</span>
                    <span className="mt-2 block text-[10px] text-gray-400">{formatTime(item.createdAt)}</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
