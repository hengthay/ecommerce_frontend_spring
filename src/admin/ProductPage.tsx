import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoPlus, GoSearch } from 'react-icons/go';
import type { AppDispatch } from '../app/store';
import {
    deleteProduct,
  fetchProducts,
  resetProductStatus,
  restoreProduct,
  selectProductPaginationError,
  selectProductPaginationStatus,
  selectProductsPagination,
} from '../components/feature/products/productSlice';
import ProductCard from '../components/admin/product/ProductCard';
import Swal from 'sweetalert2';

const ProductPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const products = useSelector(selectProductsPagination);
  const productStatus = useSelector(selectProductPaginationStatus);
  const productError = useSelector(selectProductPaginationError);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (productStatus === 'idle') {
      dispatch(fetchProducts({ page, size, sortDir }));
    }
  }, [dispatch, productStatus, page, size, sortDir]);

  // handle on fetching page
  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    dispatch(fetchProducts({ page: nextPage, size, sortDir }));
  };

  const handleSortToggle = () => {
    const nextSortDir = sortDir === 'asc' ? 'desc' : 'asc';
    setSortDir(nextSortDir);
    setPage(0);
    dispatch(fetchProducts({ page: 0, size, sortDir: nextSortDir }));
  };

  const handleSizeChange = (nextSize: number) => {
    setSize(nextSize);
    setPage(0);
    dispatch(fetchProducts({ page: 0, size: nextSize, sortDir }));
  };

  const handleRetry = () => {
    dispatch(fetchProducts({ page, size, sortDir }));
  };

  const handleOnDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Product will permanently removed!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(deleteProduct(id)).unwrap();

      dispatch(resetProductStatus());

      await Swal.fire({
        title: "Success",
        text: "Product removed success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Product unable to remove " + error,
        icon: "error",
        timer: 1500,
      })
    }
  };

  const handleOnRestore = async (id: number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Product will restore back!',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(restoreProduct(id)).unwrap();

      dispatch(resetProductStatus());

      await Swal.fire({
        title: "Success",
        text: "Product restore success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Product unable to restore " + error,
        icon: "error",
        timer: 1500,
      })
    }
  }

  const items = products?.content ?? [];

  // filter product
  const filteredProducts = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.categoryDto?.name?.toLowerCase().includes(q) ||
      String(item.id).includes(q)
    );
  });

  // first or last page
  const isFirstPage = products?.first ?? page === 0;
  const isLastPage =
    products?.last ??
    (products?.totalPages !== undefined ? page + 1 >= products.totalPages : true);

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto w-full space-y-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Products
            </h1>
            <p className="text-sm text-stone-600">
              Create, update, and manage clothing titles, prices, stock counts, and category assignments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <GoSearch
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            <Link
              to="/admin/products/create"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16382b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a]"
            >
              <GoPlus size={16} />
              <span>New product</span>
            </Link>
          </div>
        </div>

        {productStatus === 'failed' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="font-semibold text-red-950">Unable to load products</p>
              <p className="text-red-700">{productError || 'Product not found.'}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {productStatus !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-205 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      <button
                        type="button"
                        onClick={handleSortToggle}
                        className="inline-flex cursor-pointer items-center gap-1 uppercase hover:text-stone-900"
                      >
                        ID <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                      </button>
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Product
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Category
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Price
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Active
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {/* Product loading */}
                  {productStatus === 'loading' && (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="px-6 py-4"><div className="h-4 w-10 rounded bg-stone-200" /></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-11 w-11 rounded-md bg-stone-200" />
                            <div className="h-4 w-44 rounded bg-stone-200" />
                          </div>
                        </td>
                        <td className="px-6 py-4"><div className="h-4 w-24 rounded bg-stone-200" /></td>
                        <td className="px-6 py-4"><div className="h-4 w-16 rounded bg-stone-200" /></td>
                        <td className="px-6 py-4"><div className="h-4 w-8 rounded bg-stone-200" /></td>
                        <td className="px-6 py-4"><div className="h-6 w-16 rounded-full bg-stone-200" /></td>
                        <td className="px-6 py-4 text-right"><div className="ml-auto h-4 w-20 rounded bg-stone-200" /></td>
                      </tr>
                    ))
                  )
                  }

                  {/* Product empty */}
                  {
                    filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-sm text-stone-500">
                          No products found.
                        </td>
                      </tr>
                    )
                  }

                  {/* Product succeeded */}
                  {
                  filteredProducts.length > 0 && productStatus === "succeeded" && (
                    filteredProducts.map((item: any) => {
                      const isLowStock = item.stock <= 5;

                      return (
                        <ProductCard 
                          key={item.id}
                          item={item} 
                          isLowStock={isLowStock}
                          handleOnDelete={handleOnDelete}
                          handleOnRestore={handleOnRestore}
                        />
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 bg-canvas px-6 py-3.5 text-sm text-stone-600">
              <div className="flex items-center gap-2">
                <span>Rows:</span>
                <select
                  value={size}
                  onChange={(e) => handleSizeChange(Number(e.target.value))}
                  className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-800 focus:border-[#16382b] focus:outline-none"
                >
                  {[5, 10, 20, 50].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {products?.totalElements !== undefined && (
                  <span className="ml-2 text-xs text-stone-500">
                    ({products.totalElements} total)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium">
                  Page {page + 1} of {Math.max(products?.totalPages ?? 1, 1)}
                </span>
                <button
                  type="button"
                  disabled={isFirstPage || productStatus === 'loading'}
                  onClick={() => handlePageChange(page - 1)}
                  className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={isLastPage || productStatus === 'loading'}
                  onClick={() => handlePageChange(page + 1)}
                  className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;