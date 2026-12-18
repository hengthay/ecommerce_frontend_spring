
import React from 'react';
import { Link } from 'react-router';
import { LuLeaf, LuSearch, LuUser, LuShoppingBag, LuLogOut, LuLayoutDashboard } from 'react-icons/lu';
import { CiShop } from 'react-icons/ci';
import { MdOutlineLocalShipping } from 'react-icons/md';

interface NavBarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  cartCount?: number;
  handleOpenCart: () => void;
  isAuthenticated?: boolean;
  onLogout: () => void;
  isAdmin: boolean;
}

const NavBar: React.FC<NavBarProps> = ({
  searchQuery = '',
  onSearchChange,
  cartCount = 0,
  handleOpenCart,
  isAuthenticated = false,
  onLogout,
  isAdmin
}) => {

  console.log("Cart Quantity: ", cartCount);

  return (
    <> 
      <header className="fixed top-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border-soft">

        <div className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-16 py-2 sm:py-0">

          {/* Top navigation row */}
          <div className="h-12 sm:h-16 flex items-center justify-between gap-3">

            <Link to="/" className="flex items-center gap-2 shrink-0">
              <LuLeaf className="w-4 h-4 text-primary stroke-[2.2]" />
              <span className="font-serif text-[17px] font-medium tracking-tight text-heading">
                Loom &amp; Field
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-6 text-[13px] font-medium text-body">
              <Link to="/products" className="hover:text-heading transition-colors">
                Shop
              </Link>

              <a href="#new-arrivals" className="hover:text-heading transition-colors">
                New Arrivals
              </a>

              <Link to="/order-history" className="hover:text-heading transition-colors">
                Track Order
              </Link>
            </nav>

            <div className="hidden sm:block relative flex-1 max-w-64 ml-auto">
              <LuSearch className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search coats, linen, knits..."
                className="w-full rounded-lg border border-border bg-canvas pl-9 pr-3 py-1.5 text-[12.5px] text-heading placeholder:text-placeholder focus:bg-surface focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">

              <Link
                to={isAuthenticated ? '/profiles' : '/login'}
                aria-label={isAuthenticated ? 'Account profile' : 'Sign in'}
                className="p-2 rounded-lg text-heading hover:bg-canvas transition-colors"
              >
                <LuUser className="w-4 h-4 stroke-[1.8]" />
              </Link>

              <button
                type="button"
                onClick={handleOpenCart}
                aria-label="Open shopping bag"
                className="relative p-2 rounded-lg text-heading hover:bg-canvas transition-colors cursor-pointer"
              >
                <LuShoppingBag className="w-4 h-4 stroke-[1.8]" />

                {cartCount > 0 && (
                  <span className="absolute -top-px -right-px min-w-4 h-4 px-1 rounded-full bg-primary text-[10px] font-semibold text-white flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {isAuthenticated && onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft px-2.5 py-1.5 text-[12.5px] font-medium text-body hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                >
                  <LuLogOut title="Logout User" className="w-3.5 h-3.5 stroke-[1.9]" />
                </button>
              )}
              
              {/* admin portal to dashboard */}
              {
                isAdmin && (
                  <Link
                    to={"/admin/dashboard"}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5 text-[12.5px] font-medium text-heading hover:bg-canvas transition-colors cursor-pointer"
                    >
                    <LuLayoutDashboard title="Admin Dashboard" className="w-3.5 h-3.5 text-primary" />
                  </Link>
                )
              }
            </div>
          </div>

          {/* Mobile search row */}
          <div className="sm:hidden pb-3">
            <div className="relative w-full">
              <LuSearch className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search coats, linen, knits..."
                className="w-full rounded-lg border border-border bg-canvas pl-9 pr-3 py-2 text-[12.5px] text-heading placeholder:text-placeholder focus:bg-surface focus:border-primary focus:outline-none transition-colors"
              />
            </div>
          </div>

        </div>
      </header>

      {/* Moblie navigation */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-sm border-t border-border-soft"
      >
        <div className="grid grid-cols-4 items-center py-2 px-2 text-body">
          <Link
            to="/products"
            className="hover:text-heading transition-colors flex flex-col justify-center items-center gap-0.5 py-1"
          >
            <CiShop size={18} />
            <span className="text-[10.5px] font-medium">Shop</span>
          </Link>

          <Link
            to="/order-history"
            className="hover:text-heading transition-colors flex flex-col justify-center items-center gap-0.5 py-1"
          >
            <MdOutlineLocalShipping size={18} />
            <span className="text-[10.5px] font-medium">Track Order</span>
          </Link>

          <button
            type="button"
            onClick={handleOpenCart}
            aria-label="Open shopping bag"
            className="hover:text-heading transition-colors flex flex-col justify-center items-center gap-0.5 py-1 cursor-pointer"
          >
            <span className="relative inline-flex items-center justify-center">
              <LuShoppingBag size={17} />
              {cartCount > 0 && (
                <span className="ml-1 min-w-4 h-4 px-1 rounded-full bg-primary text-[10px] font-semibold text-white flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="text-[10.5px] font-medium">Bag</span>
          </button>

          <Link
            to={isAuthenticated ? '/profiles' : '/login'}
            className="hover:text-heading transition-colors flex flex-col justify-center items-center gap-0.5 py-1"
          >
            <LuUser size={17} />
            <span className="text-[10.5px] font-medium">Account</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export default NavBar;
