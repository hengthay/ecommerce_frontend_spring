import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { CategoryIncome, Dashboard, MonthlyIncome, MonthlyIncomeInput, TopProduct } from "../../interfaceContext/Dashboard";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";
import { axiosConfig } from "../../AxiosConfig";

interface DashboardState {
  dashboardsData: Dashboard | null,
  dashboardStatus: Status,
  dashboardError: string | null,

  monthlyIncomeData: MonthlyIncome[],
  monthlyIncomeStatus: Status,
  monthlyIncomeError: string | null,
  
  categoryIncomeData: CategoryIncome[],
  categoryIncomeStatus: Status,
  categoryIncomeError: string | null,

  topProductData: TopProduct[],
  topProductStatus: Status,
  topProductError: string | null
}

export const fetchDashboardData = createAsyncThunk<
  Dashboard,
  void,
  { rejectValue: string }
>(
  'dashboards/fetchDashboardData', async (_, thunkAPI) => {
    try {
      const response = await axiosConfig.get<Dashboard>('/dashboard/summary');

      if(!response?.data) return thunkAPI.rejectWithValue("Dashboard state is empty!");

      console.log("Dashboard State: ", response?.data);

      return response?.data;
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to fetch dashboard state!");
      return thunkAPI.rejectWithValue(msg);
    }
  }
)

export const fetchMonthlyIncome = createAsyncThunk<
  MonthlyIncome[],
  MonthlyIncomeInput | undefined,
  { rejectValue: string }
>("dashboards/fetchMonthlyIncome", async (params, thunkAPI) => {
  try {
    const response = await axiosConfig.get<MonthlyIncome[]>(
      "/dashboard/product-income",
      {
        params: {
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }
    );

    if (!response?.data) {
      return thunkAPI.rejectWithValue("Monthly income data is empty!");
    }

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch monthly income!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchCategoryIncome = createAsyncThunk<
  CategoryIncome[],
  void,
  { rejectValue: string }
>("dashboards/fetchCategoryIncome", async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<CategoryIncome[]>(
      "/dashboard/category-income"
    );

    if (!response?.data) {
      return thunkAPI.rejectWithValue("Category income data is empty!");
    }

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch category income!");
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchTopProducts = createAsyncThunk<
  TopProduct[],
  void,
  { rejectValue: string }
>("dashboards/fetchTopProducts", async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<TopProduct[]>(
      "/dashboard/top-selling-products"
    );

    if (!response?.data) {
      return thunkAPI.rejectWithValue("Top products data is empty!");
    }

    return response.data;
  } catch (error) {
    const msg = extractErrorMessage(error, "Unable to fetch top products!");
    return thunkAPI.rejectWithValue(msg);
  }
});

const initialState : DashboardState = {
  dashboardsData: null,
  dashboardStatus: "idle",
  dashboardError: null,

  monthlyIncomeData: [],
  monthlyIncomeStatus: "idle",
  monthlyIncomeError: null,
  
  categoryIncomeData: [],
  categoryIncomeStatus: "idle",
  categoryIncomeError: null,

  topProductData: [],
  topProductStatus: "idle",
  topProductError: null  
}

const dashboardSlice = createSlice({
  name: "dashboards",
  initialState,
  reducers: {
    resetDashboardStatus: (state) => {
      state.dashboardStatus = "idle";
      state.categoryIncomeStatus = "idle";
      state.monthlyIncomeStatus = "idle";
      state.topProductStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder
      // Dashboard summary
      .addCase(fetchDashboardData.pending, (state) => {
        state.dashboardStatus = "loading";
        state.dashboardError = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.dashboardStatus = "succeeded";
        state.dashboardsData = action.payload;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.dashboardStatus = "failed";
        state.dashboardError = action.payload ?? "Unable to fetch dashboard state!";
      })

      // Monthly product income
      .addCase(fetchMonthlyIncome.pending, (state) => {
        state.monthlyIncomeStatus = "loading";
        state.monthlyIncomeError = null;
      })
      .addCase(fetchMonthlyIncome.fulfilled, (state, action) => {
        state.monthlyIncomeStatus = "succeeded";
        state.monthlyIncomeData = action.payload;
      })
      .addCase(fetchMonthlyIncome.rejected, (state, action) => {
        state.monthlyIncomeStatus = "failed";
        state.monthlyIncomeError = action.payload ?? "Unable to fetch monthly income!";
      })

      // Category income
      .addCase(fetchCategoryIncome.pending, (state) => {
        state.categoryIncomeStatus = "loading";
        state.categoryIncomeError = null;
      })
      .addCase(fetchCategoryIncome.fulfilled, (state, action) => {
        state.categoryIncomeStatus = "succeeded";
        state.categoryIncomeData = action.payload;
      })
      .addCase(fetchCategoryIncome.rejected, (state, action) => {
        state.categoryIncomeStatus = "failed";
        state.categoryIncomeError = action.payload ?? "Unable to fetch category income!";
      })

      // Top selling products
      .addCase(fetchTopProducts.pending, (state) => {
        state.topProductStatus = "loading";
        state.topProductError = null;
      })
      .addCase(fetchTopProducts.fulfilled, (state, action) => {
        state.topProductStatus = "succeeded";
        state.topProductData = action.payload;
      })
      .addCase(fetchTopProducts.rejected, (state, action) => {
        state.topProductStatus = "failed";
        state.topProductError = action.payload ?? "Unable to fetch top products!";
      });
  }
})

type DashboardStateRoot = { dashboards: DashboardState }
export default dashboardSlice.reducer;
export const { resetDashboardStatus } = dashboardSlice.actions;
export const selectDashboard = (state: DashboardStateRoot) => state.dashboards.dashboardsData;
export const selectDashboardStatus = (state: DashboardStateRoot) => state.dashboards.dashboardStatus;
export const selectDashboardError = (state: DashboardStateRoot) => state.dashboards.dashboardError;
export const selectMonthlyIncome = (state: DashboardStateRoot) => state.dashboards.monthlyIncomeData;
export const selectMonthlyIncomeStatus = (state: DashboardStateRoot) => state.dashboards.monthlyIncomeStatus;
export const selectMonthlyIncomeError = (state: DashboardStateRoot) => state.dashboards.monthlyIncomeError;
export const selectCategoryIncome = (state: DashboardStateRoot) => state.dashboards.categoryIncomeData;
export const selectCategoryIncomeStatus = (state: DashboardStateRoot) => state.dashboards.categoryIncomeStatus;
export const selectCategoryIncomeError = (state: DashboardStateRoot) => state.dashboards.categoryIncomeError;
export const selectTopProduct = (state: DashboardStateRoot) => state.dashboards.topProductData;
export const selectTopProductStatus = (state: DashboardStateRoot) => state.dashboards.topProductStatus;
export const selectTopProductError = (state: DashboardStateRoot) => state.dashboards.topProductError;