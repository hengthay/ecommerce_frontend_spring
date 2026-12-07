import { useEffect, useMemo, useState } from 'react';
import { LuArrowRight, LuLeaf, LuPlus, LuRefreshCw, LuShieldCheck, LuTruck } from 'react-icons/lu';
import heroImage from '../assets/hero-image.jpg';
import { useOutletContext } from 'react-router';
import type { LayoutContext } from '../components/interfaceContext/LayoutContext';
import type { Benefit } from '../components/interfaceContext/Benefit';
import ProductCard from '../components/products/ProductCard';
import ProductNotFound from '../components/products/ProductNotFound';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllProducts, selectAllProducts, selectProductStatus } from '../components/feature/products/productSlice';
import type { AppDispatch } from '../app/store';
import { addGuestCartItem, addItemToCart, resetCartStatus, selectGuestCarts, selectMyCarts } from '../components/feature/carts/cartSlice';
import Swal from 'sweetalert2';
import { getCurrentUser, selectAuthStatus, selectCurrentUser, selectUserToken } from '../components/feature/auth/authSlice';


const benefits: Benefit[] = [
  {
    id: 1,
    icon: LuTruck,
    title: "Fast Courier Delivery",
    description: "Free tracked shipping on orders over $150."
  },
  {
    id: 2,
    icon: LuShieldCheck,
    title: "Secure Checkout",
    description: "Encrypted payments with live order tracking."
  },
  {
    id: 3,
    icon: LuRefreshCw,
    title: "30-Day Easy Returns",
    description: "Complimentary size exchanges and pickups."
  },
  {
    id: 4,
    icon: LuLeaf,
    title: "Natural Fibers",
    description: "Small-batch organic linen, cotton, and merino."
  }
];

const MainCatalog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All pieces');
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(window.innerWidth < 768);
  const [loading, setLoading] = useState<boolean>(false);
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutContext>();

  const products = useSelector(selectAllProducts);
  const productStatus = useSelector(selectProductStatus);
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector(selectCurrentUser);
  const userToken = useSelector(selectUserToken);
  const isAuthenticated = Boolean(currentUser?.id && userToken);
  const userStatus = useSelector(selectAuthStatus);
  // get cart item
  const carts = useSelector(selectMyCarts);
  const guestCarts = useSelector(selectGuestCarts);

  const fetchCurrentUser = async () => {
    try {
      await dispatch(getCurrentUser());
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    if(userStatus === "idle") fetchCurrentUser();
  }, [userStatus])

  console.log(currentUser);
  console.log(isAuthenticated);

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
    try {
      setLoading(true)
      if (productStatus === "idle") dispatch(fetchAllProducts());
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false);
    }
  }, [productStatus]);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.categoryDto?.name).filter(Boolean))
    );
    return ['All pieces', ...names];
  }, [products]);

  const newArrivals = useMemo(() => products.slice(0, 3), [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return products;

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

  const handleOnAddItemToCart = async (productId: number, quantity: number) => {
    try {

      if (isAuthenticated) {
        await dispatch(addItemToCart({ productId, quantity })).unwrap();

        dispatch(resetCartStatus());
      } else {
        const product = products.find((p) => p.id === productId);

        if (!product) {
          Swal.fire({
            title: "Failed",
            text: "Product failed to add to cart",
            icon: 'error',
            timer: 1500,
          })
        }

        dispatch(addGuestCartItem({
          id: `guest-${product?.id}-${Date.now()}`,
          cartId: "guest-cart",
          product: {
            id: Number(product?.id),
            title: String(product?.title),
            price: Number(product?.price),
            imageUrl: String(product?.imageUrl),
          },
          quantity,
          totalPrice: Number(product?.price) * quantity,
        }))
      }

      Swal.fire({
        title: "Successfully",
        text: "Product added to cart",
        icon: 'success',
        timer: 2000,
      })
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: "Product unable to add to cart.",
        icon: 'error',
        timer: 2000,
      })
      console.log(error);
    }
  }

  console.log('Logged User Cart: ', carts);
  console.log("Guest Cart: ", guestCarts);

  return (
    <div className="bg-canvas text-heading">
      <div className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 pt-6 pb-16 space-y-14">

        <section className="relative rounded-2xl overflow-hidden border border-border-soft bg-[#262924] min-h-80 sm:min-h-96 flex items-center">
          <img
            src={heroImage}
            alt="Tactile layers in organic linen and merino"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="relative z-10 max-w-lg px-7 sm:px-12 py-10 text-white">
            <span className="inline-block text-[10px] font-semibold tracking-[0.16em] uppercase px-2.5 py-1 rounded bg-white/15 backdrop-blur-xs mb-4">
              Autumn Capsule 2026
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-[1.15] tracking-tight">
              Tactile layers in organic linen &amp; merino.
            </h1>
            <p className="text-[13px] text-white/85 mt-3 leading-relaxed max-w-md">
              Small-batch everyday garments cut for easy movement, breathable layering,
              and years of wear.
            </p>
            <a
              href="#full-catalog"
              className="inline-flex items-center gap-2 mt-6 rounded-md bg-primary hover:bg-primary-hover px-4 py-2 text-[12.5px] font-semibold text-white transition-colors"
            >
              <span>Explore collection</span>
              <LuArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Benefits */}
        <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">

          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.id}
                className="bg-gray-100 flex items-start gap-3 rounded-xl border border-border bg-card p-3 sm:p-4 transition-all duration-300 hover:shadow-sm"
              >
                <div className="shrink-0 flex items-center justify-center w-9 h-9 rounded-full bg-secondary text-primary">
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-semibold text-heading mb-1">
                    {benefit.title}
                  </h3>

                  <p className="text-[10px] sm:text-xs text-muted leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}

        </section>

        {/* new arrivals */}
        <section id="new-arrivals" className="sm:flex flex-col hidden">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-heading">
                New arrivals
              </h2>
              <p className="text-[12.5px] text-body mt-0.5">
                Freshly stocked outerwear and natural-fiber essentials.
              </p>
            </div>
            <a
              href="#full-catalog"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-body hover:text-heading transition-colors"
            >
              <span>View all {products.length} pieces</span>
              <LuArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-xl bg-surface border border-border-soft animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {newArrivals.map((product) => (
                <article
                  key={product.id}
                  className="bg-surface rounded-xl border border-border-soft overflow-hidden flex flex-col justify-between hover:border-border transition-colors"
                >
                  <div>
                    <div className="relative h-72 bg-canvas overflow-hidden">
                      <img
                        src={`http://localhost:8080${product.imageUrl}`}
                        alt={product.title}
                        className="w-full h-full object-cover hover:scale-103 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 rounded-md bg-surface/95 border border-border-soft px-2.5 py-1 text-[10.5px] font-medium text-heading">
                        {product.stock > 0 && product.stock <= 5
                          ? `Only ${product.stock} left`
                          : 'New arrival'}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        {product.categoryDto?.name ?? 'Garment'}
                      </p>
                      <h3 className="text-[16px] font-semibold text-heading mt-1 truncate">
                        {product.title}
                      </h3>
                      <p className="text-[12px] text-body mt-1 line-clamp-2 min-h-9">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-3">
                    <span className="text-[14px] font-semibold text-heading">
                      ${product.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => alert("Product Added to Cart")}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-900 hover:bg-emerald-950 disabled:bg-border disabled:cursor-not-allowed px-3 py-2 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
                    >
                      <LuPlus className="w-3.5 h-3.5" />
                      <span>{product.stock > 0 ? 'Add to bag' : 'Sold out'}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* main catalog */}
        <section id="full-catalog">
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

          {productStatus === "loading" ? (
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
                  addItemToCart={handleOnAddItemToCart}
                />
              ))}
            </div>
          )}
        </section>
      </div>


    </div>
  );
};

export default MainCatalog;