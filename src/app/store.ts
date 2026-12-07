import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../components/feature/auth/authSlice"
import productReducer from "../components/feature/products/productSlice"
import cartReducer from "../components/feature/carts/cartSlice"

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    carts: cartReducer
  }
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store