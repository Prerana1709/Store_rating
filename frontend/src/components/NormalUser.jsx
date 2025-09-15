import React, { useState, useEffect } from 'react';

const UserDashboard = ({ currentUser, onLogout, onUpdatePassword }) => {
  const [activeTab, setActiveTab] = useState('stores');
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Mock data initialization
  useEffect(() => {
    // Simulate API call to fetch stores
    const mockStores = [
      { 
        id: 1, 
        name: 'Super Mart', 
        email: 'info@supermart.com', 
        address: '123 Shopping St, City, State', 
        rating: 4.2,
        userRating: 4 // Example of user's previous rating
      },
      { 
        id: 2, 
        name: 'Tech Gadgets', 
        email: 'contact@techgadgets.com', 
        address: '456 Electronics Ave, City, State', 
        rating: 4.7,
        userRating: null // User hasn't rated this store yet
      },
      { 
        id: 3, 
        name: 'Fashion Hub', 
        email: 'support@fashionhub.com', 
        address: '789 Style Rd, City, State', 
        rating: 4.0,
        userRating: 5
      },
      { 
        id: 4, 
        name: 'Home Essentials', 
        email: 'info@homeessentials.com', 
        address: '321 Comfort St, City, State', 
        rating: 4.5,
        userRating: 3
      },
      { 
        id: 5, 
        name: 'Sports World', 
        email: 'contact@sportsworld.com', 
        address: '654 Fitness Dr, City, State', 
        rating: 4.3,
        userRating: null
      }
    ];

    setStores(mockStores);
  }, []);

  // Filter stores based on search term
  const filteredStores = stores.filter(store => {
    const searchLower = searchTerm.toLowerCase();
    return (
      store.name.toLowerCase().includes(searchLower) ||
      store.address.toLowerCase().includes(searchLower)
    );
  });

  // Handle rating submission
  const handleRateStore = (storeId, rating) => {
    const updatedStores = stores.map(store => {
      if (store.id === storeId) {
        return {
          ...store,
          userRating: rating
        };
      }
      return store;
    });
    
    setStores(updatedStores);
    // In a real app, you would send this to your backend
    console.log(`Rated store ${storeId} with ${rating} stars`);
  };

  // Handle password change
  const handlePasswordChange = (e) => {
    e.preventDefault();
    
    // Validate passwords
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords don't match");
      return;
    }
    
    // Validate password requirements
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/;
    if (!passwordRegex.test(passwordForm.newPassword)) {
      alert('Password must be 8-16 characters with at least one uppercase letter and one special character');
      return;
    }
    
    // In a real app, verify current password with backend first
    onUpdatePassword(passwordForm.newPassword);
    
    // Reset form
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    
    alert('Password updated successfully!');
  };

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <h1>User Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {currentUser.name}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'stores' ? 'active' : ''} 
          onClick={() => setActiveTab('stores')}
        >
          Browse Stores
        </button>
        <button 
          className={activeTab === 'profile' ? 'active' : ''} 
          onClick={() => setActiveTab('profile')}
        >
          My Profile
        </button>
      </nav>

      <div className="dashboard-content">
        {activeTab === 'stores' && (
          <StoreListing 
            stores={filteredStores} 
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onRateStore={handleRateStore}
          />
        )}

        {activeTab === 'profile' && (
          <UserProfile 
            user={currentUser}
            passwordForm={passwordForm}
            onPasswordChange={setPasswordForm}
            onSubmitPassword={handlePasswordChange}
          />
        )}
      </div>
    </div>
  );
};

// Store Listing Component
const StoreListing = ({ stores, searchTerm, onSearchChange, onRateStore }) => {
  return (
    <div className="store-listing">
      <h2>Browse Stores</h2>
      
      <div className="search-section">
        <input
          type="text"
          placeholder="Search stores by name or address"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="stores-grid">
        {stores.length > 0 ? (
          stores.map(store => (
            <StoreCard 
              key={store.id} 
              store={store} 
              onRate={onRateStore} 
            />
          ))
        ) : (
          <div className="no-results">
            <p>No stores found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Store Card Component
const StoreCard = ({ store, onRate }) => {
  const [selectedRating, setSelectedRating] = useState(store.userRating || 0);
  const [isRating, setIsRating] = useState(false);

  const handleRatingClick = (rating) => {
    setSelectedRating(rating);
    setIsRating(true);
  };

  const submitRating = () => {
    if (selectedRating > 0) {
      onRate(store.id, selectedRating);
      setIsRating(false);
    }
  };

  const cancelRating = () => {
    setSelectedRating(store.userRating || 0);
    setIsRating(false);
  };

  return (
    <div className="store-card">
      <div className="store-info">
        <h3>{store.name}</h3>
        <p className="store-address">{store.address}</p>
        <div className="rating-section">
          <div className="overall-rating">
            <span>Overall Rating: </span>
            <span className="rating-stars">
              {'★'.repeat(Math.round(store.rating))}
              {'☆'.repeat(5 - Math.round(store.rating))}
            </span>
            <span className="rating-value">({store.rating.toFixed(1)})</span>
          </div>
          <div className="user-rating">
            <span>Your Rating: </span>
            {store.userRating ? (
              <span className="rating-stars">
                {'★'.repeat(store.userRating)}
                {'☆'.repeat(5 - store.userRating)}
              </span>
            ) : (
              <span>Not rated yet</span>
            )}
          </div>
        </div>
      </div>

      <div className="rating-actions">
        {!isRating ? (
          <button 
            onClick={() => setIsRating(true)}
            className="rate-btn"
          >
            {store.userRating ? 'Modify Rating' : 'Rate This Store'}
          </button>
        ) : (
          <div className="rating-controls">
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= selectedRating ? 'star selected' : 'star'}
                  onClick={() => handleRatingClick(star)}
                >
                  {star <= selectedRating ? '★' : '☆'}
                </span>
              ))}
            </div>
            <div className="rating-buttons">
              <button 
                onClick={submitRating}
                disabled={selectedRating === 0}
                className="submit-rating-btn"
              >
                Submit
              </button>
              <button 
                onClick={cancelRating}
                className="cancel-rating-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// User Profile Component
const UserProfile = ({ user, passwordForm, onPasswordChange, onSubmitPassword }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onPasswordChange({
      ...passwordForm,
      [name]: value
    });
  };

  return (
    <div className="user-profile">
      <h2>My Profile</h2>
      
      <div className="profile-info">
        <div className="info-item">
          <label>Name:</label>
          <span>{user.name}</span>
        </div>
        <div className="info-item">
          <label>Email:</label>
          <span>{user.email}</span>
        </div>
        <div className="info-item">
          <label>Address:</label>
          <span>{user.address}</span>
        </div>
      </div>

      <div className="password-section">
        <h3>Change Password</h3>
        <form onSubmit={onSubmitPassword} className="password-form">
          <div className="form-group">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={handleInputChange}
              required
              minLength={8}
              maxLength={16}
            />
            <small>8-16 characters with uppercase and special character</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={passwordForm.confirmPassword}
              onChange={handleInputChange}
              required
            />
          </div>

          <button type="submit" className="update-password-btn">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserDashboard;