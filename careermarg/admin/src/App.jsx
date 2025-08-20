import React, { useState } from 'react';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  // Get the token from localStorage on initial load
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken'));

  // This function will be passed to the AdminLogin component
  const handleLoginSuccess = (token) => {
    localStorage.setItem('adminToken', token); // Save token to localStorage
    setAdminToken(token); // Update state to trigger re-render
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken'); // Remove token from storage
    setAdminToken(null); // Update state to trigger re-render
  };

  // If there is a token, show the dashboard. Otherwise, show the login page.
  return (
    <div>
      {adminToken ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <AdminLogin onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;
