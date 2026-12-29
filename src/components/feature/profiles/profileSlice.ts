import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { CreateUserProfileInput, UpdateUserProfileArg, UserProfile } from "../../interfaceContext/Profile";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";
import { forceLogout } from "../auth/authSlice";

interface ProfileState {
  profiles: UserProfile[],
  status: Status,
  error: string | null,

  myProfile: UserProfile | null,
  myStatus: Status,
  myError: string | null,
  
  profileDetail: UserProfile | null,
  statusDetail: Status,
  errorDetail: string | null
}

export const fetchAllProfiles = createAsyncThunk<
  UserProfile[],
  void,
  { rejectValue: string}
>('profiles/fetchAllProfiles', async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<UserProfile[]>('/profiles');

    if(!response?.data) return thunkAPI.rejectWithValue("Profile not founds.");

    console.log("All Profiles: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch all profiles!");
    console.log("Error to fetch all profiles data: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchMyProfile = createAsyncThunk<
  UserProfile,
  void,
  { rejectValue: string}
>('profiles/fetchMyProfile', async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<UserProfile>('/profiles/me');

    if(!response?.data) return thunkAPI.rejectWithValue("Profile not found!");

    console.log("My Profiles: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch my profile!");
    console.log("Error to fetch my profile: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const fetchProfileById = createAsyncThunk<
  UserProfile,
  number,
  { rejectValue: string}
>('profiles/fetchProfileById', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.get<UserProfile>(`/profiles/${id}`);

    if(!response?.data) return thunkAPI.rejectWithValue("Profile not found!");

    console.log("Profile Detail: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch profile detail!");
    console.log("Error to fetch profile detail: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const createProfile = createAsyncThunk<
  UserProfile,
  CreateUserProfileInput | FormData,
  { rejectValue: string}
>('profiles/createProfile', async (payload, thunkAPI) => {
  try {
    const response = await axiosConfig.post<UserProfile>(`/profiles`, payload, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    if(!response?.data) return thunkAPI.rejectWithValue("Unable to create profile!");

    console.log("Profile Created: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to create profile!");
    console.log("Error to create profile: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const updateProfile = createAsyncThunk<
  UserProfile,
  UpdateUserProfileArg,
  { rejectValue: string}
>('profiles/updateProfile', async ({ id, payload }, thunkAPI) => {
  try {
    const response = await axiosConfig.put<UserProfile>(`/profiles/${id}`, payload, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    if(!response?.data) return thunkAPI.rejectWithValue("Unable to update profile!");

    console.log("Profile Updated: ", response?.data);

    return response?.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to update profile!");
    console.log("Error to update profile: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const deactivateProfile = createAsyncThunk<
  number,
  number,
  { rejectValue: string}
>('profiles/deactivateProfile', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.delete<void>(`/profiles/${id}/deactivate`);

    if(response?.status === 200 || response?.status === 204) return id;

    return thunkAPI.rejectWithValue("Unable to deactivate profile!");
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to deactivate profile!");
    console.log("Error to deactivate profile: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

export const reactivateProfile = createAsyncThunk<
  number,
  number,
  { rejectValue: string}
>('profiles/reactivateProfile', async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.patch<void>(`/profiles/${id}/reactivate`);

    if(response?.status === 200 || response?.status === 204) return id;

    return thunkAPI.rejectWithValue("Unable to reactivate profile!");
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to reactivate profile!");
    console.log("Error to reactivate profile: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
})

const initialState : ProfileState = {
  profiles: [],
  status: "idle",
  error: null,

  myProfile: null,
  myStatus: "idle",
  myError: null,
  
  profileDetail: null,
  statusDetail: "idle",
  errorDetail: null
}
const profileSlice = createSlice({
  name: "profiles",
  initialState,
  reducers: {
    resetProfileStatus: (state) => {
      state.status = 'idle';
      state.myStatus = "idle";
      state.statusDetail = "idle";
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch all profiles
      .addCase(fetchAllProfiles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllProfiles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profiles = action.payload;
      })
      .addCase(fetchAllProfiles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to fetch all profiles!";
      })

      // Fetch my profile
      .addCase(fetchMyProfile.pending, (state) => {
        state.myStatus = "loading";
        state.myError = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.myStatus = "succeeded";
        state.myProfile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.myStatus = "failed";
        state.myError = action.payload ?? "Unable to fetch my profile!";
      })

      // Fetch profile by ID
      .addCase(fetchProfileById.pending, (state) => {
        state.statusDetail = "loading";
        state.errorDetail = null;
      })
      .addCase(fetchProfileById.fulfilled, (state, action) => {
        state.statusDetail = "succeeded";
        state.profileDetail = action.payload;
      })
      .addCase(fetchProfileById.rejected, (state, action) => {
        state.statusDetail = "failed";
        state.errorDetail = action.payload ?? "Unable to fetch profile detail!";
      })

      // Create profile
      .addCase(createProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profiles.push(action.payload);
      })
      .addCase(createProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to create profile!";
      })

      // Update profile
      .addCase(updateProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        const idx = state.profiles.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) {
          state.profiles[idx] = action.payload;
        }
        if (state.myProfile?.id === action.payload.id) {
          state.myProfile = action.payload;
        }
        if (state.profileDetail?.id === action.payload.id) {
          state.profileDetail = action.payload;
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to update profile!";
      })

      // Deactivate profile
      .addCase(deactivateProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deactivateProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profiles = state.profiles.filter((p) => p.id !== action.payload);
        if (state.profileDetail?.id === action.payload) {
          state.profileDetail = null;
        }
      })
      .addCase(deactivateProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to deactivate profile!";
      })

      // Reactivate profile
      .addCase(reactivateProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(reactivateProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        const target = state.profiles.find((p) => p.id === action.payload);
        if (target && "active" in target) {
          (target as UserProfile & { active?: boolean }).active = true;
        }
      })
      .addCase(reactivateProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to reactivate profile!";
      })
      .addCase(forceLogout, (state) => {
        state.myProfile = null;
        state.myStatus = 'idle';
        state.myError = null;
      });
  }
})

type ProfileStateRoot = { profiles: ProfileState };
export default profileSlice.reducer;
export const { resetProfileStatus } = profileSlice.actions;
export const selectAllProfiles = (state : ProfileStateRoot) => state.profiles.profiles;
export const selectAllProfileStatus = (state : ProfileStateRoot) => state.profiles.status;
export const selectAllProfileError = (state : ProfileStateRoot) => state.profiles.error;
export const selectMyProfile = (state : ProfileStateRoot) => state.profiles.myProfile;
export const selectMyProfileStatus = (state : ProfileStateRoot) => state.profiles.myStatus;
export const selectMyProfileError = (state : ProfileStateRoot) => state.profiles.myError;
export const selectProfileDetail = (state : ProfileStateRoot) => state.profiles.profileDetail;
export const selectProfileStatusDetail = (state : ProfileStateRoot) => state.profiles.statusDetail;
export const selectProfileErrorDetail = (state : ProfileStateRoot) => state.profiles.errorDetail;
