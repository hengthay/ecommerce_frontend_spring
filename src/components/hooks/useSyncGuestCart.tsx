import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser, selectUserToken } from '../feature/auth/authSlice';
import { clearGuestCartItems, resetCartStatus, selectGuestCarts, syncGuestItemToCart } from '../feature/carts/cartSlice';
import type { AppDispatch } from '../../app/store';

const useSyncGuestCart = () => {

  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector(selectCurrentUser);
  const userToken = useSelector(selectUserToken);
  const guestCarts = useSelector(selectGuestCarts);

  // check current user if present
  const isAuthenticated = Boolean(currentUser?.id && userToken);
  const isSyncingRef = useRef(false);
  
  console.log('Guest Cart Item', guestCarts);

  useEffect(() => {
    // if not authenticate
    if (!isAuthenticated || guestCarts.length === 0 || isSyncingRef.current) {
      return;
    }

    // extract the data from localStorage
    const payload = {
      items: guestCarts.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    // add items to sync
    const runSync = async () => {
      isSyncingRef.current = true;
      try {
        await dispatch(
          syncGuestItemToCart(payload)
        ).unwrap();

        dispatch(clearGuestCartItems());
        dispatch(resetCartStatus());
      } catch (error) {
        console.error("Guest cart sync failed:", error);
      } finally {
        isSyncingRef.current = false;
      }
    };

    runSync();
  }, [isAuthenticated, guestCarts, dispatch]);
}

export default useSyncGuestCart