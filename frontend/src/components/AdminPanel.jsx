import React, { useState, useEffect, useMemo } from "react";
import { Plus, Edit, Trash2, X, ClipboardList, Eye, Printer, LayoutDashboard, FileSpreadsheet } from "lucide-react";
// Import library tambahan untuk Dashboard & Excel
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';

import {
  getMenuItems,
  getCategories,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getOrders,
  updateOrderStatus,
  getOrderItems,
} from "../services/api";

const AdminPanel = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("menu"); // Default tab awal

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [cashAmount, setCashAmount] = useState("");
  const [changeAmount, setChangeAmount] = useState(0);

  // --- STATE BARU UNTUK DASHBOARD ---
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    image: null,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [items, cats, ords] = await Promise.all([
      getMenuItems(),
      getCategories(),
      getOrders(),
    ]);
    setMenuItems(items);
    setCategories(cats);
    setOrders(ords);
  };

  /* ================= LOGIKA DASHBOARD & EXPORT (FITUR BARU) ================= */

  const dashboardData = useMemo(() => {
    // Filter pesanan berdasarkan rentang tanggal dan status DIBAYAR
    const filtered = orders.filter(o => {
      const orderDate = new Date(o.created_at).toISOString().split('T')[0];
      return orderDate >= startDate && orderDate <= endDate && o.status === 'DIBAYAR';
    });

    const totalRevenue = filtered.reduce((acc, curr) => acc + curr.total_price, 0);
    
    // Siapkan data grafik (Total penjualan per jam)
    const hourlyMap = Array.from({ length: 24 }, (_, i) => ({
      jam: `${i}:00`,
      total: 0
    }));

    filtered.forEach(o => {
      const hour = new Date(o.created_at).getHours();
      hourlyMap[hour].total += o.total_price;
    });

    return { filtered, totalRevenue, totalOrders: filtered.length, hourlyMap };
  }, [orders, startDate, endDate]);

  const exportToExcel = () => {
    const dataToExport = dashboardData.filtered.map(o => ({
      'Kode Pesanan': o.order_code,
      'Nama Pelanggan': o.customer_name,
      'No Meja': o.table_number,
      'Total Bayar': o.total_price,
      'Status': o.status,
      'Waktu Transaksi': new Date(o.created_at).toLocaleString('id-ID')
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Penjualan");
    XLSX.writeFile(workbook, `Laporan_${startDate}_sampai_${endDate}.xlsx`);
  };

  /* ================= MENU (UTUH) ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key]) fd.append(key, formData[key]);
    });

    if (editingItem) {
      await updateMenuItem(editingItem.id, fd);
      alert("Menu berhasil diupdate");
    } else {
      await createMenuItem(fd);
      alert("Menu berhasil ditambahkan");
    }

    resetForm();
    loadData();
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category_id: "",
      image: null,
    });
    setEditingItem(null);
    setShowForm(false);
  };

  /* ================= ORDER (UTUH) ================= */

  const handleStatusUpdate = async (id) => {
    await updateOrderStatus(id, "DIBAYAR");
    alert("Pesanan ditandai DIBAYAR");
    loadData();
  };

  const openOrderDetail = async (order) => {
    const items = await getOrderItems(order.id);
    setOrderItems(items);
    setSelectedOrder(order);
    setCashAmount("");
    setChangeAmount(0);
  };

  /* ================= FUNGSI UANG & STRUK (UTUH) ================= */

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };

  const calculateChange = () => {
    if (!selectedOrder || !cashAmount) return 0;
    const total = selectedOrder.total_price;
    const cash = parseFloat(cashAmount.replace(/\./g, '')) || 0;
    const change = cash - total;
    return change > 0 ? change : 0;
  };

  const printReceipt = () => {
    if (!selectedOrder) return;

    const total = selectedOrder.total_price;
    const cash = parseFloat(cashAmount.replace(/\./g, '')) || 0;
    const change = calculateChange();
    
    if (!cashAmount) {
      alert('Mohon masukkan nominal uang pembayaran!');
      return;
    }

    if (cash < total) {
      alert('Uang pembayaran kurang!');
      return;
    }

    const receiptContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Struk #${selectedOrder.order_code}</title>
        <style>
          body { 
            font-family: 'Courier New', monospace; 
            font-size: 12px; 
            margin: 0; 
            padding: 10px; 
            background: white;
          }
          .receipt { 
            width: 80mm; 
            margin: 0 auto; 
          }
          .header { 
            text-align: center; 
            margin-bottom: 10px; 
          }
          .restaurant-name { 
            font-weight: bold; 
            font-size: 16px; 
            margin-bottom: 5px;
          }
          .address { 
            font-size: 10px; 
            margin-bottom: 5px;
          }
          .info { 
            margin-bottom: 10px; 
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 10px; 
          }
          th { 
            border-bottom: 1px dashed #000; 
            padding: 4px 0; 
            text-align: left; 
            font-size: 10px;
          }
          td { 
            padding: 4px 0; 
            font-size: 10px;
          }
          .text-right { 
            text-align: right; 
          }
          .text-center { 
            text-align: center; 
          }
          .divider { 
            border-top: 1px dashed #000; 
            margin: 8px 0; 
          }
          .total-section { 
            margin-top: 10px; 
          }
          .payment-section { 
            margin: 8px 0; 
          }
          .thankyou { 
            text-align: center; 
            margin-top: 15px; 
            font-style: italic; 
            font-size: 10px;
          }
          .bold { 
            font-weight: bold; 
          }
          @media print {
            body { 
              margin: 0; 
              padding: 5px;
            }
            .no-print { 
              display: none; 
            }
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="header">
            <div class="restaurant-name">WARMINDO BAROKAH</div>
            <div class="address">Jl. Ketileng Raya, Sendangmulyo, Kec. Tembalang, Kota Semarang, Jawa Tengah 50272</div>
            <div class="address">Telp:(0123456778)</div>
            <div class="divider"></div>
          </div>
          
          <div class="info">
            <div><strong>Kode:</strong> ${selectedOrder.order_code}</div>
            <div><strong>Tanggal:</strong> ${new Date(selectedOrder.created_at).toLocaleString('id-ID')}</div>
            <div><strong>Customer:</strong> ${selectedOrder.customer_name || '-'}</div>
            <div><strong>Meja:</strong> ${selectedOrder.table_number}</div>
            <div><strong>Kasir:</strong> ${localStorage.getItem('username') || 'Admin'}</div>
            <div class="divider"></div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Menu</th>
                <th class="text-center">Qty</th>
                <th class="text-right">Harga</th>
                <th class="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${orderItems.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td class="text-center">${item.quantity}</td>
                  <td class="text-right">${formatRupiah(item.price)}</td>
                  <td class="text-right">${formatRupiah(item.quantity * item.price)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="divider"></div>
          
          <div class="total-section">
            <div style="display: flex; justify-content: space-between;">
              <span class="bold">TOTAL:</span>
              <span class="bold">${formatRupiah(total)}</span>
            </div>
          </div>
          
          <div class="payment-section">
            <div style="display: flex; justify-content: space-between;">
              <span>TUNAI:</span>
              <span>${formatRupiah(cash)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>KEMBALI:</span>
              <span class="bold">${formatRupiah(change)}</span>
            </div>
          </div>
          
          <div class="divider"></div>
          
          <div class="thankyou">
            <div>Terima kasih atas kunjungan Anda</div>
            <div>*** Silakan datang kembali ***</div>
          </div>
          
          <div style="text-align: center; margin-top: 10px; font-size: 9px;">
            ${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID')}
          </div>
        </div>
        
        <div class="no-print" style="margin-top: 20px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
            🖨️ Cetak Struk
          </button>
          <button onclick="window.close()" style="padding: 10px 20px; background: #f44336; color: white; border: none; border-radius: 5px; margin-left: 10px; cursor: pointer;">
            ❌ Tutup
          </button>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* TAB NAVIGATION */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 ${
              activeTab === "dashboard" ? "bg-orange-500 text-white" : "bg-white"
            }`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`px-4 py-2 rounded-lg font-semibold ${
              activeTab === "menu" ? "bg-orange-500 text-white" : "bg-white"
            }`}
          >
            Kelola Menu
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-lg font-semibold ${
              activeTab === "orders" ? "bg-orange-500 text-white" : "bg-white"
            }`}
          >
            <ClipboardList size={18} className="inline mr-1" />
            Pesanan
          </button>
        </div>

        {/* ================= DASHBOARD TAB (FITUR BARU) ================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Filter Tanggal */}
            <div className="bg-white p-4 rounded-lg shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-600">Dari:</span>
                  <input 
                    type="date" 
                    className="border p-2 rounded focus:ring-2 focus:ring-orange-500 outline-none"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-600">Sampai:</span>
                  <input 
                    type="date" 
                    className="border p-2 rounded focus:ring-2 focus:ring-orange-500 outline-none"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <button 
                onClick={exportToExcel}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold transition-all"
              >
                <FileSpreadsheet size={18} /> Export ke Excel
              </button>
            </div>

            {/* Statistik Ringkas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
                <p className="text-gray-500 text-sm font-bold uppercase">Total Omzet</p>
                <h3 className="text-2xl font-black text-gray-800">{formatRupiah(dashboardData.totalRevenue)}</h3>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                <p className="text-gray-500 text-sm font-bold uppercase">Total Pesanan</p>
                <h3 className="text-2xl font-black text-gray-800">{dashboardData.totalOrders} Transaksi</h3>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                <p className="text-gray-500 text-sm font-bold uppercase">Rata-rata Transaksi</p>
                <h3 className="text-2xl font-black text-gray-800">
                  {formatRupiah(dashboardData.totalOrders > 0 ? dashboardData.totalRevenue / dashboardData.totalOrders : 0)}
                </h3>
              </div>
            </div>

            {/* Grafik Penjualan */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="font-bold text-gray-700 mb-6">Grafik Penjualan Per Jam (Hari Ini)</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardData.hourlyMap}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="jam" />
                    <YAxis tickFormatter={(val) => `Rp${val/1000}k`} />
                    <Tooltip 
                      formatter={(value) => [formatRupiah(value), 'Penjualan']}
                      contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="total" fill="#f97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ================= MENU TAB (UTUH) ================= */}
        {activeTab === "menu" && (
          <>
            <button
              onClick={() => setShowForm(true)}
              className="mb-4 bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus size={18} /> Tambah Menu
            </button>

            {showForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                <div className="bg-white w-full max-w-lg p-6 rounded relative">
                  <button onClick={resetForm} className="absolute top-3 right-3"><X /></button>
                  <h2 className="text-xl font-bold mb-4">{editingItem ? "Edit Menu" : "Tambah Menu"}</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <input className="w-full border p-2 rounded" placeholder="Nama Menu" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    <textarea className="w-full border p-2 rounded" placeholder="Deskripsi" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                    <input type="number" className="w-full border p-2 rounded" placeholder="Harga" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                    <select className="w-full border p-2 rounded" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
                      <option value="">Pilih Kategori</option>
                      {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                    </select>
                    <input type="file" onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })} />
                    <button className="w-full bg-orange-500 text-white py-2 rounded-lg">Simpan</button>
                  </form>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <img src={`http://localhost:5000${item.image_url}`} className="h-48 w-full object-cover" alt={item.name} />
                  <div className="p-4">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                    <p className="text-orange-500 font-semibold text-lg mt-2">Rp {item.price.toLocaleString("id-ID")}</p>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => { setEditingItem(item); setFormData(item); setShowForm(true); }} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded flex items-center gap-1"><Edit size={16} /> Edit</button>
                      <button onClick={() => { if (window.confirm(`Hapus ${item.name}?`)) { deleteMenuItem(item.id).then(loadData); } }} className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded flex items-center gap-1"><Trash2 size={16} /> Hapus</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ================= ORDER TAB (UTUH) ================= */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-bold mb-4">Daftar Pesanan</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Kode</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Customer</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Meja</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Total</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Status</th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-700">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono">{order.order_code}</td>
                        <td className="py-3 px-4">{order.customer_name}</td>
                        <td className="py-3 px-4 font-bold">Meja {order.table_number}</td>
                        <td className="py-3 px-4 font-bold text-green-600">Rp {order.total_price.toLocaleString("id-ID")}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            order.status === 'DIBAYAR' ? 'bg-green-100 text-green-800' :
                            order.status === 'SELESAI' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>{order.status}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button onClick={() => openOrderDetail(order)} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded flex items-center gap-1"><Eye size={16} /> Detail</button>
                            {order.status === "MENUNGGU" && (
                              <button onClick={() => handleStatusUpdate(order.id)} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded">Tandai Dibayar</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL DETAIL + STRUK (UTUH) ================= */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-2xl rounded-lg overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🧾 Detail Pesanan</h2>
                  <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Kolom Kiri: Info Pesanan */}
                  <div>
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <h3 className="font-bold text-lg mb-3">Informasi Pesanan</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between"><span className="text-gray-600">Kode:</span><span className="font-bold">{selectedOrder.order_code}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600">Customer:</span><span className="font-bold">{selectedOrder.customer_name}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600">Meja:</span><span className="font-bold">{selectedOrder.table_number}</span></div>
                        <div className="flex justify-between"><span className="text-gray-600">Tanggal:</span><span>{new Date(selectedOrder.created_at).toLocaleString('id-ID')}</span></div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block font-bold text-gray-700 mb-2">💵 Nominal Uang Pembayaran</label>
                      <input
                        type="text"
                        value={cashAmount}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          const formatted = value ? parseInt(value).toLocaleString('id-ID') : '';
                          setCashAmount(formatted);
                          if (value && selectedOrder) {
                            const cash = parseInt(value) || 0;
                            setChangeAmount(cash - selectedOrder.total_price > 0 ? cash - selectedOrder.total_price : 0);
                          }
                        }}
                        placeholder="Contoh: 150000"
                        className="w-full border-2 border-gray-300 rounded-lg p-3 focus:border-green-500 focus:outline-none"
                      />
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h3 className="font-bold text-lg mb-3 text-green-800">💰 Ringkasan Pembayaran</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between"><span>Total Tagihan:</span><span className="font-bold text-green-600">{formatRupiah(selectedOrder.total_price)}</span></div>
                        <div className="flex justify-between"><span>Kembalian:</span><span className="font-bold text-green-600">{formatRupiah(changeAmount)}</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Kolom Kanan: Daftar Item */}
                  <div>
                    <div className="bg-white border rounded-lg p-4 h-full">
                      <h3 className="font-bold text-lg mb-4">📋 Daftar Pesanan</h3>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {orderItems.map((item, index) => (
                          <div key={index} className="flex justify-between items-center border-b pb-2">
                            <div><p className="font-medium">{item.name}</p><p className="text-sm text-gray-500">x{item.quantity}</p></div>
                            <p className="font-bold">{formatRupiah(item.price * item.quantity)}</p>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 space-y-3">
                        <button
                          onClick={printReceipt}
                          disabled={!cashAmount || parseFloat(cashAmount.replace(/\./g, '')) < selectedOrder.total_price}
                          className={`w-full py-3 rounded-lg font-bold flex items-center justify-center ${(!cashAmount || parseFloat(cashAmount.replace(/\./g, '')) < selectedOrder.total_price) ? 'bg-gray-400' : 'bg-green-500 hover:bg-green-600'} text-white`}
                        >
                          <Printer size={20} className="mr-2" /> Print Struk
                        </button>
                        {selectedOrder.status !== 'DIBAYAR' && (
                          <button onClick={() => { handleStatusUpdate(selectedOrder.id); setSelectedOrder(null); }} className="w-full bg-purple-500 hover:bg-purple-600 text-white py-3 rounded-lg font-bold">💳 Tandai Dibayar</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminPanel;