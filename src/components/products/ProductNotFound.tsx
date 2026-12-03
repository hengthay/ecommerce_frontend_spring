import { LuSearch } from 'react-icons/lu';

interface ProductNotFoundProps {
  setSelectedCategory: (category: string) => void,
  onSearchChange: (value: string) => void
} 

const ProductNotFound = ({ setSelectedCategory, onSearchChange } : ProductNotFoundProps) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 sm:py-20 px-6 bg-gray-50 rounded-2xl border border-gray-300">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-background border border-border-soft mb-5">
        <LuSearch className="w-7 h-7 text-body/60" />
      </div>

      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-heading">
        No products found
      </h3>

      <p className="text-sm text-body mt-2 max-w-sm leading-relaxed">
        We couldn't find any products matching your search. Try another keyword
        or explore a different category.
      </p>

      <button
        onClick={() => {
          setSelectedCategory('All pieces');
          onSearchChange?.('');
        }}
        className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-heading rounded-full hover:opacity-90 transition-opacity"
      >
        Clear filters
      </button>
    </div>
  )
}

export default ProductNotFound