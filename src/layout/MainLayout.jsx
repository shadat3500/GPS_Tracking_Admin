import { Outlet } from "react-router-dom";
import Sidebar from "../component/Main/Sidebar/Sidebar";
import Header from "../component/Main/Header/Header";
import { useState } from "react";

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  return (
    <main className="w-full min-h-screen flex relative bg-gray-50">
      <Sidebar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Content */}
      <section className="flex-1 flex flex-col min-h-screen w-full md:ml-[200px] lg:ml-[220px] xl:ml-[240px]">
        <Header toggleSidebar={toggleSidebar} />
        <div className="flex-1 px-3 sm:px-4 lg:px-6 pb-6">
          <Outlet />
        </div>
      </section>

      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[1100] md:hidden"
          onClick={toggleSidebar}
        />
      )}
    </main>
  );
};

export default MainLayout;
