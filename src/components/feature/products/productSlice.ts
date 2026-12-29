import type {
  CreateProductInput,
  Product,
  ProductPagination,
  UpdateProductArg,
} from "../../interfaceContext/Product";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { axiosConfig } from "../../AxiosConfig";
import type { Status } from "../../interfaceContext/Status";
import { extractErrorMessage } from "../../interfaceContext/ApiErrorReponse";

interface ProductState {
  productsData: Product[];
  status: Status | null;
  error: string | null;

  activeProducts: Product[];
  activeStatus: Status | null;
  activeError: string | null;

  productPaginationData: ProductPagination | null;
  productPaginationStatus: Status | null;
  productPaginationError: string | null;

  productDetailData: Product | null;
  statusDetail: Status | null;
  errorDetail: string | null;
}

// 1st arg is return data, 2nd arg is argument that pass to function, 3rd arg is the error message or reject value.
export const fetchAllProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>("products/fetchAllProducts", async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get("/products/all");

    if (!response?.data) return thunkAPI.rejectWithValue("Product not found.");

    console.log("All Products: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to fetch products!");
    console.log("Error to fetch products: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchProducts = createAsyncThunk<
  ProductPagination,
  { page: number; size: number; sortDir: string },
  { rejectValue: string }
>("products/fetchProducts", async ({ page, size, sortDir }, thunkAPI) => {
  try {
    const response = await axiosConfig.get<ProductPagination>(
      `/products?page=${page}&size=${size}&sortDir=${sortDir}`,
    );

    if (!response?.data) return thunkAPI.rejectWithValue("Product not found.");

    console.log("Products Pagination: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to fetch products!");
    console.log("Error to fetch products: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchActiveProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>("products/fetchActiveProducts", async (_, thunkAPI) => {
  try {
    const response = await axiosConfig.get<Product[]>("/products/active");

    if (!response?.data) return thunkAPI.rejectWithValue("Product not found.");

    console.log("Active Products: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to fetch produts!");
    console.log("Error to fetch products: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const fetchProductById = createAsyncThunk<
  Product,
  number,
  { rejectValue: string }
>("products/fetchProductById", async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.get<Product>(`/products/${id}`);

    if (!response?.data) return thunkAPI.rejectWithValue("Product not found.");

    console.log("Product: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to fetch product!");
    console.log("Error to fetch product: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const createProduct = createAsyncThunk<
  Product,
  CreateProductInput | FormData,
  { rejectValue: string }
>("products/createProduct", async (payload, thunkAPI) => {
  try {
    const response = await axiosConfig.post<Product>(`/products`, 
      payload, 
      {
        headers: {
        "Content-Type": "multipart/form-data"
        }
      }
    );

    if (!response?.data)
      return thunkAPI.rejectWithValue("Product failed to create.");

    console.log("Product created: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to create product!");
    console.log("Error to create product: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const updateProduct = createAsyncThunk<
  Product,
  UpdateProductArg,
  { rejectValue: string }
>("products/updateProduct", async ({ id, payload }, thunkAPI) => {
  try {
    const response = await axiosConfig.put<Product>(`/products/${id}`, 
      payload, 
      {
        headers: {
        "Content-Type": "multipart/form-data"
        }
      }
    );

    if (!response?.data)
      return thunkAPI.rejectWithValue("Product failed to update.");

    console.log("Product updated: ", response?.data);

    return response?.data ?? [];
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to update product!");
    console.log("Error to update product: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const deleteProduct = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("products/deleteProduct", async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.delete<number>(`/products/${id}`);

    if (response?.status === 200 || response?.status === 204) return id;

    if (response?.data) return id;

    return thunkAPI.rejectWithValue("Product not found.");
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to update product!");
    console.log("Error to update product: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

export const restoreProduct = createAsyncThunk<
  Product,
  number,
  { rejectValue: string }
>("products/restoreProduct", async (id, thunkAPI) => {
  try {
    const response = await axiosConfig.post<Product>(`/products/${id}/restore`);

    if (!response?.data) {
      return thunkAPI.rejectWithValue('Product not found.');
    }

    return response?.data ?? null;
  } catch (error) {
    const msg = extractErrorMessage(error, "Failed to update product!");
    console.log("Error to update product: " + msg);
    return thunkAPI.rejectWithValue(msg);
  }
});

const initialState: ProductState = {
  productsData: [],
  status: "idle",
  error: null,

  activeProducts: [],
  activeStatus: "idle",
  activeError: null,

  productPaginationData: null,
  productPaginationStatus: "idle",
  productPaginationError: null,

  // Product Detail
  productDetailData: null,
  statusDetail: "idle",
  errorDetail: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    resetProductStatus: (state) => {
      state.status = "idle";
      state.statusDetail = "idle";
      state.productPaginationStatus = "idle";
      state.error = null;
      state.productPaginationError = null;
      state.errorDetail = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // All Product
      .addCase(fetchAllProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.productsData = action.payload;
      })
      .addCase(fetchAllProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
      // Product Pagination
      .addCase(fetchProducts.pending, (state) => {
        state.productPaginationStatus = "loading";
        state.productPaginationError = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.productPaginationStatus = "succeeded";
        state.productPaginationError = null;
        state.productPaginationData = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.productPaginationStatus = "failed";
        state.productPaginationError = action.payload || "Something went wrong!";
      })
      // Active Products
      .addCase(fetchActiveProducts.pending, (state) => {
        state.activeStatus = "loading";
        state.activeError = null;
      })
      .addCase(fetchActiveProducts.fulfilled, (state, action) => {
        state.activeStatus = "succeeded";
        state.activeError = null;
        state.activeProducts = action.payload;
      })
      .addCase(fetchActiveProducts.rejected, (state, action) => {
        state.activeStatus = "failed";
        state.activeError = action.payload || "Something went wrong!";
      })
      // Product detail
      .addCase(fetchProductById.pending, (state) => {
        state.statusDetail = "loading";
        state.errorDetail = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.statusDetail = "succeeded";
        state.errorDetail = null;
        state.productDetailData = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.statusDetail = "failed";
        state.errorDetail = action.payload || "Something went wrong!";
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;

        if(Array.isArray(state.productsData)) {
          state.productsData.push(action.payload);
        }
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        const updatedProduct = action.payload;

        if(Array.isArray(state.productsData)) {
          state.productsData.map((pro) => pro.id === updatedProduct.id ? updatedProduct : pro);
        }

        // Set updated product to product detail
        if(state.productDetailData?.id === updatedProduct.id) {
          state.productDetailData = updatedProduct;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        const deletedProduct = action.payload;

        if(Array.isArray(state.productsData)) {
          state.productsData.filter((pro) => pro.id !== deletedProduct);
        }

        // Set updated product to product detail
        if(state.productDetailData?.id === deletedProduct) {
          state.productDetailData = null;
        }
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
      // Restore Product
      .addCase(restoreProduct.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(restoreProduct.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        const restoredProduct = action.payload;

        if(Array.isArray(state.productsData)) {
          const exists = state.productsData.some((pro) => pro.id === restoredProduct.id);
          if(!exists) {
            state.productsData.push(restoredProduct);
          }
        }

        // Update product detail if currently viewing it
        if (state.productDetailData?.id === restoredProduct.id) {
          state.productDetailData = restoredProduct;
        }
      })
      .addCase(restoreProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong!";
      })
  },
});

type ProductRootState = { products: ProductState };

export default productSlice.reducer;
export const { resetProductStatus } = productSlice.actions;
export const selectAllProducts = (state: ProductRootState) =>
  state.products.productsData;
export const selectProductStatus = (state: ProductRootState) =>
  state.products.status;
export const selectProductError = (state: ProductRootState) =>
  state.products.error;
export const selectActiveProducts = (state: ProductRootState) =>
  state.products.activeProducts;
export const selectActiveProductStatus = (state: ProductRootState) =>
  state.products.activeStatus;
export const selectActiveProductError = (state: ProductRootState) =>
  state.products.activeError;
export const selectProductDetail = (state: ProductRootState) =>
  state.products.productDetailData;
export const selectProductStatusDetail = (state: ProductRootState) =>
  state.products.statusDetail;
export const selectProductErrorDetail = (state: ProductRootState) =>
  state.products.errorDetail;
export const selectProductsPagination = (state: ProductRootState) =>
  state.products.productPaginationData;
export const selectProductPaginationStatus = (state: ProductRootState) =>
  state.products.productPaginationStatus;
export const selectProductPaginationError = (state: ProductRootState) =>
  state.products.productPaginationError;
