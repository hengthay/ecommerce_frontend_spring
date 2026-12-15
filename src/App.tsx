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

const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<MainCatalog />}/>
        <Route path="/products" element={<Product />}/>
      
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />}/>
          <Route path="/order-history" element={<OrderHistory />}/>
          <Route path="/profiles" element={<UserProfile />}/>
          <Route path="/profiles/create" element={<CreateProfile />}/>
        </Route>
        
      </Route>

      <Route path="/login" element={<Login />}/>
      <Route path="/register" element={<Register />}/>
    </Routes>
  )
}

export default App