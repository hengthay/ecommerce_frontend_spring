import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../../../app/store';
import {
  fetchProductById,
  resetProductStatus,
  selectProductDetail,
  selectProductErrorDetail,
  selectProductStatusDetail,
  updateProduct,
} from '../../feature/products/productSlice';
import {
  fetchCategory,
  selectCategory,
  selectCategoryStatus,
} from '../../feature/categories/categorySlice';

interface ProductUpdateFormState {
  title: string;
  price: string;
  stock: string;
  categoryId: string;
  description: string;
}

const ProductUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const productDetail = useSelector(selectProductDetail);
  const detailStatus = useSelector(selectProductStatusDetail);
  const detailError = useSelector(selectProductErrorDetail);

  const categories = useSelector(selectCategory);
  const categoryStatus = useSelector(selectCategoryStatus);

  const [formData, setFormData] = useState<ProductUpdateFormState>({
    title: '',
    price: '',
    stock: '0',
    categoryId: '',
    description: '',
  });
  const [existingImageUrl, setExistingImageUrl] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const numericId = Number(id);
  const isInvalidId = !id || Number.isNaN(numericId) || numericId <= 0;

  useEffect(() => {
    if (categoryStatus === 'idle') {
      dispatch(fetchCategory());
    }
  }, [dispatch, categoryStatus]);

  useEffect(() => {
    if (!isInvalidId) {
      dispatch(fetchProductById(numericId));
    }
  }, [dispatch, numericId, isInvalidId]);

  useEffect(() => {
    if (productDetail && productDetail.id === numericId) {
      setFormData({
        title: productDetail.title ?? '',
        price:
          productDetail.price !== undefined ? String(productDetail.price) : '',
        stock:
          productDetail.stock !== undefined ? String(productDetail.stock) : '0',
        categoryId: productDetail.categoryDto?.id
          ? String(productDetail.categoryDto.id)
          : '',
        description: productDetail.description ?? '',
      });
      setExistingImageUrl(productDetail.imageUrl ?? '');
    }
  }, [productDetail, numericId]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
    if (error) setError('');
  };

  const extractErrorMessage = (err: unknown): string => {
    if (typeof err === 'string' && err.trim()) return err;
    if (err && typeof err === 'object') {
      const record = err as {
        message?: string;
        error?: string;
        detail?: string;
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
      };
      return (
        record.response?.data?.message ||
        record.response?.data?.error ||
        record.response?.data?.detail ||
        record.message ||
        record.error ||
        record.detail ||
        'Unable to update product.'
      );
    }
    return 'Unable to update product.';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInvalidId) {
      setError('Invalid product ID.');
      return;
    }

    const parsedPrice = Number(formData.price);
    const parsedStock = Number(formData.stock);
    const parsedCategoryId = Number(formData.categoryId);

    if (!formData.title.trim()) {
      setError('Product title is required.');
      return;
    }
    if (
      !formData.categoryId ||
      Number.isNaN(parsedCategoryId) ||
      parsedCategoryId <= 0
    ) {
      setError('Please select a category.');
      return;
    }
    if (formData.price === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }
    if (
      formData.stock === '' ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setError('Stock must be a whole number of 0 or greater.');
      return;
    }

    const payload = new FormData();
    payload.append('title', formData.title.trim());
    payload.append('price', String(parsedPrice));
    payload.append('stock', String(parsedStock));
    payload.append('categoryId', String(parsedCategoryId));
    payload.append('description', formData.description.trim());

    if (imageFile) {
      payload.append('imageUrl', imageFile);
    }

    setIsLoading(true);
    try {
      await dispatch(updateProduct({ id: numericId, payload })).unwrap();
      dispatch(resetProductStatus());

      await Swal.fire({
        title: 'Updated',
        text: 'Product updated successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      navigate('/admin/products');
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);

      await Swal.fire({
        title: 'Failed',
        text: message,
        icon: 'error',
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const baseUrl = import.meta.env.VITE_BASE_URL ?? '';
  const resolvedExistingUrl = existingImageUrl
    ? existingImageUrl.startsWith('http')
      ? existingImageUrl
      : `${baseUrl}${existingImageUrl.startsWith('/') ? '' : '/'}${existingImageUrl}`
    : '';
  const displayPreview = previewUrl || resolvedExistingUrl;

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to products</span>
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Edit Product {id ? `#${id}` : ''}
            </h1>
            <p className="text-sm text-stone-600">
              Update product pricing, inventory counts, category assignment, or
              imagery.
            </p>
          </div>
        </div>

        {isInvalidId ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid product ID in route.
          </div>
        ) : detailStatus === 'failed' ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">Unable to load product</p>
              <p className="text-red-700">
                {detailError || 'Product not found.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchProductById(numericId))}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : detailStatus === 'loading' && !productDetail ? (
          <div className="animate-pulse rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-6 w-48 rounded bg-stone-200" />
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-4 md:col-span-2">
                <div className="h-10 rounded bg-stone-200" />
                <div className="h-10 rounded bg-stone-200" />
                <div className="h-28 rounded bg-stone-200" />
              </div>
              <div className="aspect-square rounded-xl bg-stone-200" />
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-6 md:col-span-2">

                <div className="space-y-2">
                  <label
                    htmlFor="title"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                  >
                    Title <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <label
                      htmlFor="categoryId"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                    >
                      Category <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="categoryId"
                      name="categoryId"
                      required
                      value={formData.categoryId}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                    >
                      <option value="">
                        {categoryStatus === 'loading'
                          ? 'Loading...'
                          : 'Select category'}
                      </option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="price"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                    >
                      Price (USD) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="stock"
                      className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                    >
                      Stock <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={formData.stock}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="imageUrl"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                  >
                    Replace Image (optional)
                  </label>
                  <input
                    id="imageUrl"
                    name="imageUrl"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-stone-700 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#16382b] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1e4b3a] focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="description"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full resize-y rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Preview
                </span>
                <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-canvas">
                  {displayPreview ? (
                    <img
                      src={displayPreview}
                      alt={formData.title || 'Product preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="px-4 text-center text-xs text-stone-400">
                      No image available
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500">
                  {imageFile
                    ? `New file: ${imageFile.name}`
                    : 'Keeping current image'}
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
            
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/products"
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#16382b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductUpdate;