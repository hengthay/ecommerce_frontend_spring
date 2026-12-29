import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Address, CreateAddressInput, UpdateAddressArg } from "../../interfaceContext/Address";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface AddressState {
  addressesData: Address[],
  status: Status,
  error: null | string,

  myAddressData: Address[],
  myAddressStatus: Status,
  myAddressError: null | string,

  myAddressDetailData: Address | null,
  myAddressStatusDetail: Status,
  myAddressErrorDetail: null | string
}

export const fetchAllAddress = createAsyncThunk<
  Address[], 
  void, 
  { rejectValue: string}>
  ('addresses/fetchAllAddress', async (_, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Address[]>("/addresses");

      if(!response?.data) return thunkAPI.rejectWithValue("Addresses not found.");

      console.log("All Addresses: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to fetch all addresses!");
      console.log("Failed to fetch all addresses: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const fetchMyAddress = createAsyncThunk<
  Address[], 
  void, 
  { rejectValue: string}>
  ('addresses/fetchMyAddress', async (_, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Address[]>("/addresses/me");

      if(!response?.data) return thunkAPI.rejectWithValue("Addresses not found.");

      console.log("My Addresses: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to fetch addresses!");
      console.log("Failed to fetch addresses: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const fetchMyAddressDetail = createAsyncThunk<
  Address, 
  number, 
  { rejectValue: string}>
  ('addresses/fetchMyAddressDetail', async (id, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Address>(`/addresses/${id}`);

      if(!response?.data) return thunkAPI.rejectWithValue("Address not found.");

      console.log("My Address: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to fetch address!");
      console.log("Failed to fetch address: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const createAddress = createAsyncThunk<
  Address, 
  CreateAddressInput, 
  { rejectValue: string}>
  ('addresses/createAddress', async (formData, thunkAPI) => {
    try {
      const response = await axiosConfig.post<Address>(`/addresses`, formData);

      if(!response?.data) return thunkAPI.rejectWithValue("Address unable to create.");

      console.log("Address Created: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to create address!");
      console.log("Failed to create address: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const updateAddress = createAsyncThunk<
  Address, 
  UpdateAddressArg, 
  { rejectValue: string}>
  ('addresses/updateAddress', async ({ id, payload }, thunkAPI) => {
    try {
      const response = await axiosConfig.put<Address>(`/addresses/${id}`, payload);

      if(!response?.data) return thunkAPI.rejectWithValue("Address unable to update.");

      console.log("Address Updated: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to update address!");
      console.log("Failed to update address: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const deactivateAddress = createAsyncThunk<
  number, 
  number, 
  { rejectValue: string}>
  ('addresses/deactivateAddress', async (id, thunkAPI) => {
    try {
      const response = await axiosConfig.delete<number>(`/addresses/${id}/deactivate`);

      if(response?.data) return id;

      if(response?.status === 200 || response?.status === 204) return id;

      return thunkAPI.rejectWithValue("Unable to delete address!");
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to delete address!");
      console.log("Failed to delete address: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

export const reactivateAddress = createAsyncThunk<
  number, 
  number, 
  { rejectValue: string}>
  ('addresses/reactivateAddress', async (id, thunkAPI) => {
    try {
      const response = await axiosConfig.patch<number>(`/addresses/${id}/reactivate`);

      if(response?.data) return id;

      if(response?.status === 200 || response?.status === 204) return id;

      return thunkAPI.rejectWithValue("Unable to reactivate address!");
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to activate address!");
      console.log("Failed to delete activate: " + msg);
      return thunkAPI.rejectWithValue(msg);
    }
})

const initialState : AddressState = {
  addressesData: [],
  status: "idle",
  error: null,

  myAddressData: [],
  myAddressStatus: "idle",
  myAddressError: null,

  myAddressDetailData: null,
  myAddressStatusDetail: "idle",
  myAddressErrorDetail: null
}

const addressSlice = createSlice({
  name: "addresses",
  initialState,
  reducers: {
    resetAddressStatus: (state) => {
      state.status = "idle";
      state.myAddressStatus = "idle";
      state.myAddressStatusDetail = "idle";
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllAddress.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllAddress.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.addressesData = action.payload;
      })
      .addCase(fetchAllAddress.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
      .addCase(fetchMyAddress.pending, (state) => {
        state.myAddressStatus = "loading";
        state.myAddressError = null;
      })
      .addCase(fetchMyAddress.fulfilled, (state, action) => {
        state.myAddressStatus = "succeeded";
        state.myAddressError = null;
        state.myAddressData = action.payload;
      })
      .addCase(fetchMyAddress.rejected, (state, action) => {
        state.myAddressStatus = "failed";
        state.myAddressError = action.payload || "Something went wrong!";
      })
      .addCase(fetchMyAddressDetail.pending, (state) => {
        state.myAddressStatusDetail = "loading";
        state.myAddressErrorDetail = null;
      })
      .addCase(fetchMyAddressDetail.fulfilled, (state, action) => {
        state.myAddressStatusDetail = "succeeded";
        state.myAddressErrorDetail = null;
        state.myAddressDetailData = action.payload;
      })
      .addCase(fetchMyAddressDetail.rejected, (state, action) => {
        state.myAddressStatusDetail = "failed";
        state.myAddressErrorDetail = action.payload || "Something went wrong!";
      })
      .addCase(createAddress.pending, (state) => {
        state.myAddressStatus = "loading";
        state.myAddressError = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.myAddressStatus = "succeeded";
        state.myAddressError = null;

        if(Array.isArray(state.myAddressData)) {
          state.myAddressData.push(action.payload);
        }
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.myAddressStatus = "failed";
        state.myAddressError = action.payload || "Something went wrong!";
      })
      .addCase(updateAddress.pending, (state) => {
        state.myAddressStatus = "loading";
        state.myAddressError = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.myAddressStatus = "succeeded";
        state.myAddressError = null;
        const updated = action.payload;

        if(Array.isArray(state.myAddressData)) {
          state.myAddressData = state.myAddressData.map((add) => add.id === updated.id ? updated : add);
        }

        if(state.myAddressDetailData?.id === updated.id) {
          state.myAddressDetailData = updated;
        }
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.myAddressStatus = "failed";
        state.myAddressError = action.payload || "Something went wrong!";
      })
      .addCase(deactivateAddress.pending, (state) => {
        state.myAddressStatus = "loading";
        state.myAddressError = null;
      })
      .addCase(deactivateAddress.fulfilled, (state, action) => {
        state.myAddressStatus = "succeeded";
        state.myAddressError = null;
        const deletedId = action.payload;

        if(Array.isArray(state.myAddressData)) {
          state.myAddressData = state.myAddressData.filter((add) => add.id !== deletedId);
        }

        if(state.myAddressDetailData?.id === deletedId) {
          state.myAddressDetailData = null;
        }
      })
      .addCase(deactivateAddress.rejected, (state, action) => {
        state.myAddressStatus = "failed";
        state.myAddressError = action.payload || "Something went wrong!";
      })
      .addCase(reactivateAddress.pending, (state) => {
        state.myAddressStatus = "loading";
        state.myAddressError = null;
      })
      .addCase(reactivateAddress.fulfilled, (state, action) => {
        state.myAddressStatus = "succeeded";
        state.myAddressError = null;
        const addressId = action.payload;

        if (Array.isArray(state.myAddressData)) {
          state.myAddressData = state.myAddressData.map((add) =>
            add.id === addressId ? { ...add, active: true } : add
          );
        }

        if (Array.isArray(state.addressesData)) {
          state.addressesData = state.addressesData.map((add) =>
            add.id === addressId ? { ...add, active: true } : add
          );
        }

        if (state.myAddressDetailData?.id === addressId) {
          state.myAddressDetailData = {
            ...state.myAddressDetailData,
            active: true,
          };
        }
      })
      .addCase(reactivateAddress.rejected, (state, action) => {
        state.myAddressStatus = "failed";
        state.myAddressError = action.payload || "Something went wrong!";
      })
  }
})

type AddressRootState = { addresses: AddressState };
export default addressSlice.reducer;
export const { resetAddressStatus } = addressSlice.actions;
export const selectAllAddresses = (state: AddressRootState) =>
  state.addresses.addressesData;
export const selectAllAddressStatus = (state: AddressRootState) =>
  state.addresses.status;
export const selectAllAddressError = (state: AddressRootState) =>
  state.addresses.error;
export const selectMyAddresses = (state: AddressRootState) =>
  state.addresses.myAddressData;
export const selectMyAddressStatus = (state: AddressRootState) =>
  state.addresses.myAddressStatus;
export const selectMyAddressError = (state: AddressRootState) =>
  state.addresses.myAddressError;
export const selectMyAddressDetail = (state: AddressRootState) =>
  state.addresses.myAddressDetailData;
export const selectMyAddressStatusDetail = (state: AddressRootState) =>
  state.addresses.myAddressStatusDetail;
export const selectMyAddressErrorDetail = (state: AddressRootState) =>
  state.addresses.myAddressErrorDetail;