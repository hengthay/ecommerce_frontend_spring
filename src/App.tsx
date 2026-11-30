import React from 'react'
import { Route, Routes } from 'react-router';
import MainCatalog from './page/MainCatalog';
import Product from './page/Product';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<MainCatalog />}/>
      <Route path="/products" element={<Product />}/>
    </Routes>
  )
}

export default App