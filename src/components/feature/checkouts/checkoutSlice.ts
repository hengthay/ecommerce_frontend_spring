import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Checkout, CheckoutInput } from "../../interfaceContext/Checkout";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface CheckoutState {
  checkoutData: Checkout | null
  status: Status
  error: null | string
}

export const checkoutOrder = createAsyncThunk<
  Checkout, 
  CheckoutInput, 
  { rejectValue: string}>
  ('checkout/checkoutOrder', async (payload, thunkAPI) => {
  try {
    const response = await axiosConfig.post("/checkout", payload);

    if(!response?.data) return thunkAPI.rejectWithValue("Checkout failed!");

    console.log("Checkout success: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to proceed checkout!");
    console.log("Error to proceed checkout: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

const initialState : CheckoutState = {
  checkoutData: null,
  status: "idle",
  error: null
}

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkoutOrder.pending, (state) => {
        state.error = null;
        state.status = "loading";
      })
      .addCase(checkoutOrder.fulfilled, (state, action) => {
        state.error = null;
        state.status = "succeeded";
        state.checkoutData = action.payload;
      })
      .addCase(checkoutOrder.pending, (state, action) => {
        state.error = action.payload || "Something went wrong!";
        state.status = "failed";
      })
  }
})

export default checkoutSlice.reducer;