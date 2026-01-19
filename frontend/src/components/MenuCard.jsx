import React from 'react';
import { Plus } from 'lucide-react';

const MenuCard = ({ item, onAddToCart }) => {
  const imageUrl = item.image_url 
    ? `http://localhost:5000${item.image_url}` 
    : null;

  return (
    // Layout Horizontal: Menggunakan flex-row agar gambar di kiri dan teks di kanan
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 flex gap-4 items-center transition-all hover:shadow-md">
      
      {/* Bagian Gambar: Ukuran tetap agar kotak tidak berubah bentuk */}
      <div className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">
            🍽️
          </div>
        )}
      </div>

      {/* Bagian Konten Teks */}
      <div className="flex-grow flex flex-col justify-between min-h-[96px] sm:min-h-[128px]">
        <div>
          <h3 className="font-bold text-gray-800 text-base sm:text-lg leading-tight mb-0.5">
            {item.name}
          </h3>
          {/* Label Kategori */}
          <p className="text-orange-400 text-[10px] sm:text-xs font-semibold uppercase tracking-wide mb-1">
  
          </p>
          {/* Deskripsi: Muncul 1 baris di mobile, 2 baris di desktop */}
          <p className="text-gray-500 text-xs line-clamp-1 sm:line-clamp-2 leading-snug">
            {item.description}
          </p>
        </div>

        {/* Baris Harga dan Tombol */}
        <div className="flex justify-between items-center mt-2">
          <span className="text-orange-600 font-extrabold text-sm sm:text-xl">
            Rp {Number(item.price).toLocaleString('id-ID')}
          </span>
          
          <button
            onClick={() => onAddToCart(item)}
            // Warna kembali ke Orange (bg-orange-500) dengan gaya rounded-full yang modern
            className="bg-orange-500 text-white px-4 py-1.5 rounded-full hover:bg-orange-600 transition-colors flex items-center justify-center gap-1 text-xs sm:text-sm font-bold shadow-sm shadow-orange-200"
          >
            <Plus size={14} strokeWidth={3} />
            <span>Tambah</span>
          </button>
        </div>
      </div>
    </div>
  );
};  

export default MenuCard;