import axios from 'axios';
import React, { useState, useEffect } from 'react';
import './Home.css';

const API_URL = 'http://localhost:5000/api';

const Home = ({
  activeCategoryProp = 'All',
  searchTerm = ''
}) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(activeCategoryProp);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [banner, setBanner] = useState({
    imageUrl:
      'https://images.unsplash.com/photo-1549465220-1d8c9d9c6703?q=80&w=2070',
    title: 'KRUVIZ',
    subtitle: 'The Ultimate Destination for Luxury Gifts'
  });

  useEffect(() => {
    setActiveCategory(activeCategoryProp);
  }, [activeCategoryProp]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [productsRes, bannersRes, categoriesRes] = await Promise.all([
          axios.get(`${API_URL}/products`),
          axios.get(`${API_URL}/banners`),
          axios.get(`${API_URL}/categories`)
        ]);

        console.log('Loaded products from API:', productsRes.data);
        console.log('Loaded banners from API:', bannersRes.data);
        console.log('Loaded categories from API:', categoriesRes.data);

        setProducts(productsRes.data || []);
        setCategories(categoriesRes.data || []);

        if (bannersRes.data && bannersRes.data.length > 0) {
          setBanner(bannersRes.data[0]);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching from API:', error);
        setError('Failed to load data');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === 'All' || 
      p.categoryId === activeCategory || 
      p.category === activeCategory;

    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      term === '' ||
      p.name?.toLowerCase().includes(term) ||
      p.tags?.toLowerCase().includes(term) ||
      p.description?.toLowerCase().includes(term);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="home-page">
      <header
        className="hero"
        style={{
          backgroundImage: `linear-gradient(rgba(18, 27, 80, 0.6), rgba(24, 39, 80, 0.6)), url(${banner.imageUrl})`
        }}
      >
        <div className="hero-content">
          <h1>{banner.title}</h1>
          <p>{banner.subtitle}</p>
        </div>
      </header>

      <div className="category-tabs">
        <button
          className={activeCategory === 'All' ? 'tab active' : 'tab'}
          onClick={() => setActiveCategory('All')}
        >
          All
        </button>
        {categories.length > 0 ? (
          categories.map((cat) => (
            <button
              key={cat.id}
              className={activeCategory === cat.id ? 'tab active' : 'tab'}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))
        ) : (
          ['New Launch', 'Best Sellers', 'Accessories', 'Shop by Collection'].map(
            (cat) => (
              <button
                key={cat}
                className={activeCategory === cat ? 'tab active' : 'tab'}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            )
          )
        )}
      </div>

      {error && (
        <div style={{ padding: '20px', color: 'red', textAlign: 'center' }}>
          {error}
        </div>
      )}

      {loading && (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <p>Loading products...</p>
        </div>
      )}

      {!loading && (
        <section className="showroom-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((item) => {
              const isOutOfStock =
                item.status === 'out_of_stock' ||
                item.status === 'outofstock';

              return (
                <div className="product-card" key={item.id}>
                  {isOutOfStock && (
                    <div className="out-of-stock-badge">
                      <span className="out-of-stock-text">Out of Stock</span>
                    </div>
                  )}

                  <div className="image-wrapper">
                    <img
                      src={item.imageFront || item.imageTop || item.imageZoom}
                      alt={item.name}
                    />
                    <div className="category-badge">{item.category}</div>
                  </div>
                  <div className="product-info">
                    <h3>{item.name}</h3>
                    <p className="sub-cat">{item.subCategory}</p>
                    <p className="description">{item.description}</p>
                    <button
                      className="view-detail"
                      disabled={isOutOfStock}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-products">
              <p>Our new collection is arriving soon. Stay tuned!</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Home;
