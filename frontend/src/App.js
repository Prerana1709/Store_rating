import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Import Components
import AdminDashboard from './components/SystemAdministrator';
import UserDashboard from './components/NormalUser';
import StoreOwnerDashboard from './components/StoreOwner';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);

  // Initialize mock data
  useEffect(() => {
    // Mock users data
    const mockUsers = [
      { 
        id: 1, 
        name: 'System Administrator', 
        email: 'admin@example.com', 
        password: 'Admin@123', 
        address: '123 Admin Street, Admin City', 
        role: 'admin' 
      },
      { 
        id: 2, 
        name: 'John Doe', 
        email: 'john@example.com', 
        password: 'User@123', 
        address: '456 User Avenue, User Town', 
        role: 'user', 
        ratings: [
          { storeId: 1, rating: 4 },
          { storeId: 2, rating: 5 }
        ] 
      },
      { 
        id: 3, 
        name: 'Jane Smith', 
        email: 'jane@example.com', 
        password: 'Store@123', 
        address: '789 Store Road, Store City', 
        role: 'store_owner', 
        storeId: 3,
        ratings: [] 
      },
      { 
        id: 4, 
        name: 'Alice Johnson', 
        email: 'alice@example.com', 
        password: 'User@456', 
        address: '321 Customer Lane, Buyer City', 
        role: 'user', 
        ratings: [
          { storeId: 1, rating: 3 },
          { storeId: 3, rating: 5 }
        ] 
      },
      { 
        id: 5, 
        name: 'Bob Williams', 
        email: 'bob@example.com', 
        password: 'Store@456', 
        address: '654 Business Blvd, Merchant City', 
        role: 'store_owner', 
        storeId: 5,
        ratings: [] 
      }
    ];

    // Mock stores data
    const mockStores = [
      { 
        id: 1, 
        name: 'Super Mart', 
        email: 'info@supermart.com', 
        address: '123 Shopping St, Retail City', 
        rating: 3.5,
        ownerId: null
      },
      { 
        id: 2, 
        name: 'Tech Gadgets', 
        email: 'contact@techgadgets.com', 
        address: '456 Electronics Ave, Tech Town', 
        rating: 4.7,
        ownerId: null
      },
      { 
        id: 3, 
        name: 'Fashion Hub', 
        email: 'support@fashionhub.com', 
        address: '789 Style Rd, Fashion City', 
        rating: 4.2,
        ownerId: 3
      },
      { 
        id: 4, 
        name: 'Home Essentials', 
        email: 'info@homeessentials.com', 
        address: '321 Comfort St, Home City', 
        rating: 4.5,
        ownerId: null
      },
      { 
        id: 5, 
        name: 'Sports World', 
        email: 'contact@sportsworld.com', 
        address: '654 Fitness Dr, Active City', 
        rating: 4.0,
        ownerId: 5
      }
    ];

    // Mock ratings data
    const mockRatings = [
      { id: 1, userId: 2, storeId: 1, rating: 4, timestamp: '2023-05-15 14:30:22' },
      { id: 2, userId: 2, storeId: 2, rating: 5, timestamp: '2023-05-16 10:15:45' },
      { id: 3, userId: 4, storeId: 1, rating: 3, timestamp: '2023-05-17 16:45:30' },
      { id: 4, userId: 4, storeId: 3, rating: 5, timestamp: '2023-05-18 11:20:15' }
    ];

    setUsers(mockUsers);
    setStores(mockStores);
    setRatings(mockRatings);
  }, []);

  // Handle user login
  const handleLogin = (email, password, role) => {
    const user = users.find(u => u.email === email && u.password === password && u.role === role);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  // Handle user registration
  const handleRegister = (userData, role) => {
    const newUser = {
      id: users.length + 1,
      ...userData,
      role: role,
      ratings: []
    };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  // Handle user logout
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Handle password update
  const handleUpdatePassword = (newPassword) => {
    if (currentUser) {
      const updatedUsers = users.map(user => 
        user.id === currentUser.id 
          ? { ...user, password: newPassword }
          : user
      );
      setUsers(updatedUsers);
      setCurrentUser({ ...currentUser, password: newPassword });
    }
  };

  // Handle adding a new user (admin only)
  const handleAddUser = (userData) => {
    const newUser = {
      id: users.length + 1,
      ...userData
    };
    setUsers([...users, newUser]);
  };

  // Handle adding a new store (admin only)
  const handleAddStore = (storeData) => {
    const newStore = {
      id: stores.length + 1,
      rating: 0,
      ...storeData
    };
    setStores([...stores, newStore]);
  };

  // Handle rating a store
  const handleRateStore = (storeId, rating) => {
    if (!currentUser) return;
    
    // Update user's ratings
    const userRatingIndex = currentUser.ratings.findIndex(r => r.storeId === storeId);
    let updatedRatings;
    
    if (userRatingIndex >= 0) {
      updatedRatings = currentUser.ratings.map(r => 
        r.storeId === storeId ? { ...r, rating } : r
      );
    } else {
      updatedRatings = [...currentUser.ratings, { storeId, rating }];
    }
    
    const updatedUser = { ...currentUser, ratings: updatedRatings };
    
    // Update users array
    const updatedUsers = users.map(user => 
      user.id === currentUser.id ? updatedUser : user
    );
    
    // Update store rating
    const storeRatings = updatedUsers.reduce((acc, user) => {
      if (user.ratings) {
        const userRating = user.ratings.find(r => r.storeId === storeId);
        if (userRating) acc.push(userRating.rating);
      }
      return acc;
    }, []);
    
    const averageRating = storeRatings.length > 0 
      ? storeRatings.reduce((sum, r) => sum + r, 0) / storeRatings.length
      : 0;
    
    const updatedStores = stores.map(store => 
      store.id === storeId 
        ? { ...store, rating: parseFloat(averageRating.toFixed(1)) }
        : store
    );
    
    // Update global ratings array
    const newRating = {
      id: ratings.length + 1,
      userId: currentUser.id,
      storeId,
      rating,
      timestamp: new Date().toISOString()
    };
    
    setCurrentUser(updatedUser);
    setUsers(updatedUsers);
    setStores(updatedStores);
    setRatings([...ratings, newRating]);
  };

  // Home Page Component
  const HomePage = ({ setCurrentView }) => {
    return (
      <div className="home-page">
        <header className="header">
          <div className="container">
            <h1>Store Rating Platform</h1>
            <p>Rate your favorite stores and help others discover the best shopping experiences</p>
            <button 
              className="cta-button"
              onClick={() => setCurrentView('login')}
            >
              Get Started
            </button>
          </div>
        </header>
  
        <section className="features">
          <div className="container">
            <h2>Why Use Our Platform?</h2>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">⭐</div>
                <h3>Rate Stores</h3>
                <p>Share your experiences by rating stores from 1 to 5 stars</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔍</div>
                <h3>Discover Quality</h3>
                <p>Find the best stores based on community ratings</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🏪</div>
                <h3>For Store Owners</h3>
                <p>Get valuable feedback and improve your business</p>
              </div>
            </div>
          </div>
        </section>
  
        <section className="how-it-works">
          <div className="container">
            <h2>How It Works</h2>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h3>Create an Account</h3>
                <p>Sign up as a user or store owner</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h3>Explore Stores</h3>
                <p>Browse through registered stores</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h3>Rate & Review</h3>
                <p>Share your experiences with the community</p>
              </div>
            </div>
          </div>
        </section>
  
        <footer className="footer">
          <div className="container">
            <p>&copy; 2023 Store Rating Platform. All rights reserved.</p>
          </div>
        </footer>
      </div>
    );
  };

  // Login Page Component
  const LoginPage = ({ setCurrentView, selectedRole, setSelectedRole }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      address: '',
      password: '',
      confirmPassword: ''
    });
  
    const handleRoleSelect = (role) => {
      setSelectedRole(role);
    };
  
    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData({
        ...formData,
        [name]: value
      });
    };
  
    const handleSubmit = (e) => {
      e.preventDefault();
      
      // Form validation
      if (!isLogin) {
        // Name validation
        if (formData.name.length < 20 || formData.name.length > 60) {
          alert('Name must be between 20 and 60 characters');
          return;
        }
        
        // Address validation
        if (formData.address.length > 400) {
          alert('Address must be less than 400 characters');
          return;
        }
        
        // Password validation
        const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/;
        if (!passwordRegex.test(formData.password)) {
          alert('Password must be 8-16 characters with at least one uppercase letter and one special character');
          return;
        }
        
        if (formData.password !== formData.confirmPassword) {
          alert("Passwords don't match");
          return;
        }
      }
      
      // Map role selection to actual role values
      let roleValue = selectedRole;
      if (selectedRole === 'owner') roleValue = 'store_owner';
      if (selectedRole === 'admin') roleValue = 'admin';
      if (selectedRole === 'user') roleValue = 'user';
      
      if (isLogin) {
        // Handle login
        const success = handleLogin(formData.email, formData.password, roleValue);
        if (!success) {
          alert('Invalid credentials or role mismatch');
        }
      } else {
        // Handle registration
        const success = handleRegister(formData, roleValue);
        if (!success) {
          alert('Registration failed');
        }
      }
    };
  
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-header">
            <h1>{isLogin ? 'Login' : 'Register'} as {selectedRole === 'admin' ? 'System Administrator' : selectedRole === 'owner' ? 'Store Owner' : 'Normal User'}</h1>
            <p>Access your account to start rating stores</p>
          </div>
  
          {!selectedRole ? (
            <div className="role-selection">
              <h2>Select Your Role</h2>
              <div className="role-cards">
                <div 
                  className={`role-card ${selectedRole === 'admin' ? 'selected' : ''}`}
                  onClick={() => handleRoleSelect('admin')}
                >
                  <div className="role-icon">👨‍💼</div>
                  <h3>System Administrator</h3>
                  <p>Manage users, stores, and platform settings</p>
                </div>
                <div 
                  className={`role-card ${selectedRole === 'user' ? 'selected' : ''}`}
                  onClick={() => handleRoleSelect('user')}
                >
                  <div className="role-icon">👤</div>
                  <h3>Normal User</h3>
                  <p>Browse and rate stores on the platform</p>
                </div>
                <div 
                  className={`role-card ${selectedRole === 'owner' ? 'selected' : ''}`}
                  onClick={() => handleRoleSelect('owner')}
                >
                  <div className="role-icon">🏪</div>
                  <h3>Store Owner</h3>
                  <p>Manage your store and view ratings</p>
                </div>
              </div>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      minLength={20}
                      maxLength={60}
                    />
                    <small>Must be between 20-60 characters</small>
                  </div>
                  <div className="form-group">
                    <label htmlFor="address">Address</label>
                    <textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      maxLength={400}
                    />
                    <small>Maximum 400 characters</small>
                  </div>
                </>
              )}
              
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={8}
                  maxLength={16}
                />
                <small>8-16 characters with uppercase and special character</small>
              </div>
              
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              )}
              
              <button type="submit" className="submit-button">
                {isLogin ? 'Login' : 'Register'}
              </button>
              
              <div className="form-footer">
                <p>
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <span 
                    className="auth-toggle"
                    onClick={() => setIsLogin(!isLogin)}
                  >
                    {isLogin ? 'Register' : 'Login'}
                  </span>
                </p>
                <span 
                  className="back-to-home"
                  onClick={() => selectedRole ? setSelectedRole('') : setCurrentView('home')}
                >
                  {selectedRole ? 'Change Role' : 'Back to Home'}
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  };

  // State for the simple view navigation (for non-routed version)
  const [currentView, setCurrentView] = useState('home');
  const [selectedRole, setSelectedRole] = useState('');

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/" 
            element={
              currentUser ? 
                <Navigate to={`/${currentUser.role === 'admin' ? 'admin' : currentUser.role === 'store_owner' ? 'store-owner' : 'user'}`} /> : 
                <HomePage setCurrentView={setCurrentView} />
            } 
          />
          <Route 
            path="/login" 
            element={
              currentUser ? 
                <Navigate to={`/${currentUser.role === 'admin' ? 'admin' : currentUser.role === 'store_owner' ? 'store-owner' : 'user'}`} /> : 
                <LoginPage 
                  setCurrentView={setCurrentView} 
                  selectedRole={selectedRole} 
                  setSelectedRole={setSelectedRole}
                />
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/admin/*" 
            element={
              currentUser && currentUser.role === 'admin' ? 
                <AdminDashboard 
                  currentUser={currentUser} 
                  users={users} 
                  stores={stores} 
                  ratings={ratings}
                  onLogout={handleLogout}
                  onAddUser={handleAddUser}
                  onAddStore={handleAddStore}
                /> : 
                <Navigate to="/login" />
            } 
          />
          <Route 
            path="/user/*" 
            element={
              currentUser && currentUser.role === 'user' ? 
                <UserDashboard 
                  currentUser={currentUser} 
                  stores={stores}
                  onLogout={handleLogout}
                  onUpdatePassword={handleUpdatePassword}
                  onRateStore={handleRateStore}
                /> : 
                <Navigate to="/login" />
            } 
          />
          <Route 
            path="/store-owner/*" 
            element={
              currentUser && currentUser.role === 'store_owner' ? 
                <StoreOwnerDashboard 
                  currentUser={currentUser} 
                  stores={stores}
                  ratings={ratings}
                  onLogout={handleLogout}
                  onUpdatePassword={handleUpdatePassword}
                /> : 
                <Navigate to="/login" />
            } 
          />
          
          {/* Catch all route - redirect to home */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;