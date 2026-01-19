const express = require('express');
const cors = require('cors');
const path = require('path');
const menuRoutes = require('./routes/menu');
const adminAuthRoutes = require("./routes/adminAuth");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files untuk gambar
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', menuRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Restaurant API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

app.use("/api/admin", adminAuthRoutes);
});