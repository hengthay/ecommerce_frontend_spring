import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AddItemToCartInput, Cart, CartItem, ClearItemFromCart, GuestCartItem, RemoveItemOnCartInput, SyncGuestCartInput, UpdateItemOnCartInput } from "../../interfaceContext/Cart";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";
import { clearGuestCart, getGuestCart, saveGuestCart } from "../../interfaceContext/GuestCartStorage";



interface CartState {
  cartsData: Cart[],
  status: Status,
  error: null | string,

  myCartData: Cart[] | null,
  myCartStatus: Status,
  myCartError: null | string

  cartDetailData: Cart | null,
  statusDetail: Status,
  errorDetail: null | string,

  cartLocalStorageData: GuestCartItem[],
  cartLocalStorageStatus: Status,
  cartLocalStorageError: null | string
}

export const fetchAllCarts = createAsyncThunk<
  Cart[], 
  void, 
  { rejectValue: string }>(
  'carts/fetchAllCarts', async (_, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Cart[]>("/carts");

      if(!response?.data) return thunkAPI.rejectWithValue("Cart not found.")

      console.log("All Carts: ", response?.data);

      return response?.data ?? [];
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to fetch carts!");
      console.log("Error to fetch carts: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const fetchMyCart = createAsyncThunk<
  Cart[], 
  void, 
  { rejectValue: string }>(
  'carts/fetchMyCart', async (_, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Cart[]>("/carts/me");

      if(!response?.data) return thunkAPI.rejectWithValue("Cart not found.")

      console.log("My Carts: ", response?.data);

      return response?.data ?? [];
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to fetch my carts!");
      console.log("Error to fetch my carts: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const fetchCartById = createAsyncThunk<
  Cart, 
  number, 
  { rejectValue: string }>(
  'carts/fetchCartById', async (id, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Cart>(`/carts/${id}`);

      if(!response?.data) return thunkAPI.rejectWithValue("Cart not found.")

      console.log("My Carts: ", response?.data);

      return response?.data ?? null;
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to fetch my carts!");
      console.log("Error to fetch my carts: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const addItemToCart = createAsyncThunk<
  CartItem, 
  AddItemToCartInput, 
  { rejectValue: string }>(
  'carts/addItemToCart', async (payload, thunkAPI) => {
    try {
      const response = await axiosConfig.post<CartItem>(`/carts/me/items`, payload);

      if(!response?.data) return thunkAPI.rejectWithValue("Cart Item failed to add.")

      console.log("Cart Items added: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to add item to cart!");
      console.log("Error to add item to cart: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const syncGuestItemToCart = createAsyncThunk<
  CartItem[], 
  SyncGuestCartInput, 
  { rejectValue: string }>(
  'carts/syncGuestItemToCart', async (payload, thunkAPI) => {
    try {
      const response = await axiosConfig.post<CartItem[]>(`/carts/sync-guest/items`, payload);

      if(!response?.data) return thunkAPI.rejectWithValue("Failed to synchornize guest cart.")

      console.log("Guest cart sync successfully: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to synchornize item to cart!");
      console.log("Error to synchornize item to cart: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const updateItemOnCart = createAsyncThunk<
  CartItem, 
  UpdateItemOnCartInput, 
  { rejectValue: string }>(
  'carts/updateItemOnCart', async ({ cartId, productId, quantity}, thunkAPI) => {
    try {
      const response = await axiosConfig.put<CartItem>(`/carts/${cartId}/items/${productId}`, {
        quantity: quantity
      });

      if(!response?.data) return thunkAPI.rejectWithValue("Cart Item failed to update quantity.")

      console.log("Cart Items updated quantity: ", response?.data);

      return response?.data ?? null;
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to update item on cart!");
      console.log("Error to update item on cart: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const removeItemFromCart = createAsyncThunk<
  number, 
  RemoveItemOnCartInput, 
  { rejectValue: string }>(
  'carts/removeItemFromCart', async ({ cartId, productId}, thunkAPI) => {
    try {
      const response = await axiosConfig.delete<CartItem>(`/carts/${cartId}/items/${productId}`);

      if(response?.status === 200 || response?.status === 204) return productId;

      return thunkAPI.rejectWithValue("Failed to remove item from cart.")
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to update item on cart!");
      console.log("Error to update item on cart: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const clearItemFromCart = createAsyncThunk<
  string, 
  ClearItemFromCart, 
  { rejectValue: string }>(
  'carts/clearItemFromCart', async ({ cartId }, thunkAPI) => {
    try {
      const response = await axiosConfig.delete(`/carts/${cartId}/items`);

      if(response?.status === 200 || response?.status === 204) {
        return "Cart item clear successfully."
      }

      if(response?.data) return "Cart item clear successfully."

      return thunkAPI.rejectWithValue("Failed to clear cart item.")
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to clear cart item!");
      console.log("Error to clear cart item: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const deactivateCart = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  'carts/deactivateCart',
  async (cartId, thunkAPI) => {
    try {
      await axiosConfig.delete(`/carts/${cartId}`);

      return cartId;

    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to deactivate cart!");
      return thunkAPI.rejectWithValue(msg);
    }
  }
);

export const reactivateCart = createAsyncThunk<
  Cart,
  string,
  { rejectValue: string }
>(
  'carts/reactivateCart',
  async (cartId, thunkAPI) => {
    try {
      const response = await axiosConfig.patch(`/carts/${cartId}/reactivate`);

      if (!response?.data) {
        return thunkAPI.rejectWithValue('Cart not found.');
      }

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Failed to reactivate cart!");
      return thunkAPI.rejectWithValue(msg);
    }
  }
);

const initialState : CartState = {
  // All carts
  cartsData: [],
  status: "idle",
  error: null,

  // own user cart
  myCartData: null,
  myCartStatus: "idle",
  myCartError: null,

  // cart detail
  cartDetailData: null,
  statusDetail: "idle",
  errorDetail: null,

  // cart from localStorage
  cartLocalStorageData: getGuestCart(),
  cartLocalStorageStatus: "idle",
  cartLocalStorageError: null
};

const cartSlice = createSlice({
  name: "carts",
  initialState,
  reducers: {
    // implement on guest cart
    addGuestCartItem: (state, action: PayloadAction<GuestCartItem>) => {
      const newItem = action.payload;
      // Find exisitng item in cart
      const existingItem = state.cartLocalStorageData?.find(
        (item) => item.product.id === newItem.product.id
      )

      // if exist we increase quantity and re-cal price, otherwise add new
      if(existingItem) {
        existingItem.quantity += newItem.quantity;
        existingItem.totalPrice = existingItem.quantity * newItem.product.price;
      }else {
        state.cartLocalStorageData?.push(newItem);
      }

      saveGuestCart(state.cartLocalStorageData);
    },

    updateGuestCartItem: (state, action: PayloadAction<{
      productId: number;
      quantity: number;
    }>) => {
      const { productId, quantity } = action.payload;

      // Find exisitng item in cart
      const item = state.cartLocalStorageData.find(
        (item) => item.product.id === productId
      );

      if(item && quantity > 0) {
        item.quantity = quantity;
        item.totalPrice = item.product.price * quantity
      }

      saveGuestCart(state.cartLocalStorageData);
    },

    removeGuestCartItem: (
      state,
      action: PayloadAction<number>
    ) => {
      // find item in cart and remove it
      state.cartLocalStorageData =
        state.cartLocalStorageData.filter(
          (item) => item.product.id !== action.payload
        );

      saveGuestCart(state.cartLocalStorageData);
    },

    clearGuestCartItems: (state) => {
      state.cartLocalStorageData = [];

      clearGuestCart();
    },

    resetCartStatus: (state) => {
      state.cartLocalStorageStatus = "idle";
      state.status = "idle";
      state.myCartStatus = "idle";
      state.statusDetail = "idle";
    }
  },
  extraReducers: (builder) => {
    builder
      // fetch all carts
      .addCase(fetchAllCarts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllCarts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.cartsData = action.payload;
      })
      .addCase(fetchAllCarts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong";
      })
      // fetch own cart
      .addCase(fetchMyCart.pending, (state) => {
        state.myCartStatus = "loading";
        state.myCartError = null;
      })
      .addCase(fetchMyCart.fulfilled, (state, action) => {
        state.myCartStatus = "succeeded";
        state.myCartError = null;
        state.myCartData = action.payload;
      })
      .addCase(fetchMyCart.rejected, (state, action) => {
        state.myCartStatus = "failed";
        state.myCartError = action.payload || "Something went wrong";
      })
      // fetch cart by id
      .addCase(fetchCartById.pending, (state) => {
        state.statusDetail = "loading";
        state.errorDetail = null;
      })
      .addCase(fetchCartById.fulfilled, (state, action) => {
        state.statusDetail = "succeeded";
        state.errorDetail = null;
        state.cartDetailData = action.payload;
      })
      .addCase(fetchCartById.rejected, (state, action) => {
        state.statusDetail = "failed";
        state.errorDetail = action.payload || "Something went wrong";
      })
      // add item to cart
      .addCase(addItemToCart.pending, (state) => {
        state.myCartStatus = "loading";
        state.myCartError = null;
      })
      .addCase(addItemToCart.fulfilled, (state, action) => {
        state.myCartStatus = "succeeded";
        state.myCartError = null;

        const addedItem = action.payload;
        
        if(!state.myCartData) return;

        // find cart
        const cart = state.myCartData?.find(
          (cart) => cart.id === addedItem.cartId
        )

        if(!cart) return;

        // find exisiting product in cart item
        const existingIndex = cart.items.findIndex(
          (item) => item.product.id === addedItem.product.id
        )
        
        // if that item already existing add more, otherwise create new one
        if(existingIndex !== -1) {
          cart.items[existingIndex] = addedItem;
        }else {
          cart.items.push(addedItem);
        }

        // recalculate total price
        cart.totalPrice = cart.items.reduce(
          (total, item) => total + item.totalPrice, 
          0
        )
      })
      .addCase(addItemToCart.rejected, (state, action) => {
        state.myCartStatus = "failed";
        state.myCartError = action.payload || "Something went wrong";
      })
      // remove item from cart
      .addCase(removeItemFromCart.pending, (state) => {
        state.myCartStatus = "loading";
        state.myCartError = null;
      })
      .addCase(removeItemFromCart.fulfilled, (state, action) => {
        state.myCartStatus = "succeeded";
        state.myCartError = null;

        const { cartId, productId } = action.meta.arg;
        
        // find cart
        const cart = state.myCartData?.find(
          (cart) => cart.id === cartId
        )

        if(cart) {
          cart.items = cart.items.filter(
            (item) => item.product.id !== productId
          );

          cart.totalPrice = cart.items.reduce(
            (total, item) => total + item.totalPrice,
            0
          )
        }

        // Update cart detail if it is currently loaded
        if (state.cartDetailData?.id === cartId) {
          state.cartDetailData.items =
            state.cartDetailData.items.filter(
              (item) => item.product.id !== productId
            );

          state.cartDetailData.totalPrice =
            state.cartDetailData.items.reduce(
              (total, item) => total + item.totalPrice,
              0
            );
        }
      })
      .addCase(removeItemFromCart.rejected, (state, action) => {
        state.myCartStatus = "failed";
        state.myCartError = action.payload || "Something went wrong";
      })
      // update item on cart
      .addCase(updateItemOnCart.pending, (state) => {
        state.myCartStatus = "loading";
        state.myCartError = null;
      })
      .addCase(updateItemOnCart.fulfilled, (state, action) => {
        state.myCartStatus = "succeeded";
        state.myCartError = null;

        const updatedItem = action.payload;
        
        const cart = state.myCartData?.find(
          (cart) => cart.id === updatedItem.cartId
        )

        if(cart) {
          const index = cart.items.findIndex(
            (item) => item.id === updatedItem.id
          );

          if(index !== -1) {
            cart.items[index] = updatedItem
          }


          cart.totalPrice = cart.items.reduce(
            (total, item) => total + item.totalPrice,
            0
          )
        }

        // Keep cart detail synchronized if it is currently loaded
        if (state.cartDetailData?.id === updatedItem.cartId) {
          const index = state.cartDetailData.items.findIndex(
            (item) => item.id === updatedItem.id
          );

          if (index !== -1) {
            state.cartDetailData.items[index] = updatedItem;
          }

          state.cartDetailData.totalPrice =
            state.cartDetailData.items.reduce(
              (total, item) => total + item.totalPrice,
              0
            );
        }
      })
      .addCase(updateItemOnCart.rejected, (state, action) => {
        state.myCartStatus = "failed";
        state.myCartError = action.payload || "Something went wrong";
      })
      // clear item on cart
      .addCase(clearItemFromCart.pending, (state) => {
        state.myCartStatus = "loading";
        state.myCartError = null;
      })
      .addCase(clearItemFromCart.fulfilled, (state, action) => {
        state.myCartStatus = "succeeded";
        state.myCartError = null;
        
        const { cartId } = action.meta.arg;

        const cart = state.myCartData?.find(
          (cart) => cart.id === cartId
        );

        if(cart) {
          cart.items = [];
          cart.totalPrice = 0;
        }

        // remove cart from cartDetail
        if (state.cartDetailData?.id === cartId) {
          state.cartDetailData.items = [];
          state.cartDetailData.totalPrice = 0;
        }
      })
      .addCase(clearItemFromCart.rejected, (state, action) => {
        state.myCartStatus = "failed";
        state.myCartError = action.payload || "Something went wrong";
      })
      // deactivate cart
      .addCase(deactivateCart.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deactivateCart.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;

        const cartId = action.payload;

        if(Array.isArray(state.cartsData)) {
          state.cartsData.filter((cart) => cart.id !== String(cartId));
        }

        if(state.cartDetailData?.id === String(cartId)) {
          state.cartDetailData = null;
        }
      })
      .addCase(deactivateCart.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong";
      })
      // reactivate cart
      .addCase(reactivateCart.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(reactivateCart.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;

        const restoredCart = action.payload;

        if(Array.isArray(state.cartsData)) {
          const exists = state.cartsData.some((cart) => cart.id === String(restoredCart.id));
          if(!exists) {
            state.cartsData.push(restoredCart);
          }
        }

        if (state.cartDetailData?.id === restoredCart.id) {
          state.cartDetailData = restoredCart;
        }
      })
      .addCase(reactivateCart.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong";
      })
      // synchornize guest cart
      .addCase(syncGuestItemToCart.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(syncGuestItemToCart.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(syncGuestItemToCart.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong";
      })
  }
})


type CartRootState = { carts: CartState };

export default cartSlice.reducer;
export const { addGuestCartItem, updateGuestCartItem, removeGuestCartItem, clearGuestCartItems, resetCartStatus } = cartSlice.actions;
export const selectAllCarts = (state: CartRootState) =>
  state.carts.cartsData;
export const selectCartStatus = (state: CartRootState) =>
  state.carts.status;
export const selectCartError = (state: CartRootState) =>
  state.carts.error;
export const selectMyCarts = (state: CartRootState) =>
  state.carts.myCartData;
export const selectMyCartStatus = (state: CartRootState) =>
  state.carts.myCartStatus;
export const selectMyCartError = (state: CartRootState) =>
  state.carts.myCartError;
export const selectCartDetail = (state: CartRootState) =>
  state.carts.cartDetailData;
export const selectCartStatusDetail = (state: CartRootState) =>
  state.carts.statusDetail;
export const selectCartErrorDetail = (state: CartRootState) =>
  state.carts.errorDetail;
export const selectGuestCarts = (state: CartRootState) =>
  state.carts.cartLocalStorageData;
export const selectGuestCartStatus = (state: CartRootState) =>
  state.carts.cartLocalStorageStatus;
export const selectGuestCartError = (state: CartRootState) =>
  state.carts.cartLocalStorageError;