import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../../../app/store';
import {
  createProduct,
  resetProductStatus,
} from '../../feature/products/productSlice';
import {
  fetchCategory,
  selectCategory,
  selectCategoryStatus,
} from '../../feature/categories/categorySlice';

interface ProductFormState {
  title: string;
  price: number;
  stock: number;
  categoryId: number;
  imageUrl: string;
  description: string;
}

const ProductCreate: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const categories = useSelector(selectCategory);
  const categoryStatus = useSelector(selectCategoryStatus);

  const [formData, setFormData] = useState<ProductFormState>({
    title: '',
    price: 0,
    stock: 0,
    categoryId: 0,
    imageUrl: '',
    description: '',
  });

  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  useEffect(() => {
    if (categoryStatus === 'idle') {
      dispatch(fetchCategory());
    }
  }, [dispatch, categoryStatus]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);

    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsedPrice = Number(formData.price);
    const parsedStock = Number(formData.stock);
    const parsedCategoryId = Number(formData.categoryId);

    if (!formData.title.trim()) {
      setError('Product title is required.');
      return;
    }
    if (!formData.categoryId || Number.isNaN(parsedCategoryId) || parsedCategoryId <= 0) {
      setError('Please select a category.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Please enter a valid price.');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('Stock must be a whole number of 0 or greater.');
      return;
    }

    const payload = new FormData();
    payload.append('title', formData.title.trim());
    payload.append('price', String(parsedPrice));
    payload.append('stock', String(parsedStock));
    payload.append('categoryId', String(parsedCategoryId));
    payload.append('description', formData?.description.trim());

    if (imageFile) {
      payload.append('imageUrl', imageFile);
    }

    setIsLoading(true);
    try {
      await dispatch(createProduct(payload)).unwrap();

      dispatch(resetProductStatus());

      await Swal.fire({
        title: 'Success',
        text: 'Product created successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      navigate('/admin/products');
    } catch (err) {
      const message =
        typeof err === 'string'
          ? err
          : 'Unable to create product.';
      setError(message);

      await Swal.fire({
        title: 'Failed',
        text: message,
        icon: 'error',
        timer: 1500,
        showConfirmButton: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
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
              New Product
            </h1>
            <p className="text-sm text-stone-600">
              Add a clothing item with pricing, inventory stock, category assignment, and imagery.
            </p>
          </div>
        </div>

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
                  placeholder="e.g. Belted Wool Trench Coat"
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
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
                    value={formData?.categoryId}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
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
                    placeholder="0.00"
                    className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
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
                    placeholder="0"
                    className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="imageUrl"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Product Image
                </label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-stone-700 transition-colors file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#16382b] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1e4b3a] focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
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
                  placeholder="Fabric details, fit notes, and care instructions..."
                  className="w-full resize-y rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>
            </div>

            {/* Live Image Preview */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Preview
              </span>
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-canvas">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={formData.title || 'Product preview'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="px-4 text-center text-xs text-stone-400">
                    Enter an image URL to preview
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                {formData.title.trim() || 'Untitled product'}
                {formData.price ? ` · $${Number(formData.price || 0).toFixed(2)}` : ''}
              </p>
            </div>
          </div>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 my-3"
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
              {isLoading ? 'Creating...' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductCreate;