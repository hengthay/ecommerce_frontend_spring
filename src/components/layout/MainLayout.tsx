import { useEffect, useState } from 'react';
import SideBar from '../SideBar';
import NavBar from '../NavBar';
import { Outlet, useNavigate } from 'react-router';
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
import { forceLogout, selectCurrentUser } from '../feature/auth/authSlice';
import Swal from 'sweetalert2';
import { resetProfileStatus } from '../feature/profiles/profileSlice';

const MainLayout = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const role = currentUser?.role === "ADMIN" || currentUser?.role === "MANAGER";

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

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Log out?',
      text: 'Are you sure you want to sign out of your account?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, log out',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    dispatch(forceLogout());
    dispatch(resetProfileStatus())

    await Swal.fire({
      title: 'Logged out',
      text: 'You have been signed out successfully.',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
    });

    navigate('/login', { replace: true });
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
          onLogout={handleLogout}
          isAdmin={role}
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