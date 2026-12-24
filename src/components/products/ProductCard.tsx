import { LuPlus } from 'react-icons/lu';
import type { Product } from '../interfaceContext/Product';

interface ProductProps {
  product: Product,
  isSmallScreen: boolean,
  addItemToCart: (productId: number, quantity: number) => void
}

const ProductCard = ({ product, isSmallScreen, addItemToCart }: ProductProps) => {
  return (
    <>
      <article
        key={product.id}
        className="bg-surface rounded-xl border border-border-soft overflow-hidden flex flex-col justify-between hover:border-border transition-colors"
      >
        <div>
          <div className="relative sm:h-60 h-40 bg-canvas overflow-hidden">
            <img
              src={`http://localhost:8080${product.imageUrl}`}
              alt={product.title}
              className="w-full h-full object-contain hover:scale-103 transition-transform duration-300"
            />
            {product.stock > 0 && product.stock <= 5 && (
              <span className="absolute top-2.5 left-2.5 rounded-md bg-surface/95 border border-border-soft px-2 py-0.5 text-[10px] font-medium text-heading">
                Only {product.stock} left
              </span>
            )}
          </div>

          <div className="p-3.5">
            <p className="text-[8px] sm:text-sm font-semibold uppercase tracking-wider text-muted">
              {product.categoryDto?.name ?? 'Garment'}
            </p>
            <h3 className="text-[13px] sm:text-[14.5px] md:text-base lg:text-md font-semibold text-heading mt-0.5 truncate">
              {product.title}
            </h3>
            <p className="text-[11px] text-body mt-1">
              {product.stock > 0
                ? `${product.stock} in stock`
                : 'Out of stock'}
            </p>
          </div>
        </div>

        <div className="px-3.5 pb-3.5 pt-1 flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-heading">
            ${product.price.toFixed(2)}
          </span>
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addItemToCart(product.id, 1)}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-900 hover:bg-emerald-950 disabled:bg-border disabled:cursor-not-allowed px-2.5 py-2 text-[11px] font-semibold text-white transition-colors cursor-pointer"
          >
            <LuPlus className="w-3 h-3" />
            {product.stock <= 0
              ? 'Sold out'
              : !isSmallScreen && 'Add'}
          </button>
        </div>
      </article>
    </>
  )
}

export default ProductCard