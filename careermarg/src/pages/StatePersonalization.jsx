import React, { useState, useEffect } from 'react';
import { MapPin, CheckCircle, GraduationCap, Briefcase, Newspaper, School, Lightbulb, Search, ArrowRight } from 'lucide-react';

// Mock list of Indian states
const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

// StatePersonalization component
// IMPORTANT: Add `navigateTo` as a prop here
function StatePersonalization({ navigateTo }) {
  const [selectedState, setSelectedState] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState(''); // For custom messages

  // Simulate fetching user's previously saved state on component mount
  useEffect(() => {
    // In a real application, you would fetch this from your backend
    // For now, let's simulate a delay and set a mock saved state
    const fetchSavedState = async () => {
      // await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call delay
      const mockSavedState = localStorage.getItem('userSelectedState'); // Using localStorage for mock persistence
      if (mockSavedState) {
        setSelectedState(mockSavedState);
        setIsSaved(true);
        setMessage(`Your state "${mockSavedState}" is already saved.`);
      }
    };
    fetchSavedState();
  }, []);

  // Handle state selection change
  const handleChange = (e) => {
    setSelectedState(e.target.value);
    setIsSaved(false); // Reset saved status on new selection
    setMessage(''); // Clear message on new selection
  };

  // Handle saving the selected state (placeholder for backend integration)
  const handleSaveState = async (e) => {
    e.preventDefault();
    if (selectedState) {
      // Simulate saving the state to user preferences in a backend API call
      // In a real app, this would be a fetch POST request to your API
      console.log('Selected State Saved:', selectedState);
      localStorage.setItem('userSelectedState', selectedState); // Mock persistence
      setIsSaved(true);
      setMessage(`Your state "${selectedState}" has been successfully saved!`);
    } else {
      setMessage('Please select a state to save.');
      setIsSaved(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-gray-200 transform transition-all duration-300 hover:shadow-3xl relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-40 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>

        {/* Hero Section */}
        <div className="text-center mb-10 bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-8 rounded-2xl shadow-lg">
          <MapPin className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-bounce-slow" />
          <h2 className="text-4xl font-extrabold mb-3 leading-tight">
            Tailor Your Career to Your State!
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Select your state to receive the most accurate and personalized information relevant to your region.
          </p>
        </div>

        {/* Benefits Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            How Does This Benefit You?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start p-5 bg-blue-50 rounded-xl shadow-sm border border-blue-100 transition-all duration-300 hover:scale-105 hover:shadow-md">
              <GraduationCap className="h-8 w-8 text-blue-600 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-800 mb-1">State-Specific Scholarships</h4>
                <p className="text-gray-600 text-sm">Discover exclusive scholarships available for students from your state.</p>
              </div>
            </div>
            <div className="flex items-start p-5 bg-green-50 rounded-xl shadow-sm border border-green-100 transition-all duration-300 hover:scale-105 hover:shadow-md">
              <School className="h-8 w-8 text-green-600 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Relevant Colleges & Institutions</h4>
                <p className="text-gray-600 text-sm">Learn about top colleges and admission processes within your state.</p>
              </div>
            </div>
            <div className="flex items-start p-5 bg-purple-50 rounded-xl shadow-sm border border-purple-100 transition-all duration-300 hover:scale-105 hover:shadow-md">
              <Briefcase className="h-8 w-8 text-purple-600 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-800 mb-1">Local Jobs & Internships</h4>
                <p className="text-gray-600 text-sm">Explore career opportunities and internships available in your state.</p>
              </div>
            </div>
            <div className="flex items-start p-5 bg-yellow-50 rounded-xl shadow-sm border border-yellow-100 transition-all duration-300 hover:scale-105 hover:shadow-md">
              <Newspaper className="h-8 w-8 text-yellow-600 mr-4 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-lg text-gray-800 mb-1">State-Specific Alerts & News</h4>
                <p className="text-gray-600 text-sm">Stay informed about educational updates, government schemes, and local career news.</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="mb-12 p-8 bg-indigo-50 rounded-2xl shadow-md border border-indigo-100">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <Lightbulb className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">1. Select Your State</h4>
              <p className="text-gray-600 text-sm">Choose your current or preferred state from the dropdown menu below.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <CheckCircle className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">2. Save Your Preference</h4>
              <p className="text-gray-600 text-sm">Click the "Save State" button to confirm your selection.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <Search className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">3. Get Personalized Content</h4>
              <p className="text-gray-600 text-sm">Enjoy tailored scholarships, colleges, jobs, and news based on your location.</p>
            </div>
          </div>
        </div>

        {/* State Selection Form */}
        <form onSubmit={handleSaveState} className="space-y-8 p-6 bg-gray-50 rounded-2xl shadow-inner border border-gray-100">
          <div>
            <label htmlFor="stateSelect" className="block text-gray-800 text-xl font-semibold mb-3">
              Select Your State:
            </label>
            <div className="relative">
              <select
                id="stateSelect"
                value={selectedState}
                onChange={handleChange}
                className="w-full p-4 border border-gray-300 rounded-xl shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-lg pr-12 appearance-none transition-all duration-200 ease-in-out hover:border-blue-400"
                required
              >
                <option value="">-- Select a State --</option>
                {indianStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <MapPin className="absolute right-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="px-10 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center text-lg focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-75"
            >
              <CheckCircle className="h-6 w-6 mr-3" /> Save State
            </button>
          </div>
        </form>

        {/* Message Display */}
        {message && (
          <div className={`mt-8 text-center p-4 rounded-lg border flex items-center justify-center shadow-md
            ${isSaved ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
            {isSaved ? <CheckCircle className="h-6 w-6 mr-3 text-green-600" /> : <MapPin className="h-6 w-6 mr-3 text-red-600" />}
            <p className="font-medium">{message}</p>
          </div>
        )}

        {/* Explore Personalized Content Section */}
        {isSaved && selectedState && (
          <div className="mt-12 p-8 bg-purple-50 rounded-2xl shadow-md border border-purple-100 text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Great! Now Explore Personalized Content for {selectedState}!
            </h3>
            <p className="text-gray-600 mb-6">
              With your state saved, you can now discover opportunities specifically tailored to your region.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={() => navigateTo('scholarships')} // Added onClick
                className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-full shadow-md hover:bg-purple-700 transition-all duration-300 flex items-center justify-center"
              >
                Scholarships <ArrowRight className="ml-2 h-5 w-5" />
              </button>
              <button
                onClick={() => navigateTo('collegeFinder')} // Added onClick
                className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-full shadow-md hover:bg-purple-700 transition-all duration-300 flex items-center justify-center"
              >
                Colleges <ArrowRight className="ml-2 h-5 w-5" />
              </button>
              <button
                onClick={() => navigateTo('jobs')} // Assuming 'jobs' is the page for job listings
                className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-full shadow-md hover:bg-purple-700 transition-all duration-300 flex items-center justify-center"
              >
                Jobs <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default StatePersonalization;
