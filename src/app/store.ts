import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../components/feature/auth/authSlice"
import productReducer from "../components/feature/products/productSlice"
import cartReducer from "../components/feature/carts/cartSlice"
import addressReducer from "../components/feature/addresses/addressSlice"
import orderReducer from "../components/feature/orders/orderSlice"

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    carts: cartReducer,
    addresses: addressReducer,
    orders: orderReducer
  }
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store