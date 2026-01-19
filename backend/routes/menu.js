const express = require("express");
const router = express.Router();
const db = require("../config/database");
const upload = require("../middleware/upload");
const fs = require("fs");
const path = require("path");

/* =========================
   MENU
========================= */

// GET semua menu
router.get("/menu", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT m.*, c.name AS category_name
      FROM menu_items m
      LEFT JOIN categories c ON m.category_id = c.id
      WHERE m.is_available = TRUE
      ORDER BY m.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET menu by ID
router.get("/menu/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM menu_items WHERE id = ?",
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ error: "Menu tidak ditemukan" });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST menu baru
router.post("/menu", upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, category_id } = req.body;
    const image_url = req.file ? `/uploads/menu/${req.file.filename}` : null;

    const [result] = await db.query(
      `INSERT INTO menu_items (name, description, price, category_id, image_url)
       VALUES (?, ?, ?, ?, ?)`,
      [name, description, price, category_id, image_url]
    );

    res.status(201).json({
      message: "Menu berhasil ditambahkan",
      id: result.insertId,
      image_url,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update menu
router.put("/menu/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, category_id } = req.body;
    const { id } = req.params;

    const [old] = await db.query(
      "SELECT image_url FROM menu_items WHERE id = ?",
      [id]
    );
    if (old.length === 0)
      return res.status(404).json({ error: "Menu tidak ditemukan" });

    let image_url = old[0].image_url;

    if (req.file) {
      if (image_url) {
        const oldPath = path.join(__dirname, "..", image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image_url = `/uploads/menu/${req.file.filename}`;
    }

    await db.query(
      `UPDATE menu_items 
       SET name=?, description=?, price=?, category_id=?, image_url=?
       WHERE id=?`,
      [name, description, price, category_id, image_url, id]
    );

    res.json({ message: "Menu berhasil diupdate", image_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE menu
router.delete("/menu/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [menu] = await db.query(
      "SELECT image_url FROM menu_items WHERE id=?",
      [id]
    );

    if (menu.length === 0)
      return res.status(404).json({ error: "Menu tidak ditemukan" });

    if (menu[0].image_url) {
      const imgPath = path.join(__dirname, "..", menu[0].image_url);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await db.query("DELETE FROM menu_items WHERE id=?", [id]);
    res.json({ message: "Menu berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   CATEGORIES
========================= */

router.get("/categories", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM categories");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   ORDER (CUSTOMER)
========================= */

router.post("/orders", async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const { customer_name, table_number, items } = req.body;
    
    // 🔥 DEBUG: Lihat data yang diterima backend
    console.log('=== DATA DITERIMA DI BACKEND ===');
    console.log('Customer Name:', customer_name);
    console.log('Table Number:', table_number);
    console.log('Items:', items);
    console.log('Full req.body:', JSON.stringify(req.body, null, 2));

    const order_code = "ORD-" + Date.now();

    let total_price = 0;
    const detail_items = [];

    for (const item of items) {
      const [menu] = await connection.query(
        "SELECT name, price FROM menu_items WHERE id=?",
        [item.menu_item_id]
      );

      const subtotal = menu[0].price * item.quantity;
      total_price += subtotal;

      detail_items.push({
        name: menu[0].name,
        price: menu[0].price,
        qty: item.quantity,
        subtotal,
      });
    }

    // 🔥 DEBUG: Data yang akan disimpan
    console.log('=== DATA YANG AKAN DISIMPAN ===');
    console.log('Order Code:', order_code);
    console.log('Customer Name:', customer_name);
    console.log('Table Number:', table_number);
    console.log('Total Price:', total_price);

    const [orderResult] = await connection.query(
      `INSERT INTO orders (order_code, customer_name, table_number, total_price, status)
       VALUES (?, ?, ?, ?, 'MENUNGGU')`,
      [order_code, customer_name, table_number, total_price]
    );

    const orderId = orderResult.insertId;
    console.log('Order ID created:', orderId);

    for (const item of items) {
      const [menu] = await connection.query(
        "SELECT price FROM menu_items WHERE id=?",
        [item.menu_item_id]
      );

      const subtotal = menu[0].price * item.quantity;

      await connection.query(
        `INSERT INTO order_items 
         (order_id, menu_item_id, quantity, price, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.menu_item_id, item.quantity, menu[0].price, subtotal]
      );
    }

    await connection.commit();

    console.log('=== PESANAN BERHASIL DIBUAT ===');

    res.status(201).json({
      message: "Pesanan berhasil dibuat",
      struk: {
        order_code,
        customer_name,
        table_number,
        items: detail_items,
        total_price,
      },
    });
  } catch (err) {
    await connection.rollback();
    console.error('=== ERROR DI BACKEND ===');
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
});

/* =========================
   ORDER (ADMIN)
========================= */

// GET semua pesanan
router.get("/orders", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, order_code, customer_name, table_number, total_price, status, created_at
      FROM orders
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 TAMBAHAN: GET DETAIL ITEM PESANAN
router.get("/orders/:id/items", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(`
      SELECT 
        mi.name,
        oi.quantity,
        oi.price,
        (oi.quantity * oi.price) AS subtotal
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE oi.order_id = ?
    `, [id]);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE status pesanan
router.put("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    await db.query(
      "UPDATE orders SET status=? WHERE id=?",
      [status, id]
    );

    res.json({ message: "Status pesanan berhasil diupdate" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;