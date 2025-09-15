import React, { useState, useEffect } from 'react';

const AdminDashboard = ({ currentUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: ''
  });

  // Mock data initialization
  useEffect(() => {
    // Simulate API call to fetch data
    const mockUsers = [
      { id: 1, name: 'John Doe', email: 'john@example.com', address: '123 Main St, City, State', role: 'user' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', address: '456 Oak Ave, City, State', role: 'admin' },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', address: '789 Pine Rd, City, State', role: 'store_owner', storeRating: 4.5 },
      { id: 4, name: 'Alice Williams', email: 'alice@example.com', address: '321 Elm St, City, State', role: 'user' },
      { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', address: '654 Maple Dr, City, State', role: 'store_owner', storeRating: 3.8 }
    ];

    const mockStores = [
      { id: 1, name: 'Super Mart', email: 'info@supermart.com', address: '123 Shopping St, City, State', rating: 4.2 },
      { id: 2, name: 'Tech Gadgets', email: 'contact@techgadgets.com', address: '456 Electronics Ave, City, State', rating: 4.7 },
      { id: 3, name: 'Fashion Hub', email: 'support@fashionhub.com', address: '789 Style Rd, City, State', rating: 4.0 },
      { id: 4, name: 'Home Essentials', email: 'info@homeessentials.com', address: '321 Comfort St, City, State', rating: 4.5 },
      { id: 5, name: 'Sports World', email: 'contact@sportsworld.com', address: '654 Fitness Dr, City, State', rating: 4.3 }
    ];

    const mockRatings = [
      { id: 1, userId: 1, storeId: 1, rating: 4, timestamp: '2023-05-15' },
      { id: 2, userId: 1, storeId: 2, rating: 5, timestamp: '2023-05-16' },
      { id: 3, userId: 2, storeId: 1, rating: 3, timestamp: '2023-05-17' },
      { id: 4, userId: 3, storeId: 3, rating: 4, timestamp: '2023-05-18' },
      { id: 5, userId: 4, storeId: 4, rating: 5, timestamp: '2023-05-19' },
      { id: 6, userId: 5, storeId: 5, rating: 4, timestamp: '2023-05-20' }
    ];

    setUsers(mockUsers);
    setStores(mockStores);
    setRatings(mockRatings);
  }, []);

  // Statistics calculation
  const stats = {
    totalUsers: users.length,
    totalStores: stores.length,
    totalRatings: ratings.length
  };

  // Filtered data based on filters
  const filteredUsers = users.filter(user => {
    return (
      user.name.toLowerCase().includes(filters.name.toLowerCase()) &&
      user.email.toLowerCase().includes(filters.email.toLowerCase()) &&
      user.address.toLowerCase().includes(filters.address.toLowerCase()) &&
      (filters.role === '' || user.role === filters.role)
    );
  });

  const filteredStores = stores.filter(store => {
    return (
      store.name.toLowerCase().includes(filters.name.toLowerCase()) &&
      store.email.toLowerCase().includes(filters.email.toLowerCase()) &&
      store.address.toLowerCase().includes(filters.address.toLowerCase())
    );
  });

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters({
      ...filters,
      [filterType]: value
    });
  };

  // Add new user
  const addNewUser = (userData) => {
    const newUser = {
      id: users.length + 1,
      ...userData
    };
    setUsers([...users, newUser]);
  };

  // Add new store
  const addNewStore = (storeData) => {
    const newStore = {
      id: stores.length + 1,
      rating: 0,
      ...storeData
    };
    setStores([...stores, newStore]);
  };

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <h1>System Administrator Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {currentUser.name}</span>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'dashboard' ? 'active' : ''} 
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={activeTab === 'users' ? 'active' : ''} 
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button 
          className={activeTab === 'stores' ? 'active' : ''} 
          onClick={() => setActiveTab('stores')}
        >
          Stores
        </button>
        <button 
          className={activeTab === 'addUser' ? 'active' : ''} 
          onClick={() => setActiveTab('addUser')}
        >
          Add User
        </button>
        <button 
          className={activeTab === 'addStore' ? 'active' : ''} 
          onClick={() => setActiveTab('addStore')}
        >
          Add Store
        </button>
      </nav>

      <div className="dashboard-content">
        {activeTab === 'dashboard' && (
          <DashboardStats stats={stats} />
        )}

        {activeTab === 'users' && (
          <UserManagement 
            users={filteredUsers} 
            filters={filters} 
            onFilterChange={handleFilterChange} 
          />
        )}

        {activeTab === 'stores' && (
          <StoreManagement 
            stores={filteredStores} 
            filters={filters} 
            onFilterChange={handleFilterChange} 
          />
        )}

        {activeTab === 'addUser' && (
          <AddUserForm onAddUser={addNewUser} onCancel={() => setActiveTab('users')} />
        )}

        {activeTab === 'addStore' && (
          <AddStoreForm onAddStore={addNewStore} onCancel={() => setActiveTab('stores')} />
        )}
      </div>
    </div>
  );
};

// Dashboard Statistics Component
const DashboardStats = ({ stats }) => {
  return (
    <div className="stats-container">
      <h2>Platform Overview</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Stores</h3>
          <p className="stat-number">{stats.totalStores}</p>
        </div>
        <div className="stat-card">
          <h3>Total Ratings</h3>
          <p className="stat-number">{stats.totalRatings}</p>
        </div>
      </div>
    </div>
  );
};

// User Management Component
const UserManagement = ({ users, filters, onFilterChange }) => {
  return (
    <div className="management-container">
      <h2>User Management</h2>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Filter by name"
          value={filters.name}
          onChange={(e) => onFilterChange('name', e.target.value)}
        />
        <input
          type="text"
          placeholder="Filter by email"
          value={filters.email}
          onChange={(e) => onFilterChange('email', e.target.value)}
        />
        <input
          type="text"
          placeholder="Filter by address"
          value={filters.address}
          onChange={(e) => onFilterChange('address', e.target.value)}
        />
        <select
          value={filters.role}
          onChange={(e) => onFilterChange('role', e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Role</th>
              <th>Store Rating (if Owner)</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.address}</td>
                <td>{user.role}</td>
                <td>{user.storeRating || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Store Management Component
const StoreManagement = ({ stores, filters, onFilterChange }) => {
  return (
    <div className="management-container">
      <h2>Store Management</h2>
      
      <div className="filters">
        <input
          type="text"
          placeholder="Filter by name"
          value={filters.name}
          onChange={(e) => onFilterChange('name', e.target.value)}
        />
        <input
          type="text"
          placeholder="Filter by email"
          value={filters.email}
          onChange={(e) => onFilterChange('email', e.target.value)}
        />
        <input
          type="text"
          placeholder="Filter by address"
          value={filters.address}
          onChange={(e) => onFilterChange('address', e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(store => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.email}</td>
                <td>{store.address}</td>
                <td>{store.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Add User Form Component
const AddUserForm = ({ onAddUser, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddUser(formData);
    // Reset form
    setFormData({
      name: '',
      email: '',
      password: '',
      address: '',
      role: 'user'
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="form-container">
      <h2>Add New User</h2>
      <form onSubmit={handleSubmit} className="data-form">
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            minLength={20}
            maxLength={60}
          />
          <small>Must be between 20-60 characters</small>
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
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
            onChange={handleChange}
            required
            minLength={8}
            maxLength={16}
          />
          <small>8-16 characters with uppercase and special character</small>
        </div>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            maxLength={400}
          />
          <small>Maximum 400 characters</small>
        </div>

        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
          >
            <option value="user">Normal User</option>
            <option value="admin">Admin</option>
            <option value="store_owner">Store Owner</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Add User</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

// Add Store Form Component
const AddStoreForm = ({ onAddStore, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddStore(formData);
    // Reset form
    setFormData({
      name: '',
      email: '',
      address: ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="form-container">
      <h2>Add New Store</h2>
      <form onSubmit={handleSubmit} className="data-form">
        <div className="form-group">
          <label htmlFor="storeName">Store Name</label>
          <input
            type="text"
            id="storeName"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="storeEmail">Email</label>
          <input
            type="email"
            id="storeEmail"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="storeAddress">Address</label>
          <textarea
            id="storeAddress"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            maxLength={400}
          />
          <small>Maximum 400 characters</small>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Add Store</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AdminDashboard;