import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import {
  addGuestCartItem,
  addItemToCart,
  clearGuestCartItems,
  clearItemFromCart,
  removeGuestCartItem,
  removeItemFromCart,
  resetCartStatus,
  updateGuestCartItem,
  updateItemOnCart,
} from "../feature/carts/cartSlice";
import { selectCurrentUser, selectUserToken } from "../feature/auth/authSlice";
import { selectAllProducts } from "../feature/products/productSlice";
import type { AppDispatch } from "../../app/store";

const useCartActions = () => {
  const dispatch = useDispatch<AppDispatch>();
  const products = useSelector(selectAllProducts);
  const currentUser = useSelector(selectCurrentUser);
  const userToken = useSelector(selectUserToken);
  const isAuthenticated = Boolean(currentUser?.id && userToken);

  const handleOnAddItemToCart = async (productId: number, quantity: number) => {
    try {
      if (isAuthenticated) {
        await dispatch(addItemToCart({ productId, quantity })).unwrap();
        dispatch(resetCartStatus());
      } else {
        const product = products.find((p) => p.id === productId);
        if (!product) {
          Swal.fire({
            title: "Failed",
            text: "Product failed to add to cart",
            icon: "error",
            timer: 1500,
          });
          return;
        }

        dispatch(
          addGuestCartItem({
            id: `guest-${product.id}-${Date.now()}`,
            cartId: "guest-cart",
            product: {
              id: product.id,
              title: product.title,
              price: product.price,
              imageUrl: product.imageUrl,
            },
            quantity,
            totalPrice: product.price * quantity,
          })
        );
      }

      Swal.fire({
        title: "Successfully",
        text: "Product added to cart",
        icon: "success",
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        title: "Failed",
        text: "Product unable to add to cart.",
        icon: "error",
        timer: 1500,
      });
      console.log(error);
    }
  };

  const handleOnUpdateItemOnCart = async (
    productId: number,
    cartId: string,
    quantity: number
  ) => {
    try {
      if (isAuthenticated) {
        await dispatch(updateItemOnCart({ productId, cartId, quantity })).unwrap();
        dispatch(resetCartStatus());
      } else {
        if (quantity <= 0) {
          dispatch(removeGuestCartItem(productId));
        } else {
          dispatch(updateGuestCartItem({ productId, quantity }));
        }
      }
    } catch (error) {
      Swal.fire({
        title: "Failed",
        text: "Product unable to update quantity.",
        icon: "error",
        timer: 2000,
      });
      console.log(error);
    }
  };

  const handleOnRemoveItemFromCart = async (
    productId: number,
    cartId: string
  ) => {
    try {
      if (isAuthenticated) {
        await dispatch(removeItemFromCart({ productId, cartId })).unwrap();
        dispatch(resetCartStatus());
      } else {
        dispatch(removeGuestCartItem(productId));
      }

      Swal.fire({
        title: "Successfully",
        text: "Product removed from cart",
        icon: "success",
        timer: 2000,
      });
    } catch (error) {
      Swal.fire({
        title: "Failed",
        text: "Product unable to remove.",
        icon: "error",
        timer: 2000,
      });
      console.log(error);
    }
  };

  const handleOnClearItemFromCart = async (cartId: string) => {
    try {
      const result = await Swal.fire({
        title: 'Clear your bag?',
        text: 'All items in your shopping bag will be removed.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, clear all',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#dc2626',
      });

      if (!result.isConfirmed) return;
      
      if (isAuthenticated) {
        if(result.isConfirmed) {
          await dispatch(clearItemFromCart({ cartId })).unwrap();
          dispatch(resetCartStatus());
        }
      } else {
        if(result.isConfirmed) {
          dispatch(clearGuestCartItems());
        }
      }

      Swal.fire({
        title: "Successfully",
        text: "Cart is clear.",
        icon: "success",
        timer: 2000,
      });
    } catch (error) {
      Swal.fire({
        title: "Failed",
        text: "Cart unable to clear.",
        icon: "error",
        timer: 2000,
      });
      console.log(error);
    }
  };

  return {
    isAuthenticated,
    handleOnAddItemToCart,
    handleOnUpdateItemOnCart,
    handleOnRemoveItemFromCart,
    handleOnClearItemFromCart,
  };
};

export default useCartActions;