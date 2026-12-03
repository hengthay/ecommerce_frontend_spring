import { useEffect, useMemo, useState } from "react";
import { axiosConfig } from "../components/AxiosConfig";
import { useOutletContext } from "react-router";
import type { LayoutContext } from "../components/interfaceContext/LayoutContext";
import type { Product } from "../components/interfaceContext/Product";
import ProductCard from "../components/products/ProductCard";
import ProductNotFound from "../components/products/ProductNotFound";

const Product = () => {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All pieces');
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(window.innerWidth < 768);
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutContext>();

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);


  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axiosConfig.get<Product[]>('/products/all');
        setProducts(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, []);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.categoryDto?.name).filter(Boolean))
    );
    return ['All pieces', ...names];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if(!query) return products;

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All pieces' ||
        product.categoryDto?.name === selectedCategory;

      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.categoryDto?.name.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <section id="full-catalog" className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 pt-6 pb-16 space-y-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-heading">
            Main catalog
          </h2>
          <p className="text-[12.5px] text-body mt-0.5">
            Showing {filteredProducts.length} of {products.length} active garments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${active
                    ? 'bg-primary text-white'
                    : 'bg-surface text-body border border-border hover:text-heading'
                  }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-body text-[13px]">
          Loading products...
        </div>
      ) : filteredProducts.length === 0 ? (
        <ProductNotFound 
          setSelectedCategory={setSelectedCategory} 
          onSearchChange={setSearchQuery}
          />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              isSmallScreen={isSmallScreen}
              />
          ))}
        </div>
      )}
    </section>
  )
}

export default Product