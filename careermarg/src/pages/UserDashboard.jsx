import React, { useState, useEffect, useCallback } from 'react';
import { UserCircleIcon, AcademicCapIcon, ChartBarIcon, BriefcaseIcon, CalendarIcon, WalletIcon, BellIcon, CogIcon, EyeIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import EditProfileModal from '../components/EditProfileModal';

const API_BASE_URL = 'http://localhost:4000';

const ToggleSwitch = ({ isEnabled, onToggle, loading }) => (
    <button
        type="button"
        onClick={() => onToggle(!isEnabled)}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
        disabled={loading}
    >
        {loading && <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>}
        <span
            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`}
        />
    </button>
);

function UserDashboard({ navigateTo, currentUser }) {
  const [userData, setUserData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // *** NEW CODE ADDED HERE: State for the success message ***
  const [successMessage, setSuccessMessage] = useState('');

  const [isDiscoverable, setIsDiscoverable] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [toggleMessage, setToggleMessage] = useState('');

  useEffect(() => {
    setUserData(null);
    setLoadingData(true);
    setError(null);
  }, [currentUser]);

  const fetchUserData = useCallback(async () => {
    if (!currentUser || !currentUser.userId) {
      setUserData({
        name: 'Guest User',
        email: 'N/A',
        stream: 'Not set',
        state: 'Not set',
        quizResultSummary: 'No quiz results yet.',
        psychometricResultSummary: 'No psychometric report yet.',
        totalSkills: 0,
        completedSkills: 0,
        timelineEvents: 0,
        referralBalance: 0,
        unreadAlerts: 0,
        isDiscoverable: false,
      });
      setLoadingData(false);
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      setUserData({
        name: currentUser?.name || 'Guest User',
        email: currentUser?.email || 'N/A',
        stream: 'Not set',
        state: 'Not set',
        quizResultSummary: 'No quiz results yet.',
        psychometricResultSummary: 'No psychometric report yet.',
        totalSkills: 0,
        completedSkills: 0,
        timelineEvents: 0,
        referralBalance: 0,
        unreadAlerts: 0,
        isDiscoverable: false,
      });
      setLoadingData(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/dashboard`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch user data from backend.');
      }

      const data = await response.json();
      setUserData(data);
      setIsDiscoverable(data.isDiscoverable);
      console.log("User data fetched from backend:", data);

    } catch (err) {
      console.error("Error fetching user data from backend:", err);
      setError(`Failed to load data: ${err.message}. Please ensure you are logged in and your backend server is running.`);
      setUserData({
        name: currentUser?.name || 'Guest User',
        email: currentUser?.email || 'N/A',
        stream: 'Not set',
        state: 'Not set',
        quizResultSummary: 'No quiz results yet.',
        psychometricResultSummary: 'No psychometric report yet.',
        totalSkills: 0,
        completedSkills: 0,
        timelineEvents: 0,
        referralBalance: 0,
        unreadAlerts: 0,
        isDiscoverable: false,
      });
    } finally {
      setLoadingData(false);
    }
  }, [currentUser]);

  const handleDiscoverableToggle = async (newStatus) => {
    setToggleLoading(true);
    setToggleMessage('');
    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ isDiscoverable: newStatus })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        
        await fetchUserData();
        setToggleMessage(data.message);

    } catch (err) {
        setToggleMessage(`Error: ${err.message}`);
    } finally {
        setToggleLoading(false);
        setTimeout(() => setToggleMessage(''), 3000);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.email) {
        fetchUserData();
    } else {
        setLoadingData(false);
        setUserData({
            name: 'Guest User',
            email: 'N/A',
            stream: 'Not set',
            state: 'Not set',
            quizResultSummary: 'No quiz results yet.',
            psychometricResultSummary: 'No psychometric report yet.',
            totalSkills: 0,
            completedSkills: 0,
            timelineEvents: 0,
            referralBalance: 0,
            unreadAlerts: 0,
            isDiscoverable: false,
        });
    }
  }, [fetchUserData, currentUser]);
  
  const handleEditProfile = () => {
    setIsEditModalOpen(true);
  };

  // *** NEW CODE MODIFIED HERE: This function now sets the success message ***
  const handleProfileUpdateSuccess = () => {
    setIsEditModalOpen(false);
    fetchUserData();
    setSuccessMessage('Profile details saved successfully!');
    // Clear the message after 4 seconds
    setTimeout(() => {
        setSuccessMessage('');
    }, 4000);
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center text-red-600">
        <p className="text-xl">{error}</p>
        <p className="mt-4 text-gray-600">Please try refreshing the page or ensure you are logged in.</p>
      </div>
    );
  }

  if (loadingData || !userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-12">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="mt-4 text-xl text-gray-700">Loading your dashboard...</p>
      </div>
    );
  }

  const quizResultDisplayText = userData.quizResultSummary === 'No quiz results yet.'
    ? 'No quiz results yet.'
    : '1 quiz result found.';

  return (
    <> 
        <EditProfileModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            currentUser={userData}
            onProfileUpdateSuccess={handleProfileUpdateSuccess}
        />

        <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
            <h2 className="text-3xl font-bold text-center text-blue-700 mb-8 flex items-center justify-center">
              <UserCircleIcon className="h-8 w-8 mr-3 text-blue-500" /> Your Dashboard
            </h2>

            {/* *** NEW CODE ADDED HERE: Success Message Display *** */}
            {successMessage && (
                <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg flex items-center justify-center animate-fade-in">
                    <CheckCircleIcon className="h-6 w-6 mr-3" />
                    <p className="font-semibold">{successMessage}</p>
                </div>
            )}

            <p className="text-center text-lg text-gray-700 mb-10">
              Here you can view all information related to your career journey in one place.
            </p>

            <div className="bg-blue-50 p-6 rounded-xl shadow-inner text-center mb-10">
              <div className="flex items-center justify-center mb-4">
                <img src={`https://placehold.co/80x80/60A5FA/ffffff?text=${userData.name ? userData.name.charAt(0).toUpperCase() : '?'}`} alt="User Avatar" className="rounded-full border-4 border-blue-300 mr-4" />
                <div>
                  <h3 className="text-2xl font-bold text-blue-800">{userData.name || 'Guest User'}</h3>
                  <p className="text-gray-700 text-md">{userData.email || 'N/A'}</p>
                  {(userData.stream && userData.stream !== 'Not set' || userData.state && userData.state !== 'Not set') && (
                    <p className="text-gray-600 text-sm">
                      {userData.stream && userData.stream !== 'Not set' ? userData.stream : ''}
                      {(userData.stream && userData.stream !== 'Not set' && userData.state && userData.state !== 'Not set') ? ' | ' : ''}
                      {userData.state && userData.state !== 'Not set' ? userData.state : ''}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={handleEditProfile}
                className="mt-4 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Edit Profile
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
              <div className="bg-green-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <AcademicCapIcon className="h-16 w-16 text-green-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">My Quiz Results</h3>
                <p className="text-gray-600 text-sm mb-4">{quizResultDisplayText}</p>
                {userData.quizResultSummary !== 'No quiz results yet.' ? (
                  <button
                    onClick={() => navigateTo('results')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 transition-colors duration-200"
                  >
                    View Full Report
                  </button>
                ) : (
                  <button
                    onClick={() => navigateTo('results')}
                    className="text-green-600 hover:text-green-800 font-medium"
                  >
                    View Quiz Results
                  </button>
                )}
              </div>

              <div className="bg-purple-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <ChartBarIcon className="h-16 w-16 text-purple-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">My Psychometric Report</h3>
                <p className="text-gray-600 text-sm mb-4">{userData.psychometricResultSummary}</p>
                <button onClick={() => navigateTo('psychometricTest')} className="text-purple-600 hover:text-purple-800 font-medium">Take/View Test</button>
              </div>

              <div className="bg-yellow-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <BriefcaseIcon className="h-16 w-16 text-yellow-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">My Skills</h3>
                <p className="text-gray-600 text-sm mb-4">You have completed {userData.completedSkills} out of {userData.totalSkills} skills.</p>
                <button onClick={() => navigateTo('skillTracker')} className="text-yellow-600 hover:text-yellow-800 font-medium">Track Skills</button>
              </div>

              <div className="bg-red-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <CalendarIcon className="h-16 w-16 text-red-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">My Career Timeline</h3>
                <p className="text-gray-600 text-sm mb-4">You have recorded {userData.timelineEvents} important events.</p>
                <button onClick={() => navigateTo('careerTimeline')} className="text-red-600 hover:text-red-800 font-medium">View Timeline</button>
              </div>

              <div className="bg-indigo-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <WalletIcon className="h-16 w-16 text-indigo-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">My Wallet</h3>
                <p className="text-gray-600 text-sm mb-4">You have ₹{userData.referralBalance} in your wallet.</p>
                <button onClick={() => navigateTo('referEarn')} className="text-indigo-600 hover:text-indigo-800 font-medium">View Wallet</button>
              </div>

              <div className="bg-teal-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300">
                <BellIcon className="h-16 w-16 text-teal-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Alerts & Settings</h3>
                <p className="text-gray-600 text-sm mb-4">You have {userData.unreadAlerts} new alerts.</p>
                <button onClick={() => navigateTo('alerts')} className="text-teal-600 hover:text-teal-800 font-medium">Manage Alerts</button>
              </div>
            </div>
            
            <div className="p-6 bg-gray-50 rounded-xl shadow-inner">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Profile Visibility</h3>
                <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg border">
                    <div>
                        <p className="font-semibold text-gray-700 flex items-center"><EyeIcon className="w-5 h-5 mr-2 text-blue-500" /> Discoverable by Employers</p>
                        <p className="text-sm text-gray-500 mt-1">Allow premium employers to find your profile in the Talent Pool and contact you for job opportunities.</p>
                    </div>
                    <div className="mt-4 md:mt-0">
                        <ToggleSwitch isEnabled={isDiscoverable} onToggle={handleDiscoverableToggle} loading={toggleLoading} />
                    </div>
                </div>
                {toggleMessage && <p className={`text-sm mt-2 text-center font-medium ${toggleMessage.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>{toggleMessage}</p>}
            </div>

            <div className="mt-10 p-6 bg-gray-50 rounded-xl shadow-inner text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Other Important Tools</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button onClick={() => navigateTo('resume')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">Resume Builder</button>
                <button onClick={() => navigateTo('sop')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">SOP Generator</button>
                <button onClick={() => navigateTo('collegeFinder')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">College Finder</button>
                <button onClick={() => navigateTo('scholarships')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">Scholarship Finder</button>
                <button onClick={() => navigateTo('jobs')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">Job Listings</button>
                <button onClick={() => navigateTo('podcasts')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">Podcast Explorer</button>
                <button onClick={() => navigateTo('aiCounsellor')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">AI Counsellor</button>
                <button onClick={() => navigateTo('statePersonalization')} className="px-5 py-3 bg-white border border-blue-200 text-blue-700 rounded-lg shadow-sm hover:bg-blue-100 transition-colors duration-200">State Personalization</button>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}

export default UserDashboard;