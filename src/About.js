import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const About = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.isLoggedIn) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  return (
    <div className="homepage">
      <nav className="navbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" className="navbar-brand">Eventra</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
            <Link to="/about">About</Link>
            {isAuthenticated ? (
              <>
                <Link to="/organise">Organise</Link>
                <Link to="/profile">Profile</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="auth-link">Login</Link>
                <Link to="/signup" className="auth-link signup">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="main-content" style={{ padding: '80px 0', minHeight: '60vh' }}>
        <section className="contact-section">
          <div className="container">
            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
              <h2 className="section-title">Contact Us</h2>
              <div className="contact-card" style={{ 
                background: 'white', 
                padding: '40px', 
                borderRadius: '10px', 
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                marginBottom: '40px'
              }}>
                <div className="contact-info">
                  <div className="contact-item" style={{ marginBottom: '20px' }}>
                    <span className="contact-icon" style={{ fontSize: '24px', marginRight: '10px' }}>✉️</span>
                    <span style={{ fontSize: '18px' }}>info@eventpro.com</span>
                  </div>
                  <div className="contact-item" style={{ marginBottom: '20px' }}>
                    <span className="contact-icon" style={{ fontSize: '24px', marginRight: '10px' }}>📞</span>
                    <span style={{ fontSize: '18px' }}>(555) 123-4567</span>
                  </div>
                  <div className="contact-item">
                    <span className="contact-icon" style={{ fontSize: '24px', marginRight: '10px' }}>📍</span>
                    <span style={{ fontSize: '18px' }}>123 Event Street, City, State 12345</span>
                  </div>
                </div>
              </div>
              <Link to="/" className="btn btn-primary">Back to Home</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-container">
            <div className="footer-column">
              <h3 className="footer-title">Eventra</h3>
              <p>Your gateway to amazing events</p>
            </div>
            <div className="footer-column">
              <h3 className="footer-title">Quick Links</h3>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/events">Events</Link></li>
                <li><Link to="/organise">Create</Link></li>
                <li><Link to="/about">About</Link></li>
              </ul>
            </div>
            <div className="footer-column">
              <h3 className="footer-title">Contact Us</h3>
              <div className="contact-info">
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <span>info@eventpro.com</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>(555) 123-4567</span>
                </div>
              </div>
            </div>

          </div>
          <div className="footer-bottom">
            <div className="container">
              <div className="footer-bottom-content">
                <p className="copyright">
                  © {new Date().getFullYear()} Eventra. All rights reserved.
                </p>
                <div className="legal-links">
                  <Link to="/privacy">Privacy</Link>
                  <Link to="/terms">Terms</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;