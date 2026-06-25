import { useState, useRef, useEffect } from "react";
import { FiMenu } from "react-icons/fi";
import { MdNotificationsNone } from "react-icons/md";
import { IoClose } from "react-icons/io5";

const demoNotifications = [
  { _id: "1", msg: "New agency 'Mahmudul Hasan' has been registered successfully.", createdAt: new Date(Date.now() - 2 * 60000).toISOString() },
  { _id: "2", msg: "Visitor count reached 500 for the Tech Summit 2025 event.", createdAt: new Date(Date.now() - 45 * 60000).toISOString() },
  { _id: "3", msg: "Payment failed for booking #TK-00293. Please review.", createdAt: new Date(Date.now() - 3 * 3600000).toISOString() },
  { _id: "4", msg: "Group 'Dhaka Travelers' has been created by Rakib Hasan.", createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: "5", msg: "System maintenance scheduled for Sunday 2:00 AM – 4:00 AM.", createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
];

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
};

const NotificationDrawer = ({ open, onClose }) => {
  const drawerRef = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (open && drawerRef.current && !drawerRef.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  return (
    <>
      <div className={`fixed inset-0 bg-black/50 z-[1200] transition-opacity duration-300 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} />
      <div ref={drawerRef} className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white border-l border-gray-100 z-[1300] flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h2 className="text-gray-900 text-base font-bold">Notifications</h2>
            <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-semibold">{demoNotifications.length}</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-gray-800 transition-colors">
            <IoClose size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {demoNotifications.map((notif) => (
            <div key={notif._id} className="flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-red-50">
                <MdNotificationsNone size={16} className="text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 leading-relaxed">{notif.msg}</p>
                <p className="text-xs text-gray-400 mt-1.5">{formatTime(notif.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="w-full py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Close
          </button>
        </div>
      </div>
    </>
  );
};

const Header = ({ toggleSidebar }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const notifCount = demoNotifications.length;

  return (
    <>
      <div className="w-full px-4 py-3 flex bg-white justify-between items-center border-b border-gray-100 sticky top-0 left-0 z-[1050] shadow-sm">
        {/* Left — hamburger (mobile) + title */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-gray-700 hover:text-gray-900 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={toggleSidebar}
          >
            <FiMenu size={22} />
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">Welcome, Admin</h2>
            <p className="text-[#fe3838] text-xs font-medium">Have a nice day!</p>
          </div>
        </div>

        {/* Right — bell + avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
          >
            <MdNotificationsNone className="text-gray-500" size={22} />
            {notifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 text-white text-[9px] font-bold flex items-center justify-center bg-red-500 rounded-full">
                {notifCount > 9 ? "9+" : notifCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <img
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-red-100 object-cover"
              src="https://ui-avatars.com/api/?name=Admin&background=fe3838&color=fff&size=64"
              alt="Admin"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 leading-tight">Admin</p>
              <p className="text-xs text-gray-400">Super Admin</p>
            </div>
          </div>
        </div>
      </div>

      <NotificationDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
};

export default Header;
