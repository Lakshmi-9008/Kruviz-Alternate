import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Navbar.css';

const API_URL = 'http://localhost:5000/api';

const Navbar = ({ activeCategory, onSelectCategory, searchTerm, onSearchChange }) => {
  const [adminInfo, setAdminInfo] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // ============ FETCH CATEGORIES FROM API ============
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_URL}/categories`);
        console.log('Fetched categories:', response.data);
        setCategories(response.data || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // ============ EFFECTS ============
  useEffect(() => {
    // Check if user is logged in as admin
    const adminStatus = localStorage.getItem('isAdmin') === 'true';
    setIsAdmin(adminStatus);

    if (adminStatus) {
      try {
        const profile = JSON.parse(localStorage.getItem('kruviz_profile'));
        
        setAdminInfo({
          name: profile?.name || 'Admin',
          phone: profile?.mobile || 'N/A',
          email: profile?.email || 'N/A'
        });
      } catch (e) {
        console.error('Error loading admin info:', e);
      }
    }
  }, []);

  // ============ HANDLERS ============
  const handleCategoryClick = (categoryId) => {
    if (!onSelectCategory) return;
    console.log('Selected category ID:', categoryId);
    onSelectCategory(categoryId);
  };

  const handleGoToProfile = () => {
    navigate('/dashboard', { state: { activeTab: 'profile' } });
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/admin');
  };

  // ============ RENDER ============

  // Check if on dashboard page
  const isOnDashboard = location.pathname === '/dashboard';

  // Admin navbar (shown only when logged in as admin AND on dashboard page)
  if (isAdmin && isOnDashboard) {
    return (
      <nav className="navbar">
        <Link to="/" className="logo">
          KRUVIZ
        </Link>

        <div className="profile-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            className="profile-btn" 
            onClick={handleGoToProfile}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              color: 'white',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '30px',
              fontWeight: '600',
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.35)',
              letterSpacing: '0.3px'
            }}
            onMouseEnter={(e) => {
              e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
              e.target.style.transform = 'translateY(-3px) scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.35)';
              e.target.style.transform = 'translateY(0) scale(1)';
            }}
          >
            👤 {adminInfo?.name || 'Admin'}
          </button>

          <button 
            className="logout-btn"
            onClick={handleLogout}
            title="Logout"
            style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              border: 'none',
              color: 'white',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '10px',
              borderRadius: '50%',
              width: '45px',
              height: '45px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              boxShadow: '0 4px 15px rgba(245, 87, 108, 0.35)',
              minWidth: '45px'
            }}
            onMouseEnter={(e) => {
              e.target.style.boxShadow = '0 8px 25px rgba(245, 87, 108, 0.5)';
              e.target.style.transform = 'scale(1.15) rotate(10deg)';
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = '0 4px 15px rgba(245, 87, 108, 0.35)';
              e.target.style.transform = 'scale(1) rotate(0deg)';
            }}
          >
            ⏻
          </button>
        </div>
      </nav>
    );
  }

  // Regular navbar for all other pages (including home page, even if admin is logged in)
  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={() => handleCategoryClick('All')}>
        KRUVIZ
      </Link>

      <ul className="nav-links">
        <li
          className={activeCategory === 'All' ? 'active' : ''}
          onClick={() => handleCategoryClick('All')}
        >
          All Products
        </li>

        {/* DYNAMIC CATEGORIES FROM DATABASE */}
        {!loading && categories.length > 0 ? (
          categories.map((cat) => (
            <li
              key={cat.id}
              className={activeCategory === cat.id ? 'active' : ''}
              onClick={() => handleCategoryClick(cat.id)}
            >
              {cat.name}
            </li>
          ))
        ) : (
          // FALLBACK WHILE LOADING - Show hardcoded categories
          ['New Launch', 'Best Sellers', 'Accessories'].map((catName) => (
            <li
              key={catName}
              className={activeCategory === catName ? 'active' : ''}
              onClick={() => handleCategoryClick(catName)}
            >
              {catName}
            </li>
          ))
        )}

        <li onClick={() => document.querySelector('.footer')?.scrollIntoView({ behavior: 'smooth' })}>
          About Us
        </li>
      </ul>

      <div className="right-actions">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <Link to="/admin" className="admin-btn">
          Admin
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
