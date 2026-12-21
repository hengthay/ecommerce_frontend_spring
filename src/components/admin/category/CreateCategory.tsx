import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../../app/store';
import { createCategory, resetCategoryStatus } from '../../feature/categories/categorySlice';

export interface CreateCategoryInput {
  name: string;
  description?: string;
  type: string;
}

const CreateCategory: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CreateCategoryInput>({
    name: '',
    type: '',
    description: '',
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setisLoading] = useState<boolean>(false);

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

    if (!formData.name.trim()) {
      setError('Category name is required.');
      return;
    }

    if (!formData.type.trim()) {
      setError('Category type is required.');
      return;
    }

    setisLoading(true);
    try {
      
      console.log('Create category payload:', formData);

      await dispatch(createCategory(formData)).unwrap();
      
      dispatch(resetCategoryStatus());
      
      await Swal.fire({
        title: "Success",
        text: "Category created successful.",
        icon: "success",
        timer: 1500,
      })
      
      navigate('/admin/categories');
    } catch {
      setError('Failed to create category. Please try again.');
      await Swal.fire({
        title: "Failed",
        text: "Unable to create category!",
        icon: "error",
        timer: 1500,
      })
    } finally {
      setisLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to categories</span>
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Create Category
            </h1>
            <p className="text-sm text-stone-600">
              Add a new clothing category, define its type, and provide an optional description.
            </p>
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
                value={formData.name}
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
                {isLoading ? 'Creating...' : 'Create category'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCategory;