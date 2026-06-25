/* eslint-disable react/prop-types */
import { useState } from "react";
import { IoIosLogOut } from "react-icons/io";
import { IoSettingsSharp } from "react-icons/io5";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logoutUser } from "../../../redux/features/auth/authSlice";
import { MdDashboard, MdOutlineSos, MdCampaign, MdOutlineWatch, MdGroup } from "react-icons/md";
import { RxCross1 } from "react-icons/rx";
import { LuMapPin } from "react-icons/lu";

const NAV = [
  { path: "/",              name: "Dashboard",     icon: <MdDashboard size={20} /> },
  { path: "/groups",        name: "Groups",        icon: <MdGroup size={20} /> },
  { path: "/live-map",      name: "Live Map",      icon: <LuMapPin size={20} /> },
  { path: "/alerts-sos",    name: "Alerts / SOS",  icon: <MdOutlineSos size={20} /> },
  { path: "/devices",       name: "Devices",       icon: <MdOutlineWatch size={20} /> },
  { path: "/announcements", name: "Announcements", icon: <MdCampaign size={20} /> },
  { path: "/settings",      name: "Settings",      icon: <IoSettingsSharp size={20} /> },
];

function NavItems({ onItemClick }) {
  return (
    <ul className="flex flex-col gap-1 px-3">
      {NAV.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          onClick={onItemClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-[#fe3838] text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`
          }
        >
          {item.icon}
          <span>{item.name}</span>
        </NavLink>
      ))}
    </ul>
  );
}

const Sidebar = ({ isSidebarOpen, toggleSidebar }) => {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const [showModal, setShowModal] = useState(false);

  const handleLogout = () => {
    dispatch(logoutUser());
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth/login");
  };

  return (
    <div className="relative">
      {/* ── Desktop Sidebar ──────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-full md:w-[200px] lg:w-[220px] xl:w-[240px] h-full bg-white border-r border-gray-100 fixed top-0 left-0 z-[1100]">
        {/* Logo */}
        <Link to="/" className="flex justify-center items-center pt-6 pb-5 px-4 border-b border-gray-100">
          <img src="/Auth/logo.png" alt="logo" className="w-32 rounded" />
        </Link>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4">
          <NavItems />
        </nav>

        {/* Logout */}
        <div className="border-t border-gray-100 p-3">
          <button
            onClick={() => setShowModal(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <IoIosLogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Mobile Sidebar ────────────────────────────────── */}
      <div
        className={`fixed top-0 left-0 z-[1200] flex flex-col w-64 h-full bg-white border-r border-gray-100 shadow-xl transform transition-transform duration-300 ease-in-out md:hidden ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
          <img src="/Auth/logo.png" alt="logo" className="w-24 rounded" />
          <button onClick={toggleSidebar} className="text-gray-500 hover:text-gray-800 p-1">
            <RxCross1 size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <NavItems onItemClick={toggleSidebar} />
        </nav>

        <div className="border-t border-gray-100 p-3">
          <button
            onClick={() => { setShowModal(true); toggleSidebar(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <IoIosLogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* ── Logout Confirm Modal ─────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[1300]">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-80">
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Confirm Logout</h3>
            <p className="text-sm text-gray-500 mb-6 text-center">Are you sure you want to log out?</p>
            <div className="flex gap-3">
              <button onClick={handleLogout}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-semibold hover:bg-red-600 transition-colors">
                Yes, Logout
              </button>
              <button onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
