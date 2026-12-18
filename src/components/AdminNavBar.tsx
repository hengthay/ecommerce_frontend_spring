interface AdminNavBarProps {
  isSidebarOpen: boolean,
  onToggleSidebar: () => void,
  activeTitle: string
}

const AdminNavBar = ({ isSidebarOpen, onToggleSidebar, activeTitle } : AdminNavBarProps) => {
  return (
    <header className="h-16 bg-[#F9F8F6] border-b border-[#E4E2DC] px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={isSidebarOpen}
          className="p-2 rounded-lg text-[#1A1C1A] hover:bg-[#ECEAE4] border border-transparent hover:border-[#DCD9D0] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1B4332]/30"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" />
            <line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" />
            <line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" />
          </svg>
        </button>

        <div className="flex items-center gap-2 text-sm text-[#6B706C]">
          <span className="font-medium text-[#1A1C1A]">{activeTitle}</span>
        </div>
      </div>
    </header>
  );
};

export default AdminNavBar;