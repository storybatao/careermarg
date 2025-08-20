import React, { useState } from 'react';
import { Bars3Icon, XMarkIcon, ChevronDownIcon, UserCircleIcon, ArrowRightOnRectangleIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline'; // प्रमाणीकरण आइकन आयात करें

// Header component for navigation
function Header({ navigateTo, currentUser, onShowAuthModal, handleLogout }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State to manage mobile menu visibility
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false); // State for desktop tools dropdown

  // Function to toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setIsToolsDropdownOpen(false); // Close dropdown if opening mobile menu
  };

  // Function to toggle desktop tools dropdown
  const toggleToolsDropdown = () => {
    setIsToolsDropdownOpen(!isToolsDropdownOpen);
  };

  // Function to handle navigation and close menus if open
  const handleNavigation = (page) => {
    navigateTo(page);
    setIsMobileMenuOpen(false); // Close mobile menu after navigation
    setIsToolsDropdownOpen(false); // Close dropdown after navigation
  };

  return (
    <header className="bg-white shadow-sm py-4 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        {/* Logo and Site Name - Made clickable to navigate to home */}
        <button onClick={() => handleNavigation('home')} className="flex items-center focus:outline-none">
          <img src="https://placehold.co/40x40/2563EB/ffffff?text=CM" alt="CareerMarg Logo" className="h-10 w-10 rounded-full mr-2" />
          <span className="text-2xl font-bold text-blue-700">CareerMarg</span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex space-x-6 items-center">
          <button onClick={() => handleNavigation('home')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200">Home</button>
          <button onClick={() => handleNavigation('quiz')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200">Quiz</button>
          <button onClick={() => handleNavigation('careers')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200">Careers</button>
          <button onClick={() => handleNavigation('jobs')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200">Jobs</button>
          <button onClick={() => handleNavigation('blogs')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200">Blog</button>

          {/* More Tools Dropdown for Desktop */}
          <div className="relative">
            <button
              onClick={toggleToolsDropdown}
              className="flex items-center text-gray-700 hover:text-blue-600 font-medium transition-colors duration-200"
            >
              More Tools <ChevronDownIcon className={`ml-1 h-4 w-4 transform transition-transform duration-200 ${isToolsDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
            </button>
            {isToolsDropdownOpen && (
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                <button onClick={() => handleNavigation('resume')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Resume Builder</button>
                <button onClick={() => handleNavigation('sop')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">SOP Generator</button>
                <button onClick={() => handleNavigation('collegeFinder')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">College Finder</button>
                <button onClick={() => handleNavigation('scholarships')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Scholarship Finder</button>
                <button onClick={() => handleNavigation('skillTracker')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Skill Tracker</button>
                <button onClick={() => handleNavigation('careerTimeline')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Career Timeline</button>
                <button onClick={() => handleNavigation('aiCounsellor')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">AI Counsellor</button>
                <button onClick={() => handleNavigation('referEarn')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Refer & Earn</button>
                <button onClick={() => handleNavigation('podcasts')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Podcasts</button>
                <button onClick={() => handleNavigation('alerts')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">WhatsApp Alerts</button>
                <button onClick={() => handleNavigation('statePersonalization')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">State Personalization</button>
                <button onClick={() => handleNavigation('psychometricTest')} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100">Psychometric Test</button>
              </div>
            )}
          </div>

          {/* प्रमाणीकरण बटन */}
          {currentUser ? (
            <>
              <button
                onClick={() => handleNavigation('userDashboard')}
                className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center"
              >
                <UserCircleIcon className="h-5 w-5 mr-1" /> {currentUser.email.split('@')[0]}
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition-all duration-300 transform hover:scale-105 flex items-center"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 mr-1" /> Logout
              </button>
            </>
          ) : (
            <button
              onClick={onShowAuthModal}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center"
            >
              <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-1" /> Login / Signup
            </button>
          )}

          {/* CTA Button for Desktop (मौजूदा कोड से) */}
          <button
            onClick={() => handleNavigation('quiz')}
            className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 transform hover:scale-105"
          >
            Start Quiz
          </button>
        </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center">
          {currentUser ? (
            <button
              onClick={() => handleNavigation('userDashboard')}
              className="text-gray-700 focus:outline-none mr-2"
            >
              <UserCircleIcon className="h-7 w-7" />
            </button>
          ) : (
            <button
              onClick={onShowAuthModal}
              className="text-gray-700 focus:outline-none mr-2"
            >
              <ArrowLeftOnRectangleIcon className="h-7 w-7" />
            </button>
          )}
          <button onClick={toggleMobileMenu} className="text-gray-700 focus:outline-none">
            {isMobileMenuOpen ? <XMarkIcon className="h-7 w-7" /> : <Bars3Icon className="h-7 w-7" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 py-4">
          <nav className="flex flex-col items-center space-y-4">
            <button onClick={() => { handleNavigation('home'); toggleMobileMenu(); }} className="text-gray-700 hover:text-blue-600 font-medium w-full text-center py-2">Home</button>
            <button onClick={() => { handleNavigation('quiz'); toggleMobileMenu(); }} className="text-gray-700 hover:text-blue-600 font-medium w-full text-center py-2">Quiz</button>
            <button onClick={() => { handleNavigation('careers'); toggleMobileMenu(); }} className="text-gray-700 hover:text-blue-600 font-medium w-full text-center py-2">Careers</button>
            <button onClick={() => { handleNavigation('jobs'); toggleMobileMenu(); }} className="text-gray-700 hover:text-blue-600 font-medium w-full text-center py-2">Jobs</button>
            <button onClick={() => { handleNavigation('blogs'); toggleMobileMenu(); }} className="text-gray-700 hover:text-blue-600 font-medium w-full text-center py-2">Blog</button>

            {/* Mobile Tools Dropdown */}
            <div className="w-full">
              <button
                onClick={toggleToolsDropdown}
                className="flex items-center justify-center w-full text-gray-700 hover:text-blue-600 font-medium py-2"
              >
                More Tools <ChevronDownIcon className={`ml-1 h-4 w-4 transform transition-transform duration-200 ${isToolsDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
              </button>
              {isToolsDropdownOpen && (
                <div className="flex flex-col items-center space-y-2 mt-2">
                  <button onClick={() => { handleNavigation('resume'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Resume Builder</button>
                  <button onClick={() => { handleNavigation('sop'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">SOP Generator</button>
                  <button onClick={() => { handleNavigation('collegeFinder'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">College Finder</button>
                  <button onClick={() => { handleNavigation('scholarships'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Scholarship Finder</button>
                  <button onClick={() => { handleNavigation('skillTracker'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Skill Tracker</button>
                  <button onClick={() => { handleNavigation('careerTimeline'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Career Timeline</button>
                  <button onClick={() => { handleNavigation('aiCounsellor'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">AI Counsellor</button>
                  <button onClick={() => { handleNavigation('referEarn'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Refer & Earn</button>
                  <button onClick={() => { handleNavigation('podcasts'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Podcasts</button>
                  <button onClick={() => { handleNavigation('alerts'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">WhatsApp Alerts</button>
                  <button onClick={() => { handleNavigation('statePersonalization'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">State Personalization</button>
                  <button onClick={() => { handleNavigation('psychometricTest'); toggleMobileMenu(); }} className="w-full text-center px-4 py-2 text-gray-700 hover:bg-gray-100">Psychometric Test</button>
                </div>
              )}
            </div>

            {/* User Dashboard Link for Mobile */}
            {currentUser && (
              <button
                onClick={() => { handleNavigation('userDashboard'); toggleMobileMenu(); }}
                className="mt-4 px-5 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-all duration-300 w-4/5 text-center flex items-center justify-center"
              >
                <UserCircleIcon className="h-5 w-5 mr-1" /> My Dashboard
              </button>
            )}

            {/* Mobile Login/Logout Button */}
            {currentUser ? (
              <button
                onClick={() => { handleLogout(); toggleMobileMenu(); }}
                className="mt-4 px-5 py-2 bg-red-500 text-white font-semibold rounded-lg shadow-md hover:bg-red-600 transition-all duration-300 w-4/5 text-center flex items-center justify-center"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 mr-1" /> Logout
              </button>
            ) : (
              <button
                onClick={() => { onShowAuthModal(); toggleMobileMenu(); }}
                className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 w-4/5 text-center flex items-center justify-center"
              >
                <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-1" /> Login / Signup
              </button>
            )}

            {/* CTA Button for Mobile (मौजूदा कोड से) */}
            <button
              onClick={() => { handleNavigation('quiz'); toggleMobileMenu(); }}
              className="mt-4 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 w-4/5 text-center"
            >
              Start Quiz
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;
