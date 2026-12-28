import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Status } from "../../interfaceContext/Status";
import type { AdminUpdateUserRoleInput, ChangeUserPasswordInput, UpdateUserInputArg, User } from "../../interfaceContext/User";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface UserState {
  usersData: User[],
  status: Status,
  error: string | null,

  userDetail: User | null,
  statusDetail: Status,
  errorDetail: string | null,

  activeUsersData: User[],
  activeUserStatus: Status,
  activeUserError: string | null
}

export const fetchUsers = createAsyncThunk<
User[],
void,
{ rejectValue: string }>('users/fetchUsers', async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<User[]>('/users');

    if(!response?.data) return thunkAPI.rejectWithValue("No users found!");

    console.log("All Users: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch users data!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchUserById = createAsyncThunk<
User,
number,
{ rejectValue: string }>('users/fetchUserById', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.get<User>(`/users/${id}`);

    if(!response?.data) return thunkAPI.rejectWithValue("No user found!");

    console.log("User: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch user by id!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchActiveUsers = createAsyncThunk<
User[],
void,
{ rejectValue: string }>('users/fetchActiveUsers', async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<User[]>(`/users/active`);

    if(!response?.data) return thunkAPI.rejectWithValue("No active user found!");

    console.log("Active User: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch active users data!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const updateUser = createAsyncThunk<
User,
UpdateUserInputArg,
{ rejectValue: string }>('users/updateUser', async ({ id, payload }, thunkAPI) => {
  try {
    const response = await axiosConfig.put<User>(`/users/${id}`, payload);

    if(!response?.data) return thunkAPI.rejectWithValue("Unable to update user!");

    console.log("User updated: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to update user info!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const updateUserRole = createAsyncThunk<
User,
AdminUpdateUserRoleInput,
{ rejectValue: string }>('users/updateUserRole', async ({ id, role }, thunkAPI) => {
  try {
    const response = await axiosConfig.patch<User>(`/users/${id}/role`, {
      role: role
    });

    if(!response?.data) return thunkAPI.rejectWithValue("Unable to update user role!");

    console.log("User role updated: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to update user role!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const deactivateUser = createAsyncThunk<
number,
number,
{ rejectValue: string }>('users/deactivateUser', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.delete<void>(`/users/${id}`);

    if(response?.status === 200 || response.status === 204) return id;

    return thunkAPI.rejectWithValue("Unable to deactivate user!");
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to deactivate user!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const changeUserPassword = createAsyncThunk<
number,
ChangeUserPasswordInput,
{ rejectValue: string }>('users/changeUserPassword', async ({id, oldPassword, newPassword}, thunkAPI) => {
  try {
    const response = await axiosConfig.post<void>(`/users/${id}/change-password`, {
      oldPassword,
      newPassword
    });

    if(response?.status === 200 || response.status === 204) return id;

    console.log("User role updated: ", response?.data);

    return thunkAPI.rejectWithValue("Unable to change user password!");
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to change user password!");
    return thunkAPI.rejectWithValue(msg);
  }
})

export const reactivateUser = createAsyncThunk<
number,
number,
{ rejectValue: string }>('users/reactivateUser', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.post<User>(`/users/${id}/activate-user`);

    if(response?.status === 200 || response.status === 204) return id;

    console.log("User activated: ", response?.data);

    return thunkAPI.rejectWithValue("Unable to reactivate user!");
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to reactivate user!");
    return thunkAPI.rejectWithValue(msg);
  }
})

const initialState : UserState = {
  usersData: [],
  status: "idle",
  error: null,

  userDetail: null,
  statusDetail: "idle",
  errorDetail: null,

  activeUsersData: [],
  activeUserStatus: "idle",
  activeUserError: null
}

export const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    resetUserStatus: (state) => {
      state.status = "idle";
      state.error = null;
      state.statusDetail = "idle";
      state.errorDetail = null;
    },
    clearUserDetail: (state) => {
      state.userDetail = null;
      state.statusDetail = "idle";
      state.errorDetail = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.usersData = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to fetch users!";
      })
      // fetch user by id
      .addCase(fetchUserById.pending, (state) => {
        state.statusDetail = "loading";
        state.errorDetail = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.statusDetail = "succeeded";
        state.userDetail = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.statusDetail = "failed";
        state.errorDetail = action.payload || "Unable to fetch user by id!";
      })
      // fetch active user
      .addCase(fetchActiveUsers.pending, (state) => {
        state.activeUserStatus = "loading";
        state.activeUserError = null;
      })
      .addCase(fetchActiveUsers.fulfilled, (state, action) => {
        state.activeUserStatus = "succeeded";
        state.activeUsersData = action.payload;
      })
      .addCase(fetchActiveUsers.rejected, (state, action) => {
        state.activeUserStatus = "failed";
        state.activeUserError = action.payload || "Unable to fetch active user!";
      })
      // update users
      .addCase(updateUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        const updated = action.payload;

        if(Array.isArray(state.usersData)) {
          state.usersData = state.usersData.map((user) => user.id === updated.id ? updated : user);
        }

        if(Array.isArray(state.activeUsersData)) {
          state.activeUsersData = state.activeUsersData.map((user) => user.id === updated.id ? updated : user);
        }

        state.userDetail = updated;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to update user info!";
      })
      // update user role
      .addCase(updateUserRole.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.status = "succeeded";
        const updated = action.payload;

        if(Array.isArray(state.usersData)) {
          state.usersData = state.usersData.map((user) => user.id === updated.id ? updated : user);
        }

        if(Array.isArray(state.activeUsersData)) {
          state.activeUsersData = state.activeUsersData.map((user) => user.id === updated.id ? updated : user);
        }

        state.userDetail = updated;
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to update user role!";
      })
      // change user password
      .addCase(changeUserPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(changeUserPassword.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(changeUserPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to change user password!";
      })
      // deactivate user
      .addCase(deactivateUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deactivateUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        const deletedId = action.payload;
        state.usersData = state.usersData.filter(
          (item) => item.id !== deletedId
        );
        if (state.userDetail?.id === deletedId) {
          state.userDetail = null;
        }
      })
      .addCase(deactivateUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to deactivate user!";
      })
      // reactivate user
      .addCase(reactivateUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(reactivateUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        const restoredId = action.payload;

        state.usersData = state.usersData.map((item) =>
          item.id === restoredId ? { ...item, active: true } : item
        );

        if (state.userDetail?.id === restoredId) {
          state.userDetail = { ...state.userDetail, active: true };
        }
      })
      .addCase(reactivateUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to reactivate user!";
      })
  }
})

export default userSlice.reducer;
export const { resetUserStatus, clearUserDetail } = userSlice.actions;
type UserRootState = { users: UserState };
export const selectUsers = (state: UserRootState) =>
  state.users.usersData;
export const selectUserStatus = (state: UserRootState) =>
  state.users.status;
export const selectUserError = (state: UserRootState) =>
  state.users.error;
export const selectUserDetail = (state: UserRootState) =>
  state.users.userDetail;
export const selectUserStatusDetail = (state: UserRootState) =>
  state.users.statusDetail;
export const selectUserErrorDetail = (state: UserRootState) =>
  state.users.errorDetail;