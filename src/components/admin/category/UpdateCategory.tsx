import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { GoArrowLeft } from 'react-icons/go';
import type { UpdateCategoryInput } from '../../interfaceContext/Category';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import { fetchCategoryById, resetCategoryStatus, selectCategoryDetail, updateCategory } from '../../feature/categories/categorySlice';
import Swal from 'sweetalert2';

const UpdateCategory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const categoryDetail = useSelector(selectCategoryDetail);

  const [formData, setFormData] = useState<UpdateCategoryInput>({
    name: '',
    type: '',
    description: '',
  });

  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // fetch category first and pre-fill information
  useEffect(() => {
    if (id) dispatch(fetchCategoryById(Number(id)));
  }, [dispatch, id]);

  useEffect(() => {
    if (categoryDetail) {
      setFormData({
        name: categoryDetail?.name,
        type: categoryDetail?.type,
        description: categoryDetail?.description,
      });
    }
  }, [categoryDetail]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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

    if (!id) {
      setError('Missing category ID.');
      return;
    }

    if (!formData.name?.trim()) {
      setError('Category name is required.');
      return;
    }

    if (!formData.type?.trim()) {
      setError('Category type is required.');
      return;
    }

    setIsLoading(true);
    try {

      const payload = {
        name: formData?.name,
        type: formData?.type,
        description: formData?.description
      };

      await dispatch(updateCategory({ id, payload })).unwrap();

      dispatch(resetCategoryStatus());

      await Swal.fire({
        title: "Success",
        text: "Category updated successful.",
        icon: "success",
        timer: 1500,
      })

      navigate('/admin/categories');
    } catch (error) {
      setError('Failed to update category. Please try again.');
      await Swal.fire({
        title: "Failed",
        text: "Unable to update category! " + error,
        icon: "error",
        timer: 1500,
      })
    } finally {
      setIsLoading(false);
    }
  };

  if (!categoryDetail) {
    return (
      <div className="min-h-screen bg-[#f7f7f4]">
        <div className="mx-auto max-w-3xl space-y-4 rounded-xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl text-stone-900">Category not found</h1>
          <p className="text-sm text-stone-600">
            We couldn&apos;t find a category with ID #{id}.
          </p>
          <Link
            to="/admin/categories"
            className="inline-flex items-center justify-center rounded-lg bg-[#16382b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a]"
          >
            Back to categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to categories</span>
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
                Update Category
              </h1>
              <p className="text-sm text-stone-600">
                Edit details for category <span className="font-semibold text-stone-800">#{categoryDetail.id}</span>.
              </p>
            </div>

            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${categoryDetail.active
                  ? 'bg-[#e3ece5] text-[#1d4c37]'
                  : 'bg-stone-200 text-stone-600'
                }`}
            >
              {categoryDetail.active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Category Name <span className="text-red-600">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name ?? ''}
                onChange={handleChange}
                placeholder="e.g. Outerwear"
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="type"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Type <span className="text-red-600">*</span>
              </label>
              <input
                id="type"
                name="type"
                type="text"
                required
                value={formData.type}
                onChange={handleChange}
                placeholder="e.g. Outerwear"
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Description <span className="font-normal text-stone-400">(optional)</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description ?? ''}
                onChange={handleChange}
                placeholder="Brief summary of items in this category..."
                className="w-full resize-y rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/categories"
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
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateCategory;