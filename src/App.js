// src/App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';

function App() {
  // ✅ Global state for category filtering
  const [activeCategory, setActiveCategory] = useState('All');
  
  // ✅ Global state for search term
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ Handler to update category when navbar is clicked
  const handleSelectCategory = (categoryId) => {
    console.log('App received category ID:', categoryId);
    setActiveCategory(categoryId);
  };

  // ✅ Handler to update search term
  const handleSearchChange = (term) => {
    console.log('App received search term:', term);
    setSearchTerm(term);
  };

  return (
    <Router>
      {/* ✅ Navbar with all necessary props */}
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
      />

      {/* ✅ Main content wrapper for proper footer spacing */}
      <div className="app-content">
        {/* ✅ Page routes */}
        <Routes>
          <Route
            path="/"
            element={
              <Home
                activeCategoryProp={activeCategory}
                searchTerm={searchTerm}
              />
            }
          />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>

      {/* ✅ Footer on ALL pages */}
      <Footer />
    </Router>
  );
}

export default App;
