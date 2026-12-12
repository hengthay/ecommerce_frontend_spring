import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Status } from "../../interfaceContext/Status";
import type { OrderResponse, UpdateOrderStatusInput } from "../../interfaceContext/Order";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface OrderState {
  orders: OrderResponse[],
  status: Status,
  error: string | null,

  myOrders: OrderResponse[],
  myStatus: Status,
  myError: string | null,

  orderDetailData: OrderResponse | null,
  orderStatusDetail: Status,
  orderErrorDetail: string | null
}

export const fetchAllOrders = createAsyncThunk<
  OrderResponse[],
  void,
  { rejectValue: string }
>('orders/fetchAllOrders', async (_, thunkAPI) => {
  try {
    
    const response = await axiosConfig.get<OrderResponse[]>('/orders');

    if(!response?.data) return thunkAPI.rejectWithValue("Orders not found!")
    
    console.log("All Orders: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch all orders!");
    console.log("Error to fetch all orders: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchMyOrders = createAsyncThunk<
  OrderResponse[],
  void,
  { rejectValue: string }
>('orders/fetchMyOrders', async (_, thunkAPI) => {
  try {
    
    const response = await axiosConfig.get<OrderResponse[]>('/orders/me');

    if(!response?.data) return thunkAPI.rejectWithValue("Orders not found!")
    
    console.log("My Orders: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch my orders!");
    console.log("Error to fetch my orders: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchOrderById = createAsyncThunk<
  OrderResponse,
  string,
  { rejectValue: string }
>('orders/fetchOrderById', async (id, thunkAPI) => {
  try {
    
    const response = await axiosConfig.get<OrderResponse>(`/orders/${id}`);

    if(!response?.data) return thunkAPI.rejectWithValue("Order not found!")
    
    console.log("Order Detail: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch order detail!");
    console.log("Error to fetch my order detail: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const updateOrderStatus = createAsyncThunk<
  OrderResponse,
  UpdateOrderStatusInput,
  { rejectValue: string }
>('orders/updateOrderStatus', async ({ orderId, status }, thunkAPI) => {
  try {
    
    const response = await axiosConfig.patch<OrderResponse>(`/orders/${orderId}`, {
      status: status
    });

    if(!response?.data) return thunkAPI.rejectWithValue("Order not found!")
    
    console.log("Order Status Updated: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to update order status!");
    console.log("Error to update order status: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

const initialState : OrderState = {
  orders: [],
  status: "idle",
  error: null,

  myOrders: [],
  myStatus: "idle",
  myError: null,

  orderDetailData: null,
  orderStatusDetail: "idle",
  orderErrorDetail: null 
}

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    resetOrderStatus: (state) => {
      state.status = "idle";
      state.myStatus = "idle";
      state.orderStatusDetail = "idle";
    }
  },
  extraReducers: (builder) => {
    // fetch all orders
    builder
      .addCase(fetchAllOrders.pending, (state) => {
        state.error = null;
        state.status = "loading";
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.error = null;
        state.status = "succeeded";
        state.orders = action.payload;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.error = action.payload || "Something went wrong!";
        state.status = "failed";
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.myError = null;
        state.myStatus = "loading";
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.myError = null;
        state.myStatus = "succeeded";
        state.myOrders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.myError = action.payload || "Something went wrong!";
        state.myStatus = "failed";
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.orderErrorDetail = null;
        state.orderStatusDetail = "loading";
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.orderErrorDetail = null;
        state.orderStatusDetail = "succeeded";
        state.orderDetailData = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.orderErrorDetail = action.payload || "Something went wrong!";
        state.orderStatusDetail = "failed";
      })
      .addCase(updateOrderStatus.pending, (state) => {
        state.error = null;
        state.status = "loading";
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.error = null;
        state.status = "succeeded";
        const updated = action.payload;

        if (Array.isArray(state.orders)) {
          state.orders = state.orders.map((order) =>
            order.id === updated.id ? updated : order
          );
        }

        if (Array.isArray(state.myOrders)) {
          state.myOrders = state.myOrders.map((order) =>
            order.id === updated.id ? updated : order
          );
        }

        if (state.orderDetailData?.id === updated.id) {
          state.orderDetailData = updated;
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.error = action.payload || "Something went wrong!";
        state.status = "failed";
      })
  }
})

export default orderSlice.reducer;
export const { resetOrderStatus } = orderSlice.actions;
type OrderStateRoot = { orders: OrderState };
export const selectAllOrders = (state : OrderStateRoot) => state.orders.orders;
export const selectAllOrderStatus = (state : OrderStateRoot) => state.orders.status;
export const selectAllOrderError = (state : OrderStateRoot) => state.orders.error;
export const selectMyOrders = (state : OrderStateRoot) => state.orders.myOrders;
export const selectMyOrderStatus = (state : OrderStateRoot) => state.orders.myStatus;
export const selectMyOrderError = (state : OrderStateRoot) => state.orders.myError;
export const selectOrderDetail = (state : OrderStateRoot) => state.orders.orderDetailData;
export const selectOrderStatusDetail = (state : OrderStateRoot) => state.orders.orderStatusDetail;
export const selectOrderErrorDetail = (state : OrderStateRoot) => state.orders.orderErrorDetail;