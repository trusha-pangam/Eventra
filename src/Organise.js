import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Organise.css';

const OrganiseEvent = () => {
  const { id } = useParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Scroll to top on component mount
  useEffect(() => {
    window.scrollTo(0, 0);
    // Check if user is logged in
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
  }, [id]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    mapUrl: '',
    category: '',
    price: '',
    isFree: false,
    image: null,
    previewImage: null, 
    visibility: 'public',
    capacity: ''
  });

  const categories = ['Music', 'Technology', 'Food', 'Art', 'Sports', 'Business'];
  const visibilityOptions = [
  { value: 'public', label: 'Public (Visible to everyone)' },
  { value: 'private', label: 'Private (Only visible to invited guests)' }
];


  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        image: file,
        previewImage: file ? URL.createObjectURL(file) : null
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const storedUser = localStorage.getItem('user');
      const userData = JSON.parse(storedUser);
      
      const formDataToSend = new FormData();
      formDataToSend.append('organizerId', userData.id);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('date', formData.date);
      formDataToSend.append('time', formData.time);
      formDataToSend.append('price', formData.isFree ? 0 : parseFloat(formData.price) || 0);
      formDataToSend.append('visibility', formData.visibility);
      formDataToSend.append('capacity', parseInt(formData.capacity));
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      const response = await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        body: formDataToSend
      });
      
      if (response.ok) {
        alert('Event created successfully!');
        window.location.href = '/events';
      } else {
        const errorData = await response.json();
        alert('Error creating event: ' + errorData.error);
      }
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Error creating event. Please try again.');
    }
  };

  // Redirect to signup if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="organise-event-page">
        <nav className="navbar">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link to="/" className="navbar-brand">EventPro</Link>
            <div className="navbar-links">
              <Link to="/">Home</Link>
              <Link to="/events">Events</Link>
              <Link to="/login" className="auth-link">Login</Link>
              <Link to="/signup" className="auth-link signup">Sign Up</Link>
            </div>
          </div>
        </nav>
        <main className="main-content">
          <section className="organise-section">
            <div className="container">
              <div className="auth-required-message">
                <h2>Authentication Required</h2>
                <p>You need to be logged in to organize events.</p>
                <div className="auth-buttons">
                  <Link to="/login" className="btn btn-primary">Login</Link>
                  <Link to="/signup" className="btn btn-secondary">Sign Up</Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="organise-event-page">
      <nav className="navbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" className="navbar-brand">EventPro</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
            <Link to="/organise">Organise</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <section className="organise-section">
          <div className="container">
            <h2 className="section-title">Organise Your Event</h2>
            
            <div className="event-form-container">
              <form onSubmit={handleSubmit} className="event-form">
                <div className="form-group">
                  <label htmlFor="title">Event Title</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    minLength="3"
                    maxLength="100"
                    title="Title should be between 3-100 characters"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    minLength="10"
                    maxLength="500"
                    title="Description should be between 10-500 characters"
                    required
                    rows="5"
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="date">Date</label>
                    <input
                      type="date"
                      id="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="time">Time</label>
                    <input
                      type="time"
                      id="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="location">Location</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      minLength="3"
                      title="Please enter a valid location"
                      required
                    />
                </div>
                <div className="form-group">
                  <label htmlFor="mapUrl">Google Maps Link (optional)</label>
                  <input
                    type="url"
                    id="mapUrl"
                    name="mapUrl"
                    placeholder="https://www.google.com/maps/place/... or https://goo.gl/maps/..."
                    value={formData.mapUrl}
                    onChange={handleChange}
                  />
                  {formData.mapUrl && (
                    <a
                      href={formData.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ width: 'fit-content' }}
                    >
                      Preview Map
                    </a>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="visibility">Event Visibility</label>
                  <select
                    id="visibility"
                    name="visibility"
                    value={formData.visibility}
                    onChange={handleChange}
                    required
                  >
                    {visibilityOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="category">Category</label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="price">Ticket Price ($)</label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0"
                      max="10000"
                      step="0.5"
                      title="Price should be between 0-10000"
                      disabled={formData.isFree}
                    />
                    <div className="checkbox-group" style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '10px' }}>
                      <input
                        type="checkbox"
                        id="isFree"
                        name="isFree"
                        checked={formData.isFree}
                        onChange={handleChange}
                        style={{ margin: 0, width: 'auto' }}
                      />
                      <label htmlFor="isFree" style={{ margin: 0, cursor: 'pointer' }}>Free Event</label>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="capacity">Event Capacity</label>
                    <input
                      type="number"
                      id="capacity"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleChange}
                      min="1"
                      max="10000"
                      title="Capacity should be between 1-10000"
                      required
                      placeholder="Maximum number of attendees"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="image">Event Image</label>
                  <input
                    type="file"
                    id="image"
                    name="image"
                    accept="image/*"
                    onChange={handleChange}
                  />
                  {formData.previewImage && (
                    <div className="image-preview">
                      <img src={formData.previewImage} alt="Event preview" />
                    </div>
                  )}
                </div>
                
                <button type="submit" className="btn btn-primary">Publish Event</button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-container">
            <div className="footer-column">
              <h3 className="footer-title">EventPro</h3>
              <p>Your gateway to amazing events</p>
            </div>

            <div className="footer-column">
              <h3 className="footer-title">Quick Links</h3>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/events">Events</Link></li>
                <li><Link to="/create">Create</Link></li>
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

            <div className="footer-column">
              <h3 className="footer-title">Newsletter</h3>
              <form className="newsletter-form">
                <input 
                  type="email" 
                  className="newsletter-input" 
                  placeholder="Email address"
                  required
                />
                <button type="submit" className="newsletter-btn">
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="container">
              <div className="footer-bottom-content">
                <p className="copyright">
                  © {new Date().getFullYear()} EventPro. All rights reserved.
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

export default OrganiseEvent;