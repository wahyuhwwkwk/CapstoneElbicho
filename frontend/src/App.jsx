import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Categories from './components/Categories';
import MenuCard from './components/MenuCard';
import Cart from './components/Cart';
import AdminPanel from './components/AdminPanel';
import LoginAdmin from './components/LoginAdmin';
import { getMenuItems, getCategories } from './services/api';
import { X, LayoutDashboard, LogIn, Store, Menu, LogOut } from 'lucide-react'; 
import './App.css';

function App() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  // State khusus untuk toggle sidebar di Admin Panel
  const [isAdminSidebarOpen, setIsAdminSidebarOpen] = useState(true);

  useEffect(() => {
    loadData();
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const loadData = async () => {
    try {
      const [items, cats] = await Promise.all([getMenuItems(), getCategories()]);
      setMenuItems(items);
      setCategories(cats);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchCategory = activeCategory === 'all' || item.category_id === parseInt(activeCategory);
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, change) => {
    setCart(cart.map(item =>
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + change) } : item
    ).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const getTotalItems = () => cart.reduce((total, item) => total + item.quantity, 0);

  const processCheckout = (checkoutData) => {
    setCart([]);
    setShowCart(false);
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setIsSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
    setIsAdmin(false);
    setIsSidebarOpen(false);
  };

  // TAMPILAN ADMIN PANEL DENGAN SIDEBAR YANG BISA DI-HIDE
  if (isAdmin && isLoggedIn) {
    return (
      <div className="flex min-h-screen bg-gray-100 relative">
        {!isAdminSidebarOpen && (
          <button 
            onClick={() => setIsAdminSidebarOpen(true)}
            className="fixed top-4 left-4 z-[60] p-2 bg-orange-600 text-white rounded-md shadow-lg hover:bg-orange-700 transition-colors"
          >
            <Menu size={24} />
          </button>
        )}

        <aside className={`fixed inset-y-0 left-0 bg-orange-600 text-white flex flex-col shadow-xl z-50 transition-transform duration-300 ease-in-out ${isAdminSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'}`}>
          <div className="p-6 border-b border-orange-500 flex justify-between items-center">
            <h1 className="text-xl font-bold">Admin Panel</h1>
            <button onClick={() => setIsAdminSidebarOpen(false)} className="hover:bg-orange-700 p-1 rounded transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <nav className="flex-grow p-4">
            <div className="bg-orange-700 px-4 py-3 rounded-lg flex items-center gap-3 cursor-pointer">
              <LayoutDashboard size={20} />
              <span className="font-medium">Dashboard</span>
            </div>
          </nav>

          <div className="p-4 border-t border-orange-500 space-y-2">
            <button onClick={() => setIsAdmin(false)} className="w-full flex items-center justify-center gap-2 bg-white text-orange-600 py-2 rounded-lg text-sm font-bold hover:bg-orange-50 transition-colors">
              <Store size={18} /> Kembali ke Toko
            </button>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-red-500 py-2 rounded-lg text-sm font-bold hover:bg-red-600 transition-colors">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </aside>

        <main className={`flex-grow p-8 transition-all duration-300 ${isAdminSidebarOpen ? 'ml-64' : 'ml-0'}`}>
          <AdminPanel />
        </main>
      </div>
    );
  }

  if (isAdmin && !isLoggedIn) {
    return <LoginAdmin onLoginSuccess={handleLoginSuccess} onBack={() => setIsAdmin(false)} />;
  }

  // TAMPILAN CUSTOMER
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 relative overflow-x-hidden">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[70] transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`fixed top-0 left-0 h-full w-72 bg-white z-[80] shadow-2xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 bg-orange-500 text-white flex justify-between items-center">
          <h2 className="font-bold text-lg">Menu Navigasi</h2>
          <button onClick={() => setIsSidebarOpen(false)}><X size={24} /></button>
        </div>
        
        <div className="p-4 space-y-2">
          <button className="w-full flex items-center gap-3 p-3 bg-orange-50 text-orange-600 rounded-xl font-semibold">
            <Store size={20} /> Belanja Menu
          </button>
          <hr className="my-4 border-gray-100" />
          <button 
            onClick={() => { setIsAdmin(true); setIsSidebarOpen(false); }}
            className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors font-medium"
          >
            <LogIn size={20} /> {isLoggedIn ? "Buka Admin Panel" : "Login Admin"}
          </button>
          {isLoggedIn && (
             <button 
             onClick={handleLogout}
             className="w-full flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
           >
             <X size={20} /> Logout
           </button>
          )}
        </div>
      </aside>

      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={getTotalItems()}
        onCartClick={() => setShowCart(true)}
        onMenuClick={() => setIsSidebarOpen(true)}
      />

      <Categories
        categories={categories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map(item => (
            <MenuCard key={item.id} item={item} onAddToCart={addToCart} />
          ))}
        </div>
      </div>

      {/* PERBAIKAN KERANJANG AGAR MELAYANG (OVERLAY) */}
      {showCart && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Latar belakang gelap transparan untuk menutup menu di bawahnya */}
          <div 
            className="absolute inset-0 bg-black/40 transition-opacity" 
            onClick={() => setShowCart(false)} 
          />
          {/* Kontainer Keranjang di sisi kanan */}
          <div className="relative w-full max-w-md h-full shadow-2xl bg-white transform transition-transform duration-300">
            <Cart
              cart={cart}
              onUpdateQuantity={updateQuantity}
              onRemove={removeFromCart}
              onCheckout={processCheckout}
              onClose={() => setShowCart(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;