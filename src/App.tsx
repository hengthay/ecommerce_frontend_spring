import { Route, Routes } from 'react-router';
import MainCatalog from './page/MainCatalog';
import Product from './page/Product';
import Login from './page/Login';
import Register from './page/Register';
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<MainCatalog />}/>
      <Route path="/products" element={<Product />}/>
      <Route path="/login" element={<Login />}/>
      <Route path="/register" element={<Register />}/>
      <Route element={<ProtectedRoute />}>
        <Route path="/check-token" element={<Product />}/>
      </Route>
    </Routes>
  )
}

export default App