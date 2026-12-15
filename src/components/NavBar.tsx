
import React from 'react';
import { Link } from 'react-router';
import { LuLeaf, LuSearch, LuUser, LuShoppingBag } from 'react-icons/lu';

interface NavBarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  cartCount?: number;
  handleOpenCart: () => void;
  isAuthenticated?: boolean;
}

const NavBar: React.FC<NavBarProps> = ({
  searchQuery = '',
  onSearchChange,
  cartCount = 0,
  handleOpenCart,
  isAuthenticated = false,
}) => {

  console.log("Cart Quantity: ", cartCount);

  return (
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

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-body">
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
  );
};

export default NavBar;
