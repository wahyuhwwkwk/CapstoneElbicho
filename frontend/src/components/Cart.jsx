import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';
import axios from 'axios';

const Cart = ({ cart, onUpdateQuantity, onRemove, onCheckout, onClose }) => {
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 🔥 STATE CATATAN PER ITEM
  const [notes, setNotes] = useState({});

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  // 🔥 UPDATE CATATAN ITEM
  const updateNote = (itemId, key, value) => {
    setNotes(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [key]: value
      }
    }));
  };

  const handleCheckout = async () => {
    if (!tableNumber.trim()) {
      alert('Mohon masukkan nomor meja!');
      return;
    }
    if (!customerName.trim()) {
      alert('Mohon masukkan nama pelanggan!');
      return;
    }

    setIsLoading(true);

    const orderData = {
      table_number: tableNumber,
      customer_name: customerName,
      items: cart.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity,
        note: notes[item.id] || {}
      }))
    };

    console.log('📤 DATA DIKIRIM KE BACKEND');
    console.log(JSON.stringify(orderData, null, 2));

    try {
      await axios.post('http://localhost:5000/api/orders', orderData);

      alert(
        `✅ Pesanan berhasil!\nMeja: ${tableNumber}\nNama: ${customerName}\nTotal: Rp ${getTotalPrice().toLocaleString('id-ID')}`
      );

      onCheckout({ tableNumber, customerName });
    } catch (error) {
      console.error(error);
      alert('❌ Gagal membuat pesanan');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-20" onClick={onClose}>
      <div
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="sticky top-0 bg-gradient-to-r from-orange-500 to-red-500 text-white p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Keranjang</h2>
            <button onClick={onClose} className="text-2xl">&times;</button>
          </div>
        </div>

        <div className="p-6">
          {cart.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <ShoppingCart size={64} className="mx-auto mb-4 opacity-30" />
              <p>Keranjang masih kosong</p>
            </div>
          ) : (
            <>
              {cart.map(item => {
                const isDrink = item.category_name === 'Minuman';

                return (
                  <div key={item.id} className="bg-gray-50 rounded-lg p-4 mb-4 shadow-sm">
                    {/* ITEM INFO */}
                    <div className="flex justify-between mb-2">
                      <div>
                        <h3 className="font-bold">{item.name}</h3>
                        <p className="text-orange-500 font-semibold">
                          Rp {item.price.toLocaleString('id-ID')}
                        </p>
                      </div>
                      <button onClick={() => onRemove(item.id)} className="text-red-500">
                        <Trash2 />
                      </button>
                    </div>

                    {/* 🔥 OPSI TAMBAHAN */}
                    {!isDrink && (
                      <div className="mb-2">
                        <label className="text-sm font-semibold">Tingkat Pedas</label>
                        <select
                          className="w-full border rounded p-2 mt-1"
                          value={notes[item.id]?.pedas || ''}
                          onChange={(e) => updateNote(item.id, 'pedas', e.target.value)}
                        >
                          <option value="">Pilih</option>
                          <option value="Tidak Pedas">Tidak Pedas</option>
                          <option value="Sedang">Sedang</option>
                          <option value="Pedas">Pedas</option>
                        </select>
                      </div>
                    )}

                    {isDrink && (
                      <div className="mb-2">
                        <label className="text-sm font-semibold">Suhu Minuman</label>
                        <select
                          className="w-full border rounded p-2 mt-1"
                          value={notes[item.id]?.suhu || ''}
                          onChange={(e) => updateNote(item.id, 'suhu', e.target.value)}
                        >
                          <option value="">Pilih</option>
                          <option value="Panas">Panas</option>
                          <option value="Dingin">Dingin</option>
                        </select>
                      </div>
                    )}

                    {/* QTY */}
                    <div className="flex justify-between items-center mt-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="bg-gray-200 w-8 h-8 rounded"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-bold">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="bg-orange-500 text-white w-8 h-8 rounded"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <span className="font-bold">
                        Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* DATA PEMESAN */}
              <div className="bg-blue-50 p-4 rounded border mb-4">
                <label className="font-bold text-sm">Nomor Meja *</label>
                <input
                  className="w-full border p-2 rounded mb-2"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                />

                <label className="font-bold text-sm">Nama Pelanggan *</label>
                <input
                  className="w-full border p-2 rounded"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              {/* TOTAL */}
              <div className="border-t pt-4">
                <div className="flex justify-between font-bold text-lg mb-4">
                  <span>Total</span>
                  <span className="text-orange-500">
                    Rp {getTotalPrice().toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded font-bold"
                >
                  {isLoading ? 'Memproses...' : 'Pesan Sekarang'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
