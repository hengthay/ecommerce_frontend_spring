import axios, { AxiosError } from "axios";
import { axiosConfig } from "../../AxiosConfig";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Status } from "../../interfaceContext/Status";
import type { ApiErrorResponse } from "../../interfaceContext/ApiErrorReponse";
import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from "../../interfaceContext/Auth";

// Type of AuthState
export interface AuthState {
  userData: AuthResponse | null;
  user: User | null;
  status: Status;
  error: string | null;
}

// Extract data from localStorage
const getStoredUserData = (): AuthResponse | null => {
  try {
    const raw = localStorage.getItem("userData");
    return raw ? (JSON.parse(raw) as AuthResponse) : null;
  } catch {
    return null;
  }
};

// Get message from Axios
const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    return axiosErr.response?.data?.message || axiosErr.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

const initialState : AuthState = {
  userData: getStoredUserData(),
  user: null,
  status: "idle",
  error: null
}

// <Response Token, Define Field Require, Throw Error If failed>
export const loginUser = createAsyncThunk<AuthResponse, LoginCredentials, { rejectValue: string }>('auth/loginUser', async (formData, thunkAPI) => {
  try {
    console.log("Redux store credential: ", formData);
    const res = await axiosConfig.post(`/auth/login`, formData);

    if(!res?.data) {
      return thunkAPI.rejectWithValue("Failed to login!");
    }

    console.log("Reponse Data: ", res?.data);

    return res?.data ?? null;
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to login user!");
    console.log('Error to login: ' + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const registerUser = createAsyncThunk<AuthResponse, RegisterCredentials, { rejectValue: string }>(
  'auth/registerUser', async (formData, thunkAPI) => {
  try {
    console.log("Redux store credential: ", formData);
    const res = await axiosConfig.post(`/users`, formData);

    if(!res?.data) {
      return thunkAPI.rejectWithValue("Failed to register!");
    }

    console.log("Reponse Data: ", res?.data);

    return res?.data ?? null;
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to register user!");
    console.log('Error to login: ' + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})


export const getCurrentUser = createAsyncThunk<User, void, { rejectValue: string }>('auth/getCurrentUser', async (_, thunkAPI) => {
  try {
    const res = await axiosConfig.get(`/auth/me`);

    if(!res?.data) {
      return thunkAPI.rejectWithValue("Failed to get current user!");
    }

    console.log('Current User: ', res?.data);

    return res?.data ?? null;
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to fetch current user!");
    console.log('Error to fetch current user: ' + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    forceLogout: (state) => {
      state.userData = null;
      state.status = "idle";
      state.error = null;
      state.user = null;
      localStorage.removeItem("userData")
    },
    resetAuthStatus: (state) => {
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.error = null;
        state.status = 'loading';
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.error = null;
        state.status = 'succeeded';
        state.userData = action.payload;
        
        if (action.payload.user) {
          state.user = action.payload.user;
        }

        // Set token to localStorage
        localStorage.setItem("userData", JSON.stringify(action.payload));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to login";
        state.status = 'failed';
      })
      .addCase(registerUser.pending, (state) => {
        state.error = null;
        state.status = "loading";
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.error = null;
        state.status = "succeeded";
        state.userData = action.payload;

        if (action.payload.user) {
          state.user = action.payload.user;
        }

        localStorage.setItem("userData", JSON.stringify(action.payload));
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to register";
        state.status = "failed";
      })
      .addCase(getCurrentUser.pending, (state) => {
        state.error = null;
        state.status = 'loading';
      })
      .addCase(getCurrentUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.error = null;
        state.status = 'succeeded';
        state.user = action.payload;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to fetch current user";
        state.status = 'failed';
      })
  }
});

export default authSlice.reducer;
export const { forceLogout, resetAuthStatus } = authSlice.actions;

type AuthRootState = { auth: AuthState };

export const selectUserToken = (state : AuthRootState) => state.auth.userData;
export const selectCurrentUser = (state : AuthRootState) => state.auth.user;
export const selectAuthStatus = (state : AuthRootState) => state.auth.status;
export const selectAuthError = (state : AuthRootState) => state.auth.error;
export const selectRoleAdmin = (state : AuthRootState) => state.auth.user?.role;