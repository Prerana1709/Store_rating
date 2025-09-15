import React, { useState, useEffect } from 'react';

const StoreOwnerDashboard = ({ currentUser, onLogout, onUpdatePassword }) => {
  const [activeTab, setActiveTab] = useState('ratings');
  const [storeData, setStoreData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Mock data initialization
  useEffect(() => {
    // Simulate API call to fetch store data and ratings
    const mockStoreData = {
      id: 1,
      name: "Fashion Hub",
      email: "support@fashionhub.com",
      address: "789 Style Rd, City, State",
      rating: 4.2,
      owner: currentUser.id
    };

    const mockRatings = [
      { 
        id: 1, 
        userId: 1, 
        userName: 'John Doe', 
        userEmail: 'john@example.com',
        rating: 5, 
        comment: 'Excellent store with great collection!',
        timestamp: '2023-05-15 14:30:22'
      },
      { 
        id: 2, 
        userId: 2, 
        userName: 'Jane Smith', 
        userEmail: 'jane@example.com',
        rating: 4, 
        comment: 'Good quality products but a bit pricey',
        timestamp: '2023-05-16 10:15:45'
      },
      { 
        id: 3, 
        userId: 3, 
        userName: 'Bob Johnson', 
        userEmail: 'bob@example.com',
        rating: 3, 
        comment: 'Average experience, could improve customer service',
        timestamp: '2023-05-17 16:45:30'
      },
      { 
        id: 4, 
        userId: 4, 
        userName: 'Alice Williams', 
        userEmail: 'alice@example.com',
        rating: 5, 
        comment: 'Love this store! Will definitely come back again',
        timestamp: '2023-05-18 11:20:15'
      },
      { 
        id: 5, 
        userId: 5, 
        userName: 'Charlie Brown', 
        userEmail: 'charlie@example.com',
        rating: 4, 
        comment: 'Nice variety of products, helpful staff',
        timestamp: '2023-05-19 09:40:55'
      }
    ];

    setStoreData(mockStoreData);
    setRatings(mockRatings);
  }, [currentUser.id]);

  // Calculate average rating (in a real app, this would come from the backend)
  const averageRating = ratings.length > 0 
    ? (ratings.reduce((sum, item) => sum + item.rating, 0) / ratings.length).toFixed(1)
    : 'No ratings yet';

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
    <div className="store-owner-dashboard">
      <header className="dashboard-header">
        <h1>Store Owner Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {currentUser.name}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'ratings' ? 'active' : ''} 
          onClick={() => setActiveTab('ratings')}
        >
          Store Ratings
        </button>
        <button 
          className={activeTab === 'profile' ? 'active' : ''} 
          onClick={() => setActiveTab('profile')}
        >
          My Profile
        </button>
      </nav>

      <div className="dashboard-content">
        {activeTab === 'ratings' && storeData && (
          <StoreRatings 
            store={storeData} 
            ratings={ratings} 
            averageRating={averageRating} 
          />
        )}

        {activeTab === 'profile' && (
          <StoreOwnerProfile 
            user={currentUser}
            store={storeData}
            passwordForm={passwordForm}
            onPasswordChange={setPasswordForm}
            onSubmitPassword={handlePasswordChange}
          />
        )}
      </div>
    </div>
  );
};

// Store Ratings Component
const StoreRatings = ({ store, ratings, averageRating }) => {
  return (
    <div className="store-ratings">
      <div className="store-header">
        <h2>{store.name}</h2>
        <p className="store-address">{store.address}</p>
        
        <div className="rating-summary">
          <div className="average-rating">
            <span className="rating-value">{averageRating}</span>
            <span className="rating-max">/5</span>
            <div className="rating-stars">
              {'★'.repeat(Math.round(parseFloat(averageRating) || 0))}
              {'☆'.repeat(5 - Math.round(parseFloat(averageRating) || 0))}
            </div>
            <span className="rating-count">({ratings.length} ratings)</span>
          </div>
        </div>
      </div>

      <div className="ratings-list">
        <h3>Customer Ratings</h3>
        
        {ratings.length > 0 ? (
          <div className="ratings-container">
            {ratings.map(rating => (
              <RatingCard key={rating.id} rating={rating} />
            ))}
          </div>
        ) : (
          <div className="no-ratings">
            <p>No ratings have been submitted for your store yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Rating Card Component
const RatingCard = ({ rating }) => {
  return (
    <div className="rating-card">
      <div className="rating-header">
        <div className="user-info">
          <h4>{rating.userName}</h4>
          <span className="user-email">{rating.userEmail}</span>
        </div>
        <div className="rating-value">
          <span className="stars">
            {'★'.repeat(rating.rating)}
            {'☆'.repeat(5 - rating.rating)}
          </span>
          <span className="numeric-rating">({rating.rating}/5)</span>
        </div>
      </div>
      
      {rating.comment && (
        <div className="rating-comment">
          <p>"{rating.comment}"</p>
        </div>
      )}
      
      <div className="rating-footer">
        <span className="timestamp">{new Date(rating.timestamp).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

// Store Owner Profile Component
const StoreOwnerProfile = ({ user, store, passwordForm, onPasswordChange, onSubmitPassword }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onPasswordChange({
      ...passwordForm,
      [name]: value
    });
  };

  return (
    <div className="store-owner-profile">
      <h2>My Profile</h2>
      
      <div className="profile-info">
        <div className="info-section">
          <h3>Personal Information</h3>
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

        {store && (
          <div className="info-section">
            <h3>Store Information</h3>
            <div className="info-item">
              <label>Store Name:</label>
              <span>{store.name}</span>
            </div>
            <div className="info-item">
              <label>Store Email:</label>
              <span>{store.email}</span>
            </div>
            <div className="info-item">
              <label>Store Address:</label>
              <span>{store.address}</span>
            </div>
            <div className="info-item">
              <label>Average Rating:</label>
              <span className="store-rating">
                {store.rating} 
                <span className="stars">
                  {'★'.repeat(Math.round(store.rating))}
                  {'☆'.repeat(5 - Math.round(store.rating))}
                </span>
              </span>
            </div>
          </div>
        )}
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

export default StoreOwnerDashboard;