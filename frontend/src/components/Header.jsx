import React from 'react';
import { ShoppingCart, Search, Menu } from 'lucide-react'; // Menambah import Menu

const Header = ({ searchQuery, setSearchQuery, cartCount, onCartClick, onMenuClick }) => {
  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 shadow-lg sticky top-0 z-30">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            {/* Tombol Garis 3 (Sidebar) */}
            <button 
              onClick={onMenuClick}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <Menu size={28} />
            </button>
            
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Warmindo Barokah Ketileng</h1>
            </div>
          </div>

          <button
            onClick={onCartClick}
            className="relative bg-white text-orange-500 p-3 rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
      </div>
    </div>
  );
};

export default Header;