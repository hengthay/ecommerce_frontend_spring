import { useState } from 'react'
import SideBar from '../SideBar';
import NavBar from '../NavBar';
import { Outlet } from 'react-router';
import Footer from '../Footer';
import type { LayoutContext } from '../interfaceContext/LayoutContext';

const MainLayout = () => {

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleOpenCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  return (
    <div className="flex min-h-screen h-auto w-full">

      <div className={`w-full transition-all ease-in-out duration-300`}>
        <NavBar 
          handleOpenCart={handleOpenCart}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          />

        <main className="flex-1 min-h-screen overflow-y-auto pt-20 px-2">
          <Outlet 
            context={{ 
              isCartOpen, 
              searchQuery,
              setSearchQuery
            } satisfies LayoutContext}
          />
        </main>

        <Footer />
      </div>

      <SideBar isCartOpen={isCartOpen} handleOpenCart={handleOpenCart}/>
    </div>
  )
}

export default MainLayout