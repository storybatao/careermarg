import React, { useState, useEffect } from 'react';
// Removed: import { useParams, useNavigate } from 'react-router-dom';

// Backend API URL - Replace with your Node.js server URL!
const API_BASE_URL = 'http://localhost:4000'; // Ensure this matches your backend URL

// Modified to accept token and navigateTo as props
const ResetPasswordPage = ({ token, navigateTo }) => {
  // const { token } = useParams(); // Removed
  // const navigate = useNavigate(); // Removed
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValidToken, setIsValidToken] = useState(true); // State to check token validity on load

  // Basic check for token presence on component mount
  useEffect(() => {
    if (!token) {
      setMessage('No reset token found in the URL.');
      setIsValidToken(false);
    }
    // In a real application, you might want to send a quick request to the backend
    // to validate the token's existence and expiry immediately upon page load.
    // For this example, we'll rely on the /reset-password endpoint to do the full validation.
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); // Clear previous messages

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setMessage('New password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message || 'Your password has been reset successfully!');
        setNewPassword('');
        setConfirmPassword('');
        // Redirect to login page after a short delay using the passed navigateTo prop
        setTimeout(() => {
          navigateTo('home'); // Navigate to home, which typically shows login/signup options
        }, 3000);
      } else {
        setMessage(data.message || 'Failed to reset password. Please try again.');
        setIsValidToken(false); // If reset fails, token might be invalid/expired
      }
    } catch (error) {
      console.error('Password reset network error:', error);
      setMessage('Error: Could not connect to the server. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 font-inter">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Invalid or Missing Token</h2>
          <p className="text-gray-700">{message}</p>
          <button
            onClick={() => navigateTo('home')} // Use passed navigateTo prop
            className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 font-inter">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Reset Your Password</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">New Password</label>
            <input
              type="password"
              id="newPassword"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700">Confirm New Password</label>
            <input
              type="password"
              id="confirmNewPassword"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {message && (
            <p className={`text-sm ${message.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
              {message}
            </p>
          )}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            disabled={loading}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
