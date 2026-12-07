import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router";
import type { LayoutContext } from "../components/interfaceContext/LayoutContext";
import type { Product } from "../components/interfaceContext/Product";
import ProductCard from "../components/products/ProductCard";
import ProductNotFound from "../components/products/ProductNotFound";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllProducts, selectAllProducts, selectProductStatus } from "../components/feature/products/productSlice";
import type { AppDispatch } from "../app/store";
import Swal from "sweetalert2";
import { addGuestCartItem, addItemToCart, clearItemFromCart, removeItemFromCart, resetCartStatus, selectGuestCarts, selectMyCarts, updateItemOnCart } from "../components/feature/carts/cartSlice";
import { getCurrentUser, selectAuthStatus, selectCurrentUser, selectUserToken } from "../components/feature/auth/authSlice";

const Product = () => {

  const [selectedCategory, setSelectedCategory] = useState<string>('All pieces');
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(window.innerWidth < 768);
  const { searchQuery, setSearchQuery } = useOutletContext<LayoutContext>();

  const products = useSelector(selectAllProducts);
  const productStatus = useSelector(selectProductStatus);
  const dispatch = useDispatch<AppDispatch>();
  // authenticate user
  const currentUser = useSelector(selectCurrentUser);
  const userToken = useSelector(selectUserToken);
  const isAuthenticated = Boolean(currentUser?.id && userToken);
  const userStatus = useSelector(selectAuthStatus);

  // get cart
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
    if (productStatus === "idle") dispatch(fetchAllProducts());
  }, [productStatus]);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.categoryDto?.name).filter(Boolean))
    );
    return ['All pieces', ...names];
  }, [products]);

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

  // const handleOnUpdateItemOnCart = async (productId: number, cartId: string,  quantity: number) => {
  //   try {
  //     await dispatch(updateItemOnCart({ productId, cartId, quantity })).unwrap();

  //     dispatch(resetCartStatus());

  //     Swal.fire({
  //       title: "Successfully",
  //       text: "Product quantity updated",
  //       icon: 'success',
  //       timer: 2000,
  //     })
  //   } catch (error) {
  //     Swal.fire({
  //       title: "Error",
  //       text: "Product unable to update quantity.",
  //       icon: 'error',
  //       timer: 2000,
  //     })
  //     console.log(error);
  //   }
  // }

  // const handleOnRemoveItemFromCart = async (productId: number, cartId: string) => {
  //   try {
  //     await dispatch(removeItemFromCart({ productId, cartId })).unwrap();

  //     dispatch(resetCartStatus());

  //     Swal.fire({
  //       title: "Successfully",
  //       text: "Product removed from cart",
  //       icon: 'success',
  //       timer: 2000,
  //     })
  //   } catch (error) {
  //     Swal.fire({
  //       title: "Error",
  //       text: "Product unable to remove.",
  //       icon: 'error',
  //       timer: 2000,
  //     })
  //     console.log(error);
  //   }
  // }

  // const handleOnClearItemFromCart = async (cartId: string) => {
  //   try {
  //     await dispatch(clearItemFromCart({ cartId })).unwrap();

  //     dispatch(resetCartStatus());

  //     Swal.fire({
  //       title: "Successfully",
  //       text: "Product removed from cart",
  //       icon: 'success',
  //       timer: 2000,
  //     })
  //   } catch (error) {
  //     Swal.fire({
  //       title: "Error",
  //       text: "Product unable to clear.",
  //       icon: 'error',
  //       timer: 2000,
  //     })
  //     console.log(error);
  //   }
  // }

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
  )
}

export default Product