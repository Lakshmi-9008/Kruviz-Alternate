const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { randomUUID } = require('crypto');

//const bodyParser = require('body-parser');

const app = express();

// ============ MIDDLEWARE ============
app.use(cors());
//app.use(bodyParser.json({ limit: '50mb' }));
//app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ============ DATABASE CONNECTION POOL ============
require('dotenv').config();

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root', // Your MySQL password (empty if default)
  database: 'kruviz_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
pool.getConnection()
  .then(conn => {
    console.log('✅ Connected to MySQL Database!');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL Connection Error:', err.message);
    process.exit(1);
  });

// ============ CREATE TABLES ON STARTUP ============
const initializeTables = async () => {
  const conn = await pool.getConnection();
  try {
    // Brands Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS brands (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        logoUrl LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Banners Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS banners (
        id VARCHAR(50) PRIMARY KEY,
        imageUrl LONGTEXT,
        title VARCHAR(255),
        subtitle VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Categories Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Subcategories Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS subcategories (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        categoryId VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories(id)
      )
    `);

    // Products Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        categoryId VARCHAR(50) NOT NULL,
        subCategoryId VARCHAR(50),
        price DECIMAL(10, 2),
        stock INT DEFAULT 0,
        tags VARCHAR(255),
        imageTop LONGTEXT,
        imageFront LONGTEXT,
        imageZoom LONGTEXT,
        description LONGTEXT,
        status VARCHAR(50) DEFAULT 'instock',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories(id),
        FOREIGN KEY (subCategoryId) REFERENCES subcategories(id)
      )
    `);

    // Admin Settings Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS admin_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        phone VARCHAR(20),
        email VARCHAR(255),
        address TEXT,
        instagram VARCHAR(255),
        youtube VARCHAR(255),
        x VARCHAR(255),
        linkedin VARCHAR(255),
        facebook VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Admin Profile Table
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS admin_profile (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255),
        mobile VARCHAR(20),
        email VARCHAR(255),
        adminId VARCHAR(100) UNIQUE,
        password VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Database tables initialized!');

    // Insert default admin profile if not exists
    const [profiles] = await conn.execute('SELECT * FROM admin_profile');
    if (profiles.length === 0) {
      await conn.execute(
        'INSERT INTO admin_profile (name, mobile, email, adminId, password) VALUES (?, ?, ?, ?, ?)',
        ['Kruviz Admin', '9876543210', 'admin@kruviz.com', 'kruviz-admin', 'kruviz2025']
      );
      console.log('✅ Default admin profile created!');
    }

    // Insert default settings if not exists
    const [settings] = await conn.execute('SELECT * FROM admin_settings');
    if (settings.length === 0) {
      await conn.execute(
        'INSERT INTO admin_settings (phone, email, address) VALUES (?, ?, ?)',
        ['9876543210', 'contact@kruviz.com', 'Hyderabad, Telangana, India']
      );
      console.log('✅ Default settings created!');
    }
  } catch (error) {
    console.error('Error initializing tables:', error.message);
  } finally {
    conn.release();
  }
};

initializeTables();

// ============ BRANDS ROUTES ============
app.get('/api/brands', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM brands');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching brands:', error);
    res.status(500).json({ message: 'Error fetching brands' });
  }
});

app.post('/api/brands', async (req, res) => {
  const { id, name, logoUrl } = req.body;
  if (!id || !name) {
    return res.status(400).json({ message: 'ID and name are required' });
  }
  try {
    await pool.execute(
      'INSERT INTO brands (id, name, logoUrl) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = ?, logoUrl = ?',
      [id, name, logoUrl, name, logoUrl]
    );
    res.json({ message: 'Brand saved', id, name, logoUrl });
  } catch (error) {
    console.error('Error saving brand:', error);
    res.status(500).json({ message: 'Error saving brand' });
  }
});

app.delete('/api/brands/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM brands WHERE id = ?', [req.params.id]);
    res.json({ message: 'Brand deleted' });
  } catch (error) {
    console.error('Error deleting brand:', error);
    res.status(500).json({ message: 'Error deleting brand' });
  }
});

// ============ BANNERS ROUTES ============
app.get('/api/banners', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM banners');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching banners:', error);
    res.status(500).json({ message: 'Error fetching banners' });
  }
});

app.post('/api/banners', async (req, res) => {
  const { id, imageUrl, title, subtitle } = req.body;
  if (!id) {
    return res.status(400).json({ message: 'ID is required' });
  }
  try {
    await pool.execute(
      'INSERT INTO banners (id, imageUrl, title, subtitle) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE imageUrl = ?, title = ?, subtitle = ?',
      [id, imageUrl, title, subtitle, imageUrl, title, subtitle]
    );
    res.json({ message: 'Banner saved', id, imageUrl, title, subtitle });
  } catch (error) {
    console.error('Error saving banner:', error);
    res.status(500).json({ message: 'Error saving banner' });
  }
});

app.delete('/api/banners/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM banners WHERE id = ?', [req.params.id]);
    res.json({ message: 'Banner deleted' });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({ message: 'Error deleting banner' });
  }
});

// ============ CATEGORIES ROUTES ============
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM categories');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

app.post('/api/categories', async (req, res) => {
  const { id, name } = req.body;
  if (!id || !name) {
    return res.status(400).json({ message: 'ID and name are required' });
  }
  try {
    await pool.execute(
      'INSERT INTO categories (id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = ?',
      [id, name, name]
    );
    res.json({ message: 'Category saved', id, name });
  } catch (error) {
    console.error('Error saving category:', error);
    res.status(500).json({ message: 'Error saving category' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM subcategories WHERE categoryId = ?', [req.params.id]);
    await pool.execute('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Error deleting category' });
  }
});

// ============ SUBCATEGORIES ROUTES ============
app.get('/api/subcategories', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM subcategories');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    res.status(500).json({ message: 'Error fetching subcategories' });
  }
});

app.post('/api/subcategories', async (req, res) => {
  const { id, name, categoryId } = req.body;
  if (!id || !name || !categoryId) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    await pool.execute(
      'INSERT INTO subcategories (id, name, categoryId) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = ?, categoryId = ?',
      [id, name, categoryId, name, categoryId]
    );
    res.json({ message: 'Subcategory saved', id, name, categoryId });
  } catch (error) {
    console.error('Error saving subcategory:', error);
    res.status(500).json({ message: 'Error saving subcategory' });
  }
});

app.delete('/api/subcategories/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM subcategories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Subcategory deleted' });
  } catch (error) {
    console.error('Error deleting subcategory:', error);
    res.status(500).json({ message: 'Error deleting subcategory' });
  }
});

// ============ PRODUCTS ROUTES ============
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM products');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products' });
  }
});

app.post('/api/products', async (req, res) => {
  const { id, name, categoryId, subCategoryId, price, stock, tags, imageTop, imageFront, imageZoom, description, status } = req.body;
  if (!id || !name || !categoryId) {
    return res.status(400).json({ message: 'ID, name, and category are required' });
  }
  try {
    await pool.execute(
      `INSERT INTO products (id, name, categoryId, subCategoryId, price, stock, tags, imageTop, imageFront, imageZoom, description, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE name = ?, categoryId = ?, subCategoryId = ?, price = ?, stock = ?, tags = ?, imageTop = ?, imageFront = ?, imageZoom = ?, description = ?, status = ?`,
      [id, name, categoryId, subCategoryId, price, stock, tags, imageTop, imageFront, imageZoom, description, status,
       name, categoryId, subCategoryId, price, stock, tags, imageTop, imageFront, imageZoom, description, status]
    );
    res.json({ message: 'Product saved' });
  } catch (error) {
    console.error('Error saving product:', error);
    res.status(500).json({ message: 'Error saving product' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Error deleting product' });
  }
});

app.put('/api/products/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    await pool.execute('UPDATE products SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Product status updated' });
  } catch (error) {
    console.error('Error updating product status:', error);
    res.status(500).json({ message: 'Error updating product status' });
  }
});

// ============ ADMIN SETTINGS ROUTES ============
app.get('/api/admin-settings', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM admin_settings LIMIT 1');
    res.json(rows[0] || {});
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Error fetching settings' });
  }
});

app.post('/api/admin-settings', async (req, res) => {
  const { phone, email, address, instagram, youtube, x, linkedin, facebook } = req.body;
  try {
    const [rows] = await pool.execute('SELECT * FROM admin_settings LIMIT 1');
    if (rows.length === 0) {
      await pool.execute(
        'INSERT INTO admin_settings (phone, email, address, instagram, youtube, x, linkedin, facebook) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [phone, email, address, instagram, youtube, x, linkedin, facebook]
      );
    } else {
      await pool.execute(
        'UPDATE admin_settings SET phone = ?, email = ?, address = ?, instagram = ?, youtube = ?, x = ?, linkedin = ?, facebook = ? WHERE id = ?',
        [phone, email, address, instagram, youtube, x, linkedin, facebook, rows[0].id]
      );
    }
    res.json({ message: 'Settings saved' });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(500).json({ message: 'Error saving settings' });
  }
});

// ============ ADMIN PROFILE ROUTES ============
app.get('/api/profile', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM admin_profile LIMIT 1');
    res.json(rows[0] || {});
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

app.post('/api/profile', async (req, res) => {
  const { name, mobile, email, adminId, password } = req.body;
  try {
    const [rows] = await pool.execute('SELECT * FROM admin_profile LIMIT 1');
    if (rows.length === 0) {
      await pool.execute(
        'INSERT INTO admin_profile (name, mobile, email, adminId, password) VALUES (?, ?, ?, ?, ?)',
        [name, mobile, email, adminId, password]
      );
    } else {
      await pool.execute(
        'UPDATE admin_profile SET name = ?, mobile = ?, email = ?, adminId = ?, password = ? WHERE id = ?',
        [name, mobile, email, adminId, password, rows[0].id]
      );
    }
    res.json({ message: 'Profile saved' });
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ message: 'Error saving profile' });
  }
});

// ============ SERVER START ============
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API base URL: http://localhost:${PORT}/api`);
});