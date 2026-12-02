import { useEffect, useState } from 'react'
import { axiosConfig } from '../components/AxiosConfig';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../components/feature/auth/authSlice';

interface Product {
  id: number,
  title: string,
  price: number,
  stock: number,
  imageUrl: string,
  description: string,
  categoryDto: {
    id: number,
    name: string,
    type: string
  },
}
const MainCatalog = () => {

  const [products, setProducts] = useState<Product[] | undefined>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const user = useSelector(selectCurrentUser);

  console.log(user);
  const fetchProduct = async () => {
    try {
      const response = await axiosConfig.get<Product[]>("/products/all");

      setProducts(response?.data);

    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProduct();
  }, []);

  console.log(products);

return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">

      <div className="max-w-7xl mx-auto mb-10">
        <h1 className="text-3xl font-bold text-gray-900">
          Main Catalog
        </h1>
        <p className="text-gray-500 mt-2">
          Discover our latest products and collections.
        </p>
      </div>

      <div className="max-w-7xl mx-auto">

        {loading ? (
          <div className="text-center py-20 text-gray-500">
            Loading products...
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-xl font-semibold text-gray-700">
              No products found
            </h2>
            <p className="text-gray-500 mt-2">
              Please check back later.
            </p>
          </div>
        ) : (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {products?.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition duration-300"
              >

                <div className="h-56 bg-gray-100 overflow-hidden">
                  <img
                    src={`http://localhost:8080${product.imageUrl}`}
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="p-5">

                  <span className="inline-block text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    {product.categoryDto.name}
                  </span>

                  <h2 className="text-lg font-semibold text-gray-900 mt-3 truncate">
                    {product.title}
                  </h2>

                  <p className="text-sm text-gray-500 mt-2 line-clamp-2 min-h-10">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between mt-5">

                    <span className="text-xl font-bold text-gray-900">
                      ${product.price.toFixed(2)}
                    </span>

                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                      product.stock > 0
                        ? "bg-green-50 text-green-600"
                        : "bg-red-50 text-red-600"
                    }`}>
                      {product.stock > 0
                        ? `${product.stock} In Stock`
                        : "Out of Stock"}
                    </span>

                  </div>

                  <button
                    disabled={product.stock <= 0}
                    className="w-full mt-5 bg-gray-900 text-white py-2.5 rounded-lg font-medium hover:bg-blue-600 transition duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    View Product
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default MainCatalog