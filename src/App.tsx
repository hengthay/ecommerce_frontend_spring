import { Route, Routes } from 'react-router';
import MainCatalog from './page/MainCatalog';
import Product from './page/Product';
import Login from './page/Login';
import Register from './page/Register';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import Checkout from './page/Checkout';
import OrderHistory from './page/OrderHistory';
import UserProfile from './page/UserProfile';
import CreateProfile from './components/profiles/CreateProfile';
import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './page/AdminDashboard';
import CheckoutSuccess from './page/CheckoutSuccess';
import CheckoutCancel from './page/CheckoutCancel';
import useSyncGuestCart from './components/hooks/useSyncGuestCart';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from './app/store';
import { getCurrentUser, selectCurrentUser, selectUserToken } from './components/feature/auth/authSlice';
import { useEffect } from 'react';
import Category from './admin/Category';
import CreateCategory from './components/admin/category/CreateCategory';
import UpdateCategory from './components/admin/category/UpdateCategory';
import ProductPage from './admin/ProductPage';
import ProductCreate from './components/admin/product/ProductCreate';
import ProductUpdate from './components/admin/product/ProductUpdate';
import OrderPage from './admin/OrderPage';
import OrderUpdate from './components/admin/order/OrderUpdate';
import CartPage from './admin/CartPage';
import CartDetail from './components/admin/cart/CartDetail';
import UserPage from './admin/UserPage';
import UpdateUserRole from './components/admin/user/UpdateUserRole';
import AddressPage from './admin/AddressPage';
import UpdateAddress from './components/admin/address/UpdateAddress';
import ProfilePage from './admin/ProfilePage';
import UpdateProfile from './components/admin/profile/UpdateProfile';

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector(selectUserToken);
  const currentUser = useSelector(selectCurrentUser);

  useEffect(() => {
    if (token && !currentUser) {
      dispatch(getCurrentUser());
    }
  }, [token, currentUser, dispatch]);

  useSyncGuestCart();

  return (
    <Routes>
      {/* Regular user */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<MainCatalog />}/>
        <Route path="/products" element={<Product />}/>

        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />}/>
          <Route path="/order-history" element={<OrderHistory />}/>
          <Route path="/profiles" element={<UserProfile />}/>
          <Route path="/profiles/create" element={<CreateProfile />}/>
          <Route path="/checkout-success" element={<CheckoutSuccess />} />
          <Route path="/checkout-cancel" element={<CheckoutCancel />} />
        </Route>
      </Route>

      {/* Admin portal */}
      <Route element={<AdminLayout />}>
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />}/>
          
          <Route path="/admin/categories" element={<Category />}/>
          <Route path="/admin/categories/create" element={<CreateCategory />}/>
          <Route path="/admin/categories/edit/:id" element={<UpdateCategory />}/>

          <Route path="/admin/products" element={<ProductPage />}/>
          <Route path="/admin/products/create" element={<ProductCreate />}/>
          <Route path="/admin/products/edit/:id" element={<ProductUpdate />}/>

          <Route path="/admin/orders" element={<OrderPage />}/>
          <Route path="/admin/orders/edit/:id" element={<OrderUpdate />}/>

          <Route path="/admin/carts" element={<CartPage />}/>
          <Route path="/admin/carts/:id" element={<CartDetail />}/>

          <Route path="/admin/users" element={<UserPage />}/>
          <Route path="/admin/users/:id/edit-role" element={<UpdateUserRole />}/>

          <Route path="/admin/addresses" element={<AddressPage />}/>
          <Route path="/admin/addresses/:id/edit" element={<UpdateAddress />}/>

          <Route path="/admin/profiles" element={<ProfilePage />}/>
          <Route path="/admin/profiles/:id/edit" element={<UpdateProfile />}/>
        </Route>
      </Route>
      <Route path="/login" element={<Login />}/>
      <Route path="/register" element={<Register />}/>
    </Routes>
  )
}

export default App