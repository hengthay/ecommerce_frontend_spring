import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryArg,
} from "../../interfaceContext/Category";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface CategoryState {
  categoriesData: Category[];
  status: Status;
  error: string | null;

  categoryDetail: Category | null;
  statusDetail: Status;
  errorDetail: string | null;

  mutationStatus: Status;
  mutationError: string | null;
}

export const fetchCategory = createAsyncThunk<
  Category[],
  void,
  { rejectValue: string }
>("categories/fetchCategory", async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<Category[]>("/categories/all-status");

    if (!response?.data) return thunkAPI.rejectWithValue("Category not found!");

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch category!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchCategoryById = createAsyncThunk<
  Category,
  number,
  { rejectValue: string }
>("categories/fetchCategoryById", async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.get<Category>(`/categories/${id}`);

    if (!response?.data) return thunkAPI.rejectWithValue("Category not found!");

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch category details!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const createCategory = createAsyncThunk<
  Category,
  CreateCategoryInput,
  { rejectValue: string }
>("categories/createCategory", async (payload, thunkAPI) => {
  try {
    const response = await axiosConfig.post<Category>("/categories", payload);

    if (!response?.data)
      return thunkAPI.rejectWithValue("Failed to create category!");

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to create category!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const updateCategory = createAsyncThunk<
  Category,
  UpdateCategoryArg,
  { rejectValue: string }
>("categories/updateCategory", async ({ id, payload }, thunkAPI) => {
  try {
    const response = await axiosConfig.put<Category>(
      `/categories/${id}`,
      payload
    );

    if (!response?.data)
      return thunkAPI.rejectWithValue("Failed to update category!");

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to update category!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const deleteCategory = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("categories/deleteCategory", async (id, thunkAPI) => {
  try {
    await axiosConfig.delete(`/categories/${id}`);
    return id;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to delete category!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const restoreCategory = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("categories/restoreCategory", async (id, thunkAPI) => {
  try {
    await axiosConfig.patch<Category | undefined>(
      `/categories/${id}/restore`
    );

    return id;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to restore category!");
    return thunkAPI.rejectWithValue(msg);
  }
});

const initialState: CategoryState = {
  categoriesData: [],
  status: "idle",
  error: null,

  categoryDetail: null,
  statusDetail: "idle",
  errorDetail: null,

  mutationStatus: "idle",
  mutationError: null,
};

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    resetCategoryStatus: (state) => {
      state.status = "idle";
      state.statusDetail = "idle";
      state.mutationStatus = "idle";
      state.error = null;
      state.errorDetail = null;
      state.mutationError = null;
    },
    clearCategoryDetail: (state) => {
      state.categoryDetail = null;
      state.statusDetail = "idle";
      state.errorDetail = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCategory
      .addCase(fetchCategory.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCategory.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.categoriesData = action.payload;
      })
      .addCase(fetchCategory.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Unable to fetch category!";
      })

      // fetchCategoryById
      .addCase(fetchCategoryById.pending, (state) => {
        state.statusDetail = "loading";
        state.errorDetail = null;
      })
      .addCase(fetchCategoryById.fulfilled, (state, action) => {
        state.statusDetail = "succeeded";
        state.categoryDetail = action.payload;
      })
      .addCase(fetchCategoryById.rejected, (state, action) => {
        state.statusDetail = "failed";
        state.errorDetail =
          action.payload ?? "Unable to fetch category details!";
      })

      // createCategory
      .addCase(createCategory.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.categoriesData.unshift(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload ?? "Unable to create category!";
      })

      // updateCategory
      .addCase(updateCategory.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const updated = action.payload;
        state.categoriesData = state.categoriesData.map((item) =>
          item.id === updated.id ? updated : item
        );
        if (state.categoryDetail?.id === updated.id) {
          state.categoryDetail = updated;
        }
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload ?? "Unable to update category!";
      })

      // deleteCategory
      .addCase(deleteCategory.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const deletedId = action.payload;
        state.categoriesData = state.categoriesData.filter(
          (item) => item.id !== deletedId
        );
        if (state.categoryDetail?.id === deletedId) {
          state.categoryDetail = null;
        }
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload ?? "Unable to delete category!";
      })

      // restoreCategory
      .addCase(restoreCategory.pending, (state) => {
        state.mutationStatus = "loading";
        state.mutationError = null;
      })
      .addCase(restoreCategory.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        const restoredId = action.payload;

        state.categoriesData = state.categoriesData.map((item) =>
          item.id === restoredId ? { ...item, active: true } : item
        );

        if (state.categoryDetail?.id === restoredId) {
          state.categoryDetail = { ...state.categoryDetail, active: true };
        }
      })
      .addCase(restoreCategory.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.mutationError = action.payload ?? "Unable to restore category!";
      });
  },
});

type CategoryRootState = { categories: CategoryState };

export default categorySlice.reducer;
export const { resetCategoryStatus, clearCategoryDetail } = categorySlice.actions;

export const selectCategory = (state: CategoryRootState) =>
  state.categories.categoriesData;
export const selectCategoryStatus = (state: CategoryRootState) =>
  state.categories.status;
export const selectCategoryError = (state: CategoryRootState) =>
  state.categories.error;
export const selectCategoryDetail = (state: CategoryRootState) =>
  state.categories.categoryDetail;
export const selectCategoryStatusDetail = (state: CategoryRootState) =>
  state.categories.statusDetail;
export const selectCategoryErrorDetail = (state: CategoryRootState) =>
  state.categories.errorDetail;
export const selectCategoryMutationStatus = (state: CategoryRootState) =>
  state.categories.mutationStatus;
export const selectCategoryMutationError = (state: CategoryRootState) =>
  state.categories.mutationError;