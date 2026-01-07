import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

// helper: read a file as base64 data URL
const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const Dashboard = () => {
  // ============ ALL STATE/HOOKS FIRST ============
  const [activeTab, setActiveTab] = useState('brands');
  const dashboardLocation = useLocation();

  // Brand management
  const [brands, setBrands] = useState([]);
  const [brandForm, setBrandForm] = useState({
    id: '',
    name: '',
    logoUrl: ''
  });

  // Multi Banners
  const [banners, setBanners] = useState([]);
  const [bannerForm, setBannerForm] = useState({
    id: '',
    imageUrl: '',
    title: '',
    subtitle: ''
  });

  // Categories / Subcategories
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [categoryForm, setCategoryForm] = useState({ id: '', name: '' });
  const [subCategoryForm, setSubCategoryForm] = useState({
    id: '',
    name: '',
    categoryId: ''
  });

  // Products
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    categoryId: '',
    subCategoryId: '',
    price: '',
    stock: '',
    tags: '',
    imageTop: '',
    imageFront: '',
    imageZoom: '',
    description: '',
    status: 'instock'
  });
  const [productSearch, setProductSearch] = useState('');
  const [productFilterCategory, setProductFilterCategory] = useState('');

  // Personal Profile
  const [profile, setProfile] = useState({
    name: '',
    mobile: '',
    email: '',
    adminId: '',
    password: ''
  });

  // Profile Country Code
  const [profileCountryCode, setProfileCountryCode] = useState('91');

  // Profile Change Password States
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpStep, setOtpStep] = useState(false);

  // Company Settings
  const [adminSettings, setAdminSettings] = useState({
    phone: '',
    email: '',
    address: '',
    instagram: '',
    youtube: '',
    x: '',
    linkedin: '',
    facebook: ''
  });

  // Company Country Code
  const [companyCountryCode, setCompanyCountryCode] = useState('91');

  // Country codes list
  const countryCodes = [
    { code: '91', country: 'IN' },
    { code: '1', country: 'US' },
    { code: '44', country: 'UK' },
    { code: '81', country: 'JP' },
    { code: '86', country: 'CN' },
    { code: '33', country: 'FR' },
    { code: '49', country: 'DE' },
    { code: '39', country: 'IT' },
    { code: '61', country: 'AU' },
  ];

  // ============ EFFECTS (AFTER ALL HOOKS) ============
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [brandsRes, bannersRes, categoriesRes, subcatsRes, productsRes, settingsRes, profileRes] = 
          await Promise.all([
            axios.get(`${API_URL}/brands`),
            axios.get(`${API_URL}/banners`),
            axios.get(`${API_URL}/categories`),
            axios.get(`${API_URL}/subcategories`),
            axios.get(`${API_URL}/products`),
            axios.get(`${API_URL}/admin-settings`),
            axios.get(`${API_URL}/profile`)
          ]);
        
        setBrands(brandsRes.data || []);
        setBanners(bannersRes.data || []);
        setCategories(categoriesRes.data || []);
        setSubCategories(subcatsRes.data || []);
        setProducts(productsRes.data || []);
        setAdminSettings(settingsRes.data || {
          phone: '',
          email: '',
          address: '',
          instagram: '',
          youtube: '',
          x: '',
          linkedin: '',
          facebook: ''
        });
        setProfile(profileRes.data || {
          name: '',
          mobile: '',
          email: '',
          adminId: '',
          password: ''
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (dashboardLocation.state?.activeTab) {
      setActiveTab(dashboardLocation.state.activeTab);
    }
  }, [dashboardLocation]);

  // ============ ROUTE PROTECTION ============
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  if (!isAdmin) {
    window.location.href = '/admin';
    return null;
  }

  // ============ REFRESH DATA FUNCTION ============
  const refreshBrands = async () => {
    try {
      const res = await axios.get(`${API_URL}/brands`);
      setBrands(res.data);
    } catch (error) {
      console.error('Error refreshing brands:', error);
    }
  };

  const refreshBanners = async () => {
    try {
      const res = await axios.get(`${API_URL}/banners`);
      setBanners(res.data);
    } catch (error) {
      console.error('Error refreshing banners:', error);
    }
  };

  const refreshCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      setCategories(res.data);
    } catch (error) {
      console.error('Error refreshing categories:', error);
    }
  };

  const refreshSubCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/subcategories`);
      setSubCategories(res.data);
    } catch (error) {
      console.error('Error refreshing subcategories:', error);
    }
  };

  const refreshProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products`);
      setProducts(res.data);
    } catch (error) {
      console.error('Error refreshing products:', error);
    }
  };

  // ============ BRAND HANDLERS ============
  const handleSaveBrand = async (e) => {
    e.preventDefault();
    if (!brandForm.id || !brandForm.name.trim()) {
      alert('Brand ID and Name are required');
      return;
    }
    try {
      await axios.post(`${API_URL}/brands`, brandForm);
      await refreshBrands();
      setBrandForm({ id: '', name: '', logoUrl: '' });
      alert('Brand saved!');
    } catch (error) {
      console.error('Error saving brand:', error);
      alert('Error saving brand: ' + error.message);
    }
  };

  const handleEditBrand = (brand) => {
    setBrandForm(brand);
    setActiveTab('brands');
  };

  const handleDeleteBrand = async (id) => {
    try {
      await axios.delete(`${API_URL}/brands/${id}`);
      await refreshBrands();
    } catch (error) {
      console.error('Error deleting brand:', error);
      alert('Error deleting brand');
    }
  };

  // ============ BANNER HANDLERS ============
  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!bannerForm.id) {
      alert('Banner ID is required');
      return;
    }
    try {
      await axios.post(`${API_URL}/banners`, bannerForm);
      await refreshBanners();
      setBannerForm({ id: '', imageUrl: '', title: '', subtitle: '' });
      alert('Banner saved!');
    } catch (error) {
      console.error('Error saving banner:', error);
      alert('Error saving banner');
    }
  };

  const handleEditBanner = (banner) => {
    setBannerForm(banner);
    setActiveTab('banner');
  };

  const handleDeleteBanner = async (id) => {
    try {
      await axios.delete(`${API_URL}/banners/${id}`);
      await refreshBanners();
    } catch (error) {
      console.error('Error deleting banner:', error);
      alert('Error deleting banner');
    }
  };

  // ============ CATEGORY HANDLERS ============
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.id || !categoryForm.name.trim()) {
      alert('Category ID and Name are required');
      return;
    }
    try {
      await axios.post(`${API_URL}/categories`, categoryForm);
      await refreshCategories();
      setCategoryForm({ id: '', name: '' });
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Error saving category');
    }
  };

  const handleEditCategory = (cat) => {
    setCategoryForm(cat);
  };

  const handleDeleteCategory = async (id) => {
    try {
      await axios.delete(`${API_URL}/categories/${id}`);
      await refreshCategories();
      await refreshSubCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Error deleting category');
    }
  };

  // ============ SUBCATEGORY HANDLERS ============
  const handleSaveSubCategory = async (e) => {
    e.preventDefault();
    if (!subCategoryForm.id || !subCategoryForm.name.trim() || !subCategoryForm.categoryId) {
      alert('All fields are required');
      return;
    }
    try {
      await axios.post(`${API_URL}/subcategories`, subCategoryForm);
      await refreshSubCategories();
      setSubCategoryForm({ id: '', name: '', categoryId: '' });
    } catch (error) {
      console.error('Error saving subcategory:', error);
      alert('Error saving subcategory');
    }
  };

  const handleEditSubCategory = (sub) => {
    setSubCategoryForm(sub);
  };

  const handleDeleteSubCategory = async (id) => {
    try {
      await axios.delete(`${API_URL}/subcategories/${id}`);
      await refreshSubCategories();
    } catch (error) {
      console.error('Error deleting subcategory:', error);
      alert('Error deleting subcategory');
    }
  };

  // ============ PRODUCT HANDLERS ============
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.id || !productForm.name.trim() || !productForm.categoryId) {
      alert('Product ID, Name, and Category are required');
      return;
    }
    try {
      await axios.post(`${API_URL}/products`, productForm);
      await refreshProducts();
      setProductForm({
        id: '',
        name: '',
        categoryId: '',
        subCategoryId: '',
        price: '',
        stock: '',
        tags: '',
        imageTop: '',
        imageFront: '',
        imageZoom: '',
        description: '',
        status: 'instock'
      });
      alert('Product saved!');
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error saving product: ' + error.message);
    }
  };

  const handleEditProduct = (product) => {
    setProductForm(product);
    setActiveTab('products');
  };

  const deleteProduct = async (id) => {
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      await refreshProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product');
    }
  };

  const markOutOfStock = async (id) => {
    try {
      await axios.put(`${API_URL}/products/${id}/status`, { status: 'outofstock' });
      await refreshProducts();
    } catch (error) {
      console.error('Error updating product status:', error);
      alert('Error updating product status');
    }
  };

  const markInStock = async (id) => {
    try {
      await axios.put(`${API_URL}/products/${id}/status`, { status: 'instock' });
      await refreshProducts();
    } catch (error) {
      console.error('Error updating product status:', error);
      alert('Error updating product status');
    }
  };

  // ============ PROFILE HANDLERS ============
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      alert('Name cannot be empty.');
      return;
    }
    try {
      await axios.post(`${API_URL}/profile`, profile);
      alert('Profile updated!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Error updating profile');
    }
  };

  const handleGenerateOtp = (e) => {
    e.preventDefault();
    if (!oldPassword.trim()) {
      alert('Please enter your current password');
      return;
    }
    if (oldPassword !== profile.password) {
      alert('Current password is incorrect.');
      return;
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpStep(true);
    alert(`Your verification OTP is: ${otp}`);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!otpStep) {
      alert('Please generate and verify OTP first.');
      return;
    }
    if (!enteredOtp || enteredOtp !== generatedOtp) {
      alert('Invalid OTP. Please try again.');
      return;
    }
    if (!newPassword.trim()) {
      alert('New password cannot be empty.');
      return;
    }
    
    const updatedProfile = { ...profile, password: newPassword };
    setProfile(updatedProfile);
    
    try {
      await axios.post(`${API_URL}/profile`, updatedProfile);
      alert('Password changed successfully!');
      setGeneratedOtp('');
      setEnteredOtp('');
      setOtpStep(false);
      setOldPassword('');
      setNewPassword('');
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Error changing password');
    }
  };

  // ============ ADMIN SETTINGS HANDLERS ============
  const handleSaveAdminSettings = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/admin-settings`, adminSettings);
      alert('Company settings saved!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    window.location.href = '/admin';
  };

  // ============ HELPERS ============
  const getCategoryName = (id) =>
    categories.find((c) => c.id === id)?.name || '';

  const getSubCategoryName = (id) =>
    subCategories.find((s) => s.id === id)?.name || '';

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      !productSearch ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.tags || '').toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory =
      !productFilterCategory || p.categoryId === productFilterCategory;
    return matchesSearch && matchesCategory;
  });

  // ============ RENDER FUNCTIONS ============

  const renderBrands = () => (
    <div className="card">
      <h2>Brands</h2>
      <form onSubmit={handleSaveBrand} className="form-grid">
        <input
          type="text"
          placeholder="Brand ID"
          value={brandForm.id}
          onChange={(e) => setBrandForm({ ...brandForm, id: e.target.value })}
        />
        <input
          type="text"
          placeholder="Brand Name"
          value={brandForm.name}
          onChange={(e) =>
            setBrandForm({ ...brandForm, name: e.target.value })
          }
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dataUrl = await readFileAsDataURL(file);
            setBrandForm((prev) => ({ ...prev, logoUrl: dataUrl }));
          }}
        />
        <button type="submit" className="primary-btn">
          {brandForm.id && brands.some((b) => b.id === brandForm.id)
            ? 'Update Brand'
            : 'Add Brand'}
        </button>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Logo</th>
            <th>Name</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {brands.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>
                {b.logoUrl && (
                  <img src={b.logoUrl} alt={b.name} className="table-thumb" />
                )}
              </td>
              <td>{b.name}</td>
              <td>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => handleEditBrand(b)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => handleDeleteBrand(b.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {brands.length === 0 && (
            <tr>
              <td colSpan="4">No brands yet. Add your first brand.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderBanner = () => (
    <div className="card">
      <h2>Banners</h2>
      <form onSubmit={handleSaveBanner} className="form-grid">
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dataUrl = await readFileAsDataURL(file);
            setBannerForm((prev) => ({ ...prev, imageUrl: dataUrl }));
          }}
        />
        <input
          type="text"
          placeholder="Banner ID"
          value={bannerForm.id}
          onChange={(e) =>
            setBannerForm({ ...bannerForm, id: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Main Title"
          value={bannerForm.title}
          onChange={(e) =>
            setBannerForm({ ...bannerForm, title: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Subtitle"
          value={bannerForm.subtitle}
          onChange={(e) =>
            setBannerForm({ ...bannerForm, subtitle: e.target.value })
          }
        />
        <button type="submit" className="primary-btn">
          {bannerForm.id ? 'Update Banner' : 'Add Banner'}
        </button>
      </form>

      <table className="admin-table" style={{ marginTop: '20px' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Preview</th>
            <th>Title</th>
            <th>Subtitle</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {banners.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>
                {b.imageUrl ? (
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="table-thumb"
                  />
                ) : (
                  '-'
                )}
              </td>
              <td>{b.title}</td>
              <td>{b.subtitle}</td>
              <td>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => handleEditBanner(b)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => handleDeleteBanner(b.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {banners.length === 0 && (
            <tr>
              <td colSpan="5">No banners yet. Add one.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderCategories = () => (
    <div className="card">
      <h2>Categories & Subcategories</h2>
      <div className="split-grid">
        <div>
          <h3>Categories</h3>
          <form onSubmit={handleSaveCategory} className="form-grid">
            <input
              type="text"
              placeholder="Category ID"
              value={categoryForm.id}
              onChange={(e) =>
                setCategoryForm({ ...categoryForm, id: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Category name"
              value={categoryForm.name}
              onChange={(e) =>
                setCategoryForm({ ...categoryForm, name: e.target.value })
              }
            />
            <button type="submit" className="primary-btn">
              {categoryForm.id ? 'Update Category' : 'Add Category'}
            </button>
          </form>

          <ul className="simple-list">
            {categories.map((cat) => (
              <li key={cat.id}>
                <span>{cat.name}</span>
                <div>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => handleEditCategory(cat)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => handleDeleteCategory(cat.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
            {categories.length === 0 && <li>No categories yet. Add one.</li>}
          </ul>
        </div>

        <div>
          <h3>Subcategories</h3>
          <form onSubmit={handleSaveSubCategory} className="form-grid">
            <select
              value={subCategoryForm.categoryId}
              onChange={(e) =>
                setSubCategoryForm({
                  ...subCategoryForm,
                  categoryId: e.target.value
                })
              }
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Subcategory ID"
              value={subCategoryForm.id}
              onChange={(e) =>
                setSubCategoryForm({ ...subCategoryForm, id: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Subcategory name"
              value={subCategoryForm.name}
              onChange={(e) =>
                setSubCategoryForm({ ...subCategoryForm, name: e.target.value })
              }
            />
            <button type="submit" className="primary-btn">
              {subCategoryForm.id ? 'Update Subcategory' : 'Add Subcategory'}
            </button>
          </form>

          <ul className="simple-list">
            {subCategories.map((sub) => (
              <li key={sub.id}>
                <span>
                  {sub.name} ({getCategoryName(sub.categoryId)})
                </span>
                <div>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => handleEditSubCategory(sub)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => handleDeleteSubCategory(sub.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
            {subCategories.length === 0 && (
              <li>No subcategories yet. Add one.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderProductsForm = () => (
    <div className="card">
      <h2>Product Manager</h2>
      <div className="filters-row">
        <input
          type="text"
          placeholder="Product ID"
          value={productForm.id}
          onChange={(e) =>
            setProductForm({ ...productForm, id: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Search by name or tags"
          value={productSearch}
          onChange={(e) => setProductSearch(e.target.value)}
        />
        <select
          value={productFilterCategory}
          onChange={(e) => setProductFilterCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSaveProduct} className="product-form">
        <input
          type="text"
          placeholder="Product name"
          value={productForm.name}
          onChange={(e) =>
            setProductForm({ ...productForm, name: e.target.value })
          }
        />
        <select
          value={productForm.categoryId}
          onChange={(e) =>
            setProductForm({
              ...productForm,
              categoryId: e.target.value,
              subCategoryId: ''
            })
          }
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={productForm.subCategoryId}
          onChange={(e) =>
            setProductForm({
              ...productForm,
              subCategoryId: e.target.value
            })
          }
        >
          <option value="">Select Subcategory</option>
          {subCategories
            .filter(
              (s) =>
                !productForm.categoryId ||
                s.categoryId === productForm.categoryId
            )
            .map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
        </select>
        <input
          type="number"
          placeholder="Price"
          value={productForm.price}
          onChange={(e) =>
            setProductForm({ ...productForm, price: e.target.value })
          }
        />
        <input
          type="number"
          placeholder="Stock"
          value={productForm.stock}
          onChange={(e) =>
            setProductForm({ ...productForm, stock: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Tags (comma separated)"
          value={productForm.tags}
          onChange={(e) =>
            setProductForm({ ...productForm, tags: e.target.value })
          }
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dataUrl = await readFileAsDataURL(file);
            setProductForm((prev) => ({ ...prev, imageTop: dataUrl }));
          }}
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dataUrl = await readFileAsDataURL(file);
            setProductForm((prev) => ({ ...prev, imageFront: dataUrl }));
          }}
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dataUrl = await readFileAsDataURL(file);
            setProductForm((prev) => ({ ...prev, imageZoom: dataUrl }));
          }}
        />
        <textarea
          placeholder="Description"
          value={productForm.description}
          onChange={(e) =>
            setProductForm({ ...productForm, description: e.target.value })
          }
        />
        <button type="submit" className="add-btn">
          {productForm.id ? 'Update Product' : 'Add Product'}
        </button>
      </form>
    </div>
  );

  const renderProductsTable = () => (
    <div className="card">
      <h2>Product List</h2>
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Subcategory</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>
                {p.imageFront || p.imageTop || p.imageZoom ? (
                  <img
                    src={p.imageFront || p.imageTop || p.imageZoom}
                    alt={p.name}
                    className="table-thumb"
                  />
                ) : (
                  '-'
                )}
              </td>
              <td>{p.name}</td>
              <td>{getCategoryName(p.categoryId)}</td>
              <td>{getSubCategoryName(p.subCategoryId)}</td>
              <td className={p.status === 'outofstock' ? 'danger-text' : ''}>
                {p.status === 'outofstock' ? 'Out of Stock' : 'In Stock'}
              </td>
              <td>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => handleEditProduct(p)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => deleteProduct(p.id)}
                >
                  Delete
                </button>
                {p.status === 'outofstock' ? (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => markInStock(p.id)}
                  >
                    In Stock
                  </button>
                ) : (
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => markOutOfStock(p.id)}
                  >
                    Out of Stock
                  </button>
                )}
              </td>
            </tr>
          ))}
          {filteredProducts.length === 0 && (
            <tr>
              <td colSpan="7">
                No products found. Add products or change filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderProfile = () => (
    <div className="card">
      <h2>Personal Profile</h2>

      <div style={{ marginBottom: '30px' }}>
        <h3>Personal Information</h3>
        <form className="form-grid" onSubmit={handleSaveProfile}>
          <input
            type="text"
            placeholder="Full Name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
          <div style={{ display: 'flex', gap: '8px', margin: '10px 0' }}>
            <select
              value={profileCountryCode}
              onChange={(e) => setProfileCountryCode(e.target.value)}
              style={{
                width: '120px',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: '#f9f9f9',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {countryCodes.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.country} +{item.code}
                </option>
              ))}
            </select>
            <input
              type="tel"
              placeholder="Phone Number (10 digits)"
              value={profile.mobile}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                setProfile({ ...profile, mobile: value });
              }}
              maxLength="10"
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
          </div>
          <input
            type="email"
            placeholder="Email Address"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
          <button type="submit" className="primary-btn">
            Update Profile
          </button>
        </form>
      </div>

      <hr style={{ margin: '30px 0', borderColor: '#ddd' }} />

      <div style={{ marginBottom: '30px' }}>
        <h3>Change Admin ID & Password</h3>
        <form className="form-grid">
          <input
            type="text"
            placeholder="New Admin ID"
            value={profile.adminId}
            onChange={(e) => setProfile({ ...profile, adminId: e.target.value })}
          />

          <div className="password-field">
            <input
              type={showOldPassword ? 'text' : 'password'}
              placeholder="Current Password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowOldPassword(!showOldPassword)}
            >
              {showOldPassword ? '🙈' : '👁️'}
            </button>
          </div>

          <div className="password-field">
            <input
              type={showNewPassword ? 'text' : 'password'}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? '🙈' : '👁️'}
            </button>
          </div>

          {otpStep && (
            <input
              type="text"
              placeholder="Enter OTP"
              value={enteredOtp}
              onChange={(e) => setEnteredOtp(e.target.value)}
            />
          )}

          <button
            type="button"
            className="primary-btn"
            onClick={handleGenerateOtp}
          >
            Generate OTP
          </button>

          <button
            type="button"
            className="primary-btn"
            onClick={handleChangePassword}
          >
            Verify OTP & Change Password
          </button>
        </form>
      </div>

      <hr style={{ margin: '30px 0', borderColor: '#ddd' }} />

      <button
        type="button"
        className="primary-btn"
        onClick={handleLogout}
        style={{ marginTop: '20px', width: '100%', backgroundColor: '#e74c3c' }}
      >
        Logout
      </button>
    </div>
  );

  const renderCompanySettings = () => (
    <div className="card">
      <h2>Company Settings</h2>
      <form className="form-grid" onSubmit={handleSaveAdminSettings}>
        <h3 style={{ marginTop: '20px', marginBottom: '10px', gridColumn: '1/-1' }}>Company Contact</h3>
        <div style={{ display: 'flex', gap: '8px', margin: '10px 0', gridColumn: '1/-1' }}>
          <select
            value={companyCountryCode}
            onChange={(e) => setCompanyCountryCode(e.target.value)}
            style={{
              width: '120px',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: '#f9f9f9',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            {countryCodes.map((item) => (
              <option key={item.code} value={item.code}>
                {item.country} +{item.code}
              </option>
            ))}
          </select>
          <input
            type="tel"
            placeholder="Phone Number"
            value={adminSettings.phone}
            onChange={(e) =>
              setAdminSettings({ ...adminSettings, phone: e.target.value })
            }
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>
        <input
          type="email"
          placeholder="Email"
          value={adminSettings.email}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, email: e.target.value })
          }
        />
        <textarea
          placeholder="Address"
          value={adminSettings.address}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, address: e.target.value })
          }
        />

        <h3 style={{ marginTop: '20px', marginBottom: '10px', gridColumn: '1/-1' }}>Social Media Links</h3>
        <input
          type="url"
          placeholder="Instagram URL"
          value={adminSettings.instagram || ''}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, instagram: e.target.value })
          }
        />
        <input
          type="url"
          placeholder="YouTube URL"
          value={adminSettings.youtube || ''}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, youtube: e.target.value })
          }
        />
        <input
          type="url"
          placeholder="X (Twitter) URL"
          value={adminSettings.x || ''}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, x: e.target.value })
          }
        />
        <input
          type="url"
          placeholder="LinkedIn URL"
          value={adminSettings.linkedin || ''}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, linkedin: e.target.value })
          }
        />
        <input
          type="url"
          placeholder="Facebook URL"
          value={adminSettings.facebook || ''}
          onChange={(e) =>
            setAdminSettings({ ...adminSettings, facebook: e.target.value })
          }
        />

        <button
          type="submit"
          className="primary-btn"
          style={{ gridColumn: '1/-1' }}
        >
          Save Company Settings
        </button>
      </form>
    </div>
  );

  // ============ MAIN RENDER ============
  return (
    <div className="admin-page">
      <aside className="sidebar">
        <h2>Kruviz Admin</h2>
        <ul>
          <li
            className={activeTab === 'brands' ? 'active' : ''}
            onClick={() => setActiveTab('brands')}
          >
            Brands
          </li>
          <li
            className={activeTab === 'banner' ? 'active' : ''}
            onClick={() => setActiveTab('banner')}
          >
            Banner
          </li>
          <li
            className={activeTab === 'categories' ? 'active' : ''}
            onClick={() => setActiveTab('categories')}
          >
            Categories
          </li>
          <li
            className={activeTab === 'products' ? 'active' : ''}
            onClick={() => setActiveTab('products')}
          >
            Products
          </li>
          <li
            className={activeTab === 'productList' ? 'active' : ''}
            onClick={() => setActiveTab('productList')}
          >
            Product List
          </li>
          <li
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </li>
          <li
            className={activeTab === 'settings' ? 'active' : ''}
            onClick={() => setActiveTab('settings')}
          >
            Company Settings
          </li>
        </ul>
      </aside>

      <main className="main-content">
        {activeTab === 'brands' && renderBrands()}
        {activeTab === 'banner' && renderBanner()}
        {activeTab === 'categories' && renderCategories()}
        {activeTab === 'products' && renderProductsForm()}
        {activeTab === 'productList' && renderProductsTable()}
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'settings' && renderCompanySettings()}
      </main>
    </div>
  );
};

export default Dashboard;