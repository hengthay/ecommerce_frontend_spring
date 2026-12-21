import { Link } from 'react-router';
import type { Category } from '../../interfaceContext/Category';
import { GoHistory, GoPencil, GoTrash } from 'react-icons/go';

interface CategoryPropsState {
  category: Category,
  handleOnDelete: (id: number) => void,
  handleOnRestore: (id: number) => void
}

const CategoryCard = ({ category, handleOnDelete, handleOnRestore }: CategoryPropsState) => {
  return (
    <tr
      key={category.id}
      className="transition-colors hover:bg-stone-50/70"
    >
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-500">
        #{category.id}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        {category.name}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium uppercase tracking-wide text-stone-600">
        {category.type}
      </td>
      <td className="px-6 py-4 text-sm text-stone-600">
        {category?.description ? category?.description : "No description available"}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${category.active
            ? 'bg-green-300 text-[#1c2923]'
            : 'bg-stone-200 text-stone-600'
            }`}
        >
          {category.active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/categories/edit/${category.id}`}
            title="Edit"
            aria-label={`Edit ${category.name}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>

          {category.active ? (
            <button
              type="button"
              onClick={() => handleOnDelete(category.id)}
              title="Delete"
              aria-label={`Delete ${category.name}`}
              className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <GoTrash size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleOnRestore(category.id)}
              title="Restore"
              aria-label={`Restore ${category.name}`}
              className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-[#e3ece5] hover:text-[#16382b]"
            >
              <GoHistory size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default CategoryCard