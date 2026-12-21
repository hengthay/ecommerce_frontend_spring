import { useEffect } from 'react';
import { GoPlus } from 'react-icons/go';
import { Link } from 'react-router';
import CategoryCard from '../components/admin/category/CategoryCard';
import { useDispatch, useSelector } from 'react-redux';
import { deleteCategory, fetchCategory, resetCategoryStatus, restoreCategory, selectCategory, selectCategoryError, selectCategoryStatus } from '../components/feature/categories/categorySlice';
import type { AppDispatch } from '../app/store';
import Swal from 'sweetalert2';

const CategoryPage = () => {

  const dispatch = useDispatch<AppDispatch>();
  const categories = useSelector(selectCategory);
  const categoryStatus = useSelector(selectCategoryStatus);
  const categoryError = useSelector(selectCategoryError);

  useEffect(() => {
    if (categoryStatus === "idle") dispatch(fetchCategory());
  }, [dispatch, categoryStatus])

  const handleOnDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Category will permanently removed!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(deleteCategory(id)).unwrap();

      dispatch(resetCategoryStatus());

      await Swal.fire({
        title: "Success",
        text: "Category removed success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Category unable to remove " + error,
        icon: "error",
        timer: 1500,
      })
    }
  };

  const handleOnRestore = async (id: number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Category will restore back!',
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(restoreCategory(id)).unwrap();

      dispatch(resetCategoryStatus());

      await Swal.fire({
        title: "Success",
        text: "Category restore success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Category unable to restore " + error,
        icon: "error",
        timer: 1500,
      })
    }
  };

  const onRetry = () => {
    try {
      dispatch(fetchCategory());
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto w-full space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Categories
            </h1>
            <p className="text-sm text-stone-600">
              Manage clothing categories, category types, descriptions, and active visibility.
            </p>
          </div>

          <Link
            to="/admin/categories/create"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#16382b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a]"
          >
            <GoPlus size={16} />
            <span>New category</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-left">
              <thead>
                <tr className="border-b border-stone-200 bg-canvas">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    ID
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Name
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Type
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Description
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
                {categories.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-stone-500"
                    >
                      No categories found. Click &ldquo;New category&rdquo; to create one.
                    </td>
                  </tr>
                )}
                {
                  categories?.length > 0 && categoryStatus === "succeeded" && (
                    categories.map((category) => (
                      <CategoryCard
                        key={category.id}
                        category={category}
                        handleOnDelete={handleOnDelete}
                        handleOnRestore={handleOnRestore}
                      />
                    ))
                  )
                }
                {categoryStatus === "failed" && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center">
                      <div className="mx-auto max-w-md space-y-2">
                        <p className="text-sm font-semibold text-red-800">
                          {categoryError || "Category not found."}
                        </p>
                        {onRetry && (
                          <button
                            type="button"
                            onClick={onRetry}
                            className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50"
                          >
                            Reload list
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;