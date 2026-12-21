import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import AdminSideBar from '../AdminSideBar';
import AdminNavBar from '../AdminNavBar';

const ROUTE_TITLES: Record<string, string> = {
  '/admin': 'Income Dashboard',
  '/admin/categories': 'Categories',
  '/admin/orders': 'Orders',
  '/admin/carts': 'Carts',
  '/admin/users': 'Users',
  '/admin/addresses': 'Addresses',
};

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const location = useLocation();

  const activeTitle = ROUTE_TITLES[location.pathname] ?? 'Admin Dashboard';

  return (
    <div className="min-h-screen flex bg-[#F9F8F6] text-[#1A1C1A] w-full">
      {/* Push Sidebar (takes layout space, never overlays) */}
      <AdminSideBar isOpen={isSidebarOpen} />

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 transition-all ease-in-out duration-300">
        <AdminNavBar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          activeTitle={activeTitle}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-8xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;