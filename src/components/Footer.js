// src/components/Footer.js
import React, { useState, useEffect } from 'react';
import './Footer.css';

const Footer = () => {
  const [adminSettings, setAdminSettings] = useState({
    countryCode: '+91',
    phone: '',
    email: '',
    address: '',
    instagram: '',
    youtube: '',
    x: '',
    linkedin: '',
    facebook: ''
  });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('kruviz_admin_settings'));
    if (saved) {
      setAdminSettings({
        countryCode: saved.countryCode || '+91',
        phone: saved.phone || '',
        email: saved.email || '',
        address: saved.address || '',
        instagram: saved.instagram || '',
        youtube: saved.youtube || '',
        x: saved.x || '',
        linkedin: saved.linkedin || '',
        facebook: saved.facebook || ''
      });
    }
  }, []);

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-section">
          <h3>Company</h3>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/history">Our History</a></li>
            <li><a href="/brands">Our Brands</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Follow</h3>
          <div className="social-links">
            <a href={adminSettings.instagram || '#'} target="_blank" rel="noreferrer">Instagram</a>
            <a href={adminSettings.youtube || '#'} target="_blank" rel="noreferrer">YouTube</a>
            <a href={adminSettings.linkedin || '#'} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={adminSettings.facebook || '#'} target="_blank" rel="noreferrer">Facebook</a>
            <a href={adminSettings.x || '#'} target="_blank" rel="noreferrer">X</a>
          </div>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <div className="contact-info">
            <p>📞 {adminSettings.countryCode} {adminSettings.phone || 'Set phone in Admin Settings'}</p>
            <p>✉️ {adminSettings.email || 'Set email in Admin Settings'}</p>
            <p>📍 {adminSettings.address || 'Set address in Admin Settings'}</p>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <div className="legal-links">
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/security">Security</a>
          </div>
          <div className="company-info">
            <span>© 2025 Kruviz Gifts. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
