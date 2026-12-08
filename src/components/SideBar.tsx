import React from 'react';
import { LuX, LuShoppingBag, LuTrash2 } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router';
import type { CartItem } from './interfaceContext/Cart';
import CartCard from './carts/cartCard';
import Swal from 'sweetalert2';

interface CartProps {
  isCartOpen: boolean;
  handleOpenCart: () => void;
  items: CartItem[];
  onUpdateQty: (productId: number, cartId: string, newQty: number) => void;
  onRemoveItem: (productId: number, cartId: string) => void;
  onClearCart: (cartId: string) => void;
  isAuthenticated: boolean
}

const SideBar: React.FC<CartProps> = ({
  isCartOpen,
  handleOpenCart,
  items = [],
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  isAuthenticated
}) => {
  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + (item.totalPrice ?? item.product.price * item.quantity),
    0
  );
  const navigate = useNavigate();

  const handleCheckoutClick = async () => {
    if (isAuthenticated) {
      handleOpenCart();
      navigate('/checkout');
      return;
    }

    const result = await Swal.fire({
      title: 'Login required',
      text: 'Please log in first before proceeding to checkout.',
      icon: 'info',
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'Login',
      denyButtonText: 'Register',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d', 
    });

    if (result.isConfirmed) {
      handleOpenCart();
      navigate('/login', { state: { from: '/checkout' } });
    } else if (result.isDenied) {
      handleOpenCart();
      navigate('/register', { state: { from: '/checkout' } });
    }
  }

  return (
    <>
      <div
        onClick={handleOpenCart}
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] transition-opacity duration-300 ${
          isCartOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Shopping bag"
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-surface font-sans border-l border-border-soft shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >

        <div className="px-6 py-4 border-b border-divider flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LuShoppingBag className="w-4 h-4 text-primary stroke-2" />
            <h2 className="text-lg font-bold text-heading">
              Your Bag ({totalItems})
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => onClearCart(items[0].cartId)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <LuTrash2 className="h-3 w-3" />
                <span>Clear all</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenCart}
              aria-label="Close bag"
              className="p-1.5 rounded-lg text-muted hover:text-heading hover:bg-canvas transition-colors cursor-pointer"
            >
              <LuX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-muted">
                <LuShoppingBag className="h-5 w-5" />
              </div>
              <p className=" text-lg font-medium text-heading">
                Your bag is empty
              </p>
              <p className="text-[13px] text-body mt-1 max-w-56">
                Explore organic linen layers and merino staples to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <CartCard
                key={item.id}
                item={item}
                onUpdateQty={onUpdateQty}
                onRemoveItem={onRemoveItem}
              />
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-divider bg-canvas/60 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px] text-muted">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex items-center justify-between text-[15px]">
                <span className="text-body font-medium">Subtotal</span>
                <span className="font-bold tabular-nums text-heading">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckoutClick}
              className="block w-full text-center rounded-lg bg-primary py-2.5 text-[13.5px] font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            </button>

            {!isAuthenticated && (
              <p className="text-center text-[11.5px] text-muted">
                New here?{' '}
                <Link
                  to="/register"
                  onClick={handleOpenCart}
                  className="font-medium text-primary underline hover:text-primary-hover"
                >
                  Create an account
                </Link>
              </p>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

export default SideBar;