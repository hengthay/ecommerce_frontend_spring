import { GoHistory, GoPencil, GoTrash } from 'react-icons/go';
import { Link } from 'react-router';
import type { Product } from '../../interfaceContext/Product';

interface ProductPaginationProps {
  item: Product;
  isLowStock: boolean;
  handleOnDelete: (id: number) => void;
  handleOnRestore: (id: number) => void;
}

type ProductStatusKind = 'inactive' | 'out_of_stock' | 'active';

const getStatusConfig = (item: Product): {
  kind: ProductStatusKind;
  label: string;
  className: string;
} => {
  const isActiveRecord = item.active ?? true;

  if (!isActiveRecord) {
    return {
      kind: 'inactive',
      label: 'Inactive',
      className: 'bg-stone-200 text-stone-600',
    };
  }

  if (item.stock <= 0) {
    return {
      kind: 'out_of_stock',
      label: 'Out of stock',
      className: 'bg-amber-100 text-amber-800',
    };
  }

  return {
    kind: 'active',
    label: 'Active',
    className: 'bg-green-300 text-[#1d4c37]',
  };
};

const ProductCard = ({
  item,
  isLowStock,
  handleOnDelete,
  handleOnRestore,
}: ProductPaginationProps) => {
  const status = getStatusConfig(item);
  const baseUrl = import.meta.env.VITE_BASE_URL ?? '';

  return (
    <tr className="transition-colors hover:bg-stone-50/70">
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-500">
        #{item.id}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3.5">
          {item.imageUrl ? (
            <img
              src={`${baseUrl}${item.imageUrl}`}
              alt={item.title}
              className="h-11 w-11 shrink-0 rounded-md border border-stone-200 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-stone-100 text-xs text-stone-400">
              N/A
            </div>
          )}
          <span className="text-sm font-semibold text-stone-900">
            {item.title}
          </span>
        </div>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-600">
        {item.categoryDto?.name ?? 'Uncategorized'}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        ${item.price.toFixed(2)}
      </td>
      <td
        className={`whitespace-nowrap px-6 py-4 text-sm font-medium ${
          isLowStock ? 'text-amber-700' : 'text-stone-700'
        }`}
      >
        {item.stock}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/products/edit/${item.id}`}
            title="Edit"
            aria-label={`Edit ${item.title}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>

          {status.kind === 'inactive' ? (
            <button
              type="button"
              onClick={() => handleOnRestore(item.id)}
              title="Restore"
              aria-label={`Restore ${item.title}`}
              className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-[#e3ece5] hover:text-[#16382b]"
            >
              <GoHistory size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleOnDelete(item.id)}
              title="Delete"
              aria-label={`Delete ${item.title}`}
              className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <GoTrash size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export default ProductCard;