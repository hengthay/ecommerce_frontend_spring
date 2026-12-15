import { useEffect, useState } from 'react';
import SideBar from '../SideBar';
import NavBar from '../NavBar';
import { Outlet } from 'react-router';
import Footer from '../Footer';
import type { LayoutContext } from '../interfaceContext/LayoutContext';
import useSyncGuestCart from '../hooks/useSyncGuestCart';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyCart,
  selectGuestCarts,
  selectMyCarts,
  selectMyCartStatus,
} from '../feature/carts/cartSlice';
import type { AppDispatch } from '../../app/store';
import useCartActions from '../hooks/useCartAction';

const MainLayout = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // extract method from hooks
  const { 
    handleOnUpdateItemOnCart, 
    handleOnRemoveItemFromCart, 
    handleOnClearItemFromCart, 
    isAuthenticated } = useCartActions();

  const myCart = useSelector(selectMyCarts); // Cart | null
  const guestCarts = useSelector(selectGuestCarts); // GuestCartItem[]
  const cartStatus = useSelector(selectMyCartStatus);

  useEffect(() => {
    if (isAuthenticated && cartStatus === 'idle') {
      dispatch(fetchMyCart());
    }
  }, [dispatch, isAuthenticated, cartStatus]);

  // Normalize into CartItem[] for SideBar
  const activeCart = Array.isArray(myCart) ? myCart[0] : myCart;
  const cartItems = isAuthenticated ? (activeCart?.items ?? []) : guestCarts;
  const cartCountQuantity = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  const handleOpenCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  useSyncGuestCart();

  return (
    <div className="flex min-h-screen h-auto w-full">
      <div className="w-full transition-all ease-in-out duration-300">
        <NavBar
          handleOpenCart={handleOpenCart}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartCount={cartCountQuantity}
          isAuthenticated={isAuthenticated}
        />

        <main className="flex-1 min-h-screen overflow-y-auto pt-20 px-2">
          <Outlet
            context={{
              isCartOpen,
              searchQuery,
              setSearchQuery,
            } satisfies LayoutContext}
          />
        </main>

        <Footer />
      </div>

      <SideBar
        isCartOpen={isCartOpen}
        handleOpenCart={handleOpenCart}
        items={cartItems}
        onUpdateQty={handleOnUpdateItemOnCart}
        onRemoveItem={handleOnRemoveItemFromCart}
        onClearCart={handleOnClearItemFromCart}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
};

export default MainLayout;