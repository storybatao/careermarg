import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import ResumeGenerator from './pages/ResumeGenerator.jsx';
import SOPGenerator from './pages/SOPGenerator.jsx';
import CareerExplorer from './pages/CareerExplorer.jsx';
import CareerDetailPage from './pages/CareerDetailPage.jsx';
import SmartCollegeFinder from './pages/SmartCollegeFinder.jsx';
import CollegeDetailPage from './pages/CollegeDetailPage.jsx';
import WhatsAppAlerts from './pages/WhatsAppAlerts.jsx';
import BlogListingPage from './pages/BlogListingPage.jsx';
import BlogDetailPage from './pages/BlogDetailPage.jsx';
import SkillTracker from './pages/SkillTracker.jsx';
import AICounsellorChat from './pages/AICounsellorChat.jsx';
import ScholarshipFinder from './pages/ScholarshipFinder.jsx';
import StatePersonalization from './pages/StatePersonalization.jsx';
import CareerTimeline from './pages/CareerTimeline.jsx';
import ReferEarnWallet from './pages/ReferEarnWallet.jsx';
import PodcastExplorer from './pages/PodcastExplorer.jsx';
import PsychometricTest from './pages/PsychometricTest.jsx';
import JobListingPage from './pages/JobListingPage.jsx';
import JobDetailPage from './pages/JobDetailPage.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import EmployerRegisterPage from './pages/EmployerRegisterPage.jsx';
import EmployerLoginPage from './pages/EmployerLoginPage.jsx';
import EmployerDashboard from './pages/EmployerDashboard.jsx';
import EmployerTeamMemberLogin from './pages/EmployerTeamMemberLogin.jsx';
import OnboardingPortalPage from './pages/OnboardingPortalPage.jsx';
import './hide-scrollbar.css';

import { XMarkIcon } from '@heroicons/react/24/outline';
import RoleSelectionModal from './components/RoleSelectionModal.jsx';

const API_BASE_URL = 'http://localhost:4000';

// --- FORGOT PASSWORD MODAL COMPONENT ---
const ForgotPasswordModal = ({
  showForgotPasswordModal, setShowForgotPasswordModal,
  forgotPasswordEmail, setForgotPasswordEmail,
  forgotPasswordMessage, setForgotPasswordMessage,
  handleForgotPasswordRequest, loadingForgotPassword
}) => {
  if (!showForgotPasswordModal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setForgotPasswordMessage('');
    handleForgotPasswordRequest(forgotPasswordEmail);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-auto">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Forgot Password</h2>
          <button onClick={() => setShowForgotPasswordModal(false)} className="text-gray-500 hover:text-gray-700">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="forgotEmail" className="block text-sm font-medium text-gray-700">Enter your email</label>
            <input
              type="email"
              id="forgotEmail"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={forgotPasswordEmail}
              onChange={(e) => setForgotPasswordEmail(e.target.value)}
              required
            />
          </div>
          {forgotPasswordMessage && (
            <p className={`text-sm ${forgotPasswordMessage.includes('successful') || forgotPasswordMessage.includes('sent') ? 'text-green-600' : 'text-red-600'}`}>
              {forgotPasswordMessage}
            </p>
          )}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            disabled={loadingForgotPassword}
          >
            {loadingForgotPassword ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <button
            onClick={() => { setShowForgotPasswordModal(false); }}
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};


// --- AUTHENTICATION MODAL COMPONENT ---
const AuthModal = ({
  showAuthModal, setShowAuthModal,
  isRegisterMode, setIsRegisterMode,
  authName, setAuthName,
  authMobile, setAuthMobile,
  authEmail, setAuthEmail,
  authPassword, setAuthPassword,
  confirmPassword, setConfirmPassword,
  authMessage, setAuthMessage,
  handleAuthAction, loadingAuth,
  onShowForgotPassword
}) => {
  if (!showAuthModal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthMessage('');
    handleAuthAction(isRegisterMode ? 'register' : 'login', { name: authName, mobile: authMobile });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-auto">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            {isRegisterMode ? 'Register' : 'Login'}
          </h2>
          <button onClick={() => setShowAuthModal(false)} className="text-gray-500 hover:text-gray-700">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegisterMode && (
            <>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  id="name"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">Mobile Number</label>
                <input
                  type="tel"
                  id="mobile"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={authMobile}
                  onChange={(e) => setAuthMobile(e.target.value)}
                  required
                />
              </div>
            </>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)} // *** THIS IS THE CORRECTED LINE ***
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              id="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              required
            />
          </div>
          {isRegisterMode && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}
          {authMessage && (
            <p className={`text-sm ${authMessage.includes('successful') ? 'text-green-600' : 'text-red-600'}`}>
              {authMessage}
            </p>
          )}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            disabled={loadingAuth}
          >
            {loadingAuth ? 'Processing...' : (isRegisterMode ? 'Register' : 'Login')}
          </button>
        </form>
        <div className="mt-4 text-center">
          {isRegisterMode ? (
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => { setIsRegisterMode(false); setAuthMessage(''); }}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Login
              </button>
            </p>
          ) : (
            <p className="text-sm text-gray-600">
              Need an account?{' '}
              <button
                onClick={() => { setIsRegisterMode(true); setAuthMessage(''); }}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Register
              </button>
            </p>
          )}
          {!isRegisterMode && (
            <p className="mt-2 text-sm text-gray-600">
              <button
                onClick={onShowForgotPassword}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Forgot Password?
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};


// Helper function to get initial page state from URL
const getInitialPageStateFromUrl = () => {
  const path = window.location.pathname;
  const pathSegments = path.split('/');
  
  const pageMap = {
    'onboarding': 'onboardingPortal',
    'reset-password': 'resetPassword',
    'collegeDetail': 'collegeDetail',
    'employer-register': 'employerRegister',
    'employer-login': 'employerLogin',
    'employer-dashboard': 'employerDashboard',
    'team-dashboard': 'teamDashboard',
    'quiz': 'quiz',
    'results': 'results',
    'resume': 'resume',
    'sop': 'sop',
    'careers': 'careers',
    'careerDetail': 'careerDetail',
    'collegeFinder': 'collegeFinder',
    'alerts': 'alerts',
    'blogs': 'blogs',
    'blogDetail': 'blogDetail',
    'skillTracker': 'skillTracker',
    'aiCounsellor': 'aiCounsellor',
    'scholarships': 'scholarships',
    'statePersonalization': 'statePersonalization',
    'careerTimeline': 'careerTimeline',
    'referEarn': 'referEarn',
    'podcasts': 'podcasts',
    'psychometricTest': 'psychometricTest',
    'jobs': 'jobs',
    'jobDetail': 'jobDetail',
    'userDashboard': 'userDashboard',
    'team-login': 'employerTeamMemberLogin',
  };

  const page = pathSegments[1];
  if (pageMap[page]) {
    return {
      currentPage: pageMap[page],
      pageData: pathSegments.length > 2 ? pathSegments[2] : null,
    };
  }

  return {
    currentPage: 'home',
    pageData: null,
  };
};

// Main App component responsible for routing and overall layout
function App() {
  const [pageState, setPageState] = useState(getInitialPageStateFromUrl());
  const { currentPage, pageData } = pageState;

  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showRoleSelectionModal, setShowRoleSelectionModal] = useState(false);

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState('');
  const [loadingForgotPassword, setLoadingForgotPassword] = useState(false);

  const refreshCurrentUserProfile = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/user/status`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentUser(data.user);
          console.log('App: Current user profile refreshed:', data.user.email);
        } else {
          console.error('App: Failed to refresh user profile:', response.status, response.statusText);
          localStorage.removeItem('token');
          setCurrentUser(null);
        }
      } catch (error) {
        console.error('App: Network error during user profile refresh:', error);
        localStorage.removeItem('token');
        setCurrentUser(null);
      }
    }
  }, []);


  const navigateTo = useCallback(async (page, data = null) => {
    console.log(`MapsTo: Attempting to navigate to page: ${page}, with data:`, data);
    let newPath = '';
    let newCurrentPage = page;
    let newPageData = data;

    if (page.startsWith('/')) {
      newPath = page;
      const pathSegments = page.split('/');
      if (pathSegments[1] === 'reset-password' && pathSegments.length > 2) {
        newCurrentPage = 'resetPassword';
        newPageData = pathSegments[2];
      } else if (pathSegments[1] === 'onboarding' && pathSegments.length > 2) {
        newCurrentPage = 'onboardingPortal';
        newPageData = pathSegments[2];
      }
      else {
        newCurrentPage = 'home';
        newPageData = null;
        newPath = '/';
      }
    } else if (page === 'home') {
      newPath = '/';
    } else if (page === 'results' && data === null && currentUser) {
      console.log('navigateTo: Navigating to results without explicit data, attempting to fetch from backend...');
      try {
        const token = localStorage.getItem('token');
        console.log('navigateTo: Token found:', token ? 'Yes' : 'No');
        if (token) {
          const response = await fetch(`${API_BASE_URL}/api/quiz-results`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          console.log('navigateTo: Quiz results fetch response.ok:', response.ok);
          if (response.ok) {
            const quizResultData = await response.json();
            newPageData = quizResultData;
            console.log("navigateTo: Fetched quiz results from backend for ResultsPage:", quizResultData);
          } else {
            console.log("navigateTo: No quiz results found for current user or failed to fetch. Status:", response.status);
            newPageData = null;
          }
        } else {
          console.log('navigateTo: No token available, cannot fetch quiz results.');
          newPageData = null;
        }
      } catch (error) {
        console.error("navigateTo: Error fetching quiz results for ResultsPage:", error);
        newPageData = null;
      }
    }
    else if (page === 'collegeDetail' && data) {
      newPath = `/collegeDetail/${data}`;
      newPageData = data;
    }
    else if (page === 'userDashboard') {
      console.log('navigateTo: Navigating to userDashboard, refreshing current user profile.');
      await refreshCurrentUserProfile();
    }
    else if (page === 'employerRegister') { newPath = '/employer-register'; }
    else if (page === 'employerLogin') { newPath = '/employer-login'; }
    else if (page === 'employerDashboard') { newPath = '/employer-dashboard'; }
    else if (page === 'teamDashboard') { newPath = '/team-dashboard'; }
    else if (page === 'employerTeamMemberLogin') { newPath = '/team-login'; }
    else {
      newPath = `/${page}`;
    }

    if (newPath && window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
    console.log(`MapsTo: Setting pageState to currentPage: ${newCurrentPage}, newPageData:`, newPageData);
    setPageState({ currentPage: newCurrentPage, pageData: newPageData });
  }, [currentUser, refreshCurrentUserProfile]);


  useEffect(() => {
    const handlePopState = () => {
      setPageState(getInitialPageStateFromUrl());
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await fetch(`${API_BASE_URL}/api/user/status`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            setCurrentUser(data.user);
            console.log('Existing user token validated, user logged in:', data.user.email);
          } else {
            console.error('User token validation failed:', response.status, response.statusText);
            localStorage.removeItem('token');
            setCurrentUser(null);
          }
        } catch (error) {
          console.error('Network error during user token validation:', error);
          localStorage.removeItem('token');
          setCurrentUser(null);
        }
      }
    };

    verifyToken();
  }, []);

  const handleAuthAction = useCallback(async (actionType, additionalData = {}) => {
    setLoadingAuth(true);
    setAuthMessage('');

    if (actionType === 'register' && authPassword !== confirmPassword) {
      setAuthMessage('Passwords do not match.');
      setLoadingAuth(false);
      return;
    }

    try {
      const endpoint = actionType === 'register' ? '/api/auth/register' : '/api/auth/login';
      const bodyData = actionType === 'register'
        ? { name: additionalData.name, phoneNumber: additionalData.mobile, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token);
          setCurrentUser(data.user);
          console.log('User data from auth action:', data.user);
          setAuthMessage(`${actionType === 'register' ? 'Registration' : 'Login'} successful!`);
          setShowAuthModal(false);
          setAuthName('');
          setAuthMobile('');
          setAuthEmail('');
          setAuthPassword('');
          setConfirmPassword('');
          navigateTo('home');
        } else {
          setAuthMessage(`Auth successful but no token received. Please try again.`);
        }
      } else {
        setAuthMessage(data.message || `Failed to ${actionType === 'register' ? 'register' : 'log in'}.`);
        console.error('Auth error response:', data);
      }
    } catch (error) {
      console.error('Auth network error:', error);
      setAuthMessage('Auth error: Error: Failed to connect to the server. Please check your backend.');
    } finally {
      setLoadingAuth(false);
    }
  }, [authEmail, authPassword, confirmPassword, authName, authMobile, navigateTo]);

  const handleForgotPasswordRequest = useCallback(async (email) => {
    setLoadingForgotPassword(true);
    setForgotPasswordMessage('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        setForgotPasswordMessage(data.message || 'Password reset link sent to your email!');
        setForgotPasswordEmail('');
      } else {
        setForgotPasswordMessage(data.message || 'Failed to send reset link. Please check your email.');
      }
    } catch (error) {
      console.error('Forgot password network error:', error);
      setForgotPasswordMessage('Error: Could not connect to the server. Please try again later.');
    } finally {
      setLoadingForgotPassword(false);
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setAuthMessage('Logged out successfully!');
    navigateTo('home');
    console.log('User logged out.');
  }, [navigateTo]);

  const handleRoleSelected = (role) => {
    setShowRoleSelectionModal(false);
    if (role === 'student') {
      setShowAuthModal(true);
      setIsRegisterMode(false);
      setAuthMessage('');
    } else if (role === 'employer') {
      navigateTo('employerLogin');
    }
  };


  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage navigateTo={navigateTo} />;
      case 'quiz':
        return <QuizPage navigateTo={navigateTo} currentUser={currentUser} refreshCurrentUserProfile={refreshCurrentUserProfile} />;
      case 'results':
        return <ResultsPage navigateTo={navigateTo} quizResults={pageData} currentUser={currentUser} refreshCurrentUserProfile={refreshCurrentUserProfile} />;
      case 'resume':
        return <ResumeGenerator navigateTo={navigateTo} currentUser={currentUser} onShowAuthModal={() => { setShowRoleSelectionModal(true); setAuthMessage(''); }} />;
      case 'sop':
        return <SOPGenerator navigateTo={navigateTo} />;
      case 'careers':
        return <CareerExplorer navigateTo={navigateTo} />;
      case 'careerDetail':
        return <CareerDetailPage navigateTo={navigateTo} careerSlug={pageData} />;
      case 'collegeFinder':
        return <SmartCollegeFinder navigateTo={navigateTo} />;
      case 'collegeDetail':
        return <CollegeDetailPage navigateTo={navigateTo} collegeId={pageData} />;
      case 'alerts':
        return <WhatsAppAlerts navigateTo={navigateTo} />;
      case 'blogs':
        return <BlogListingPage navigateTo={navigateTo} />;
      case 'blogDetail':
        return <BlogDetailPage navigateTo={navigateTo} blogId={pageData} />;
      case 'skillTracker':
        return <SkillTracker navigateTo={navigateTo} />;
      case 'aiCounsellor':
        return <AICounsellorChat navigateTo={navigateTo} currentUser={currentUser} />;
      case 'scholarships':
        return <ScholarshipFinder navigateTo={navigateTo} />;
      case 'statePersonalization':
        return <StatePersonalization navigateTo={navigateTo} />;
      case 'careerTimeline':
        return <CareerTimeline navigateTo={navigateTo} />;
      case 'referEarn':
        return <ReferEarnWallet navigateTo={navigateTo} />;
      case 'podcasts':
        return <PodcastExplorer navigateTo={navigateTo} />;
      case 'psychometricTest':
        return <PsychometricTest navigateTo={navigateTo} />;
      case 'jobs':
        return <JobListingPage navigateTo={navigateTo} />;
      case 'jobDetail':
        return <JobDetailPage navigateTo={navigateTo} jobId={pageData} />;
      case 'userDashboard':
        return <UserDashboard navigateTo={navigateTo} currentUser={currentUser} />;
      case 'resetPassword':
        return <ResetPasswordPage token={pageData} navigateTo={navigateTo} />;
      case 'employerRegister': return <EmployerRegisterPage navigateTo={navigateTo} />;
      case 'employerLogin': return <EmployerLoginPage navigateTo={navigateTo} />;
      case 'employerDashboard': return <EmployerDashboard navigateTo={navigateTo} />;
      case 'teamDashboard': return <EmployerDashboard navigateTo={navigateTo} />;
      case 'employerTeamMemberLogin': return <EmployerTeamMemberLogin navigateTo={navigateTo} />;
      case 'onboardingPortal':
        return <OnboardingPortalPage token={pageData} />;

      default:
        return <HomePage navigateTo={navigateTo} />;
    }
  };

  const isEmployerPortalPage = ['employerRegister', 'employerLogin', 'employerDashboard', 'teamDashboard', 'employerTeamMemberLogin'].includes(currentPage);
  
  const isFullScreenPage = isEmployerPortalPage || currentPage === 'onboardingPortal';


  return (
    <div className="flex flex-col min-h-screen font-inter">
      {!isFullScreenPage && (
        <Header
          navigateTo={navigateTo}
          currentUser={currentUser}
          onShowAuthModal={() => {
            setShowRoleSelectionModal(true);
            setAuthMessage('');
          }}
          handleLogout={handleLogout}
        />
      )}

      <main className="flex-grow">
        {renderPage()}
      </main>

      {!isFullScreenPage && (
        <Footer />
      )}

      <RoleSelectionModal
        isOpen={showRoleSelectionModal}
        onClose={() => setShowRoleSelectionModal(false)}
        onSelectRole={handleRoleSelected}
      />

      <AuthModal
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
        isRegisterMode={isRegisterMode}
        setIsRegisterMode={setIsRegisterMode}
        authName={authName}
        setAuthName={setAuthName}
        authMobile={authMobile}
        setAuthMobile={setAuthMobile}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        authMessage={authMessage}
        setAuthMessage={setAuthMessage}
        handleAuthAction={handleAuthAction}
        loadingAuth={loadingAuth}
        onShowForgotPassword={() => {
          setShowAuthModal(false);
          setShowForgotPasswordModal(true);
          setAuthMessage('');
          setForgotPasswordMessage('');
          setForgotPasswordEmail(authEmail);
        }}
      />

      <ForgotPasswordModal
        showForgotPasswordModal={showForgotPasswordModal}
        setShowForgotPasswordModal={setShowForgotPasswordModal}
        forgotPasswordEmail={forgotPasswordEmail}
        setForgotPasswordEmail={setForgotPasswordEmail}
        forgotPasswordMessage={forgotPasswordMessage}
        setForgotPasswordMessage={setForgotPasswordMessage}
        handleForgotPasswordRequest={handleForgotPasswordRequest}
        loadingForgotPassword={loadingForgotPassword}
      />
    </div>
  );
}

export default App;