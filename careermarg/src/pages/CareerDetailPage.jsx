import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon, CurrencyRupeeIcon, AcademicCapIcon, ChartBarIcon, LightBulbIcon, BriefcaseIcon, BookmarkIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

// API Base URL for fetching career data from your Node.js backend
const API_BASE_URL = 'http://localhost:4000/api'; // Ensure this matches your Node.js server port

// Helper function for authenticated fetches (assuming JWT token in localStorage)
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Something went wrong');
  }
  return response.json();
};


// CareerDetailPage component
function CareerDetailPage({ navigateTo, careerSlug, refreshUserSkills }) { // Added refreshUserSkills prop
  const [career, setCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addSkillsMessage, setAddSkillsMessage] = useState(''); // State for feedback message
  const [addingSkills, setAddingSkills] = useState(false); // State for loading indicator

  useEffect(() => {
    // Fetch career details from the backend API
    const fetchCareerDetails = async () => {
      setLoading(true);
      setError(null); // Reset error state
      try {
        const response = await fetch(`${API_BASE_URL}/careers/${careerSlug}`);
        if (!response.ok) {
          // If response is not OK, throw an error with status
          const errorData = await response.json();
          throw new Error(`HTTP error! Status: ${response.status}, Message: ${errorData.message || 'Unknown error'}`);
        }
        const data = await response.json();
        setCareer(data);
      } catch (err) {
        console.error("Error fetching career details:", err);
        setError("Career details load nahi ho paaye. Kripya baad mein try karein ya server check karein.");
      } finally {
        setLoading(false);
      }
    };

    if (careerSlug) {
      fetchCareerDetails();
    } else {
      setLoading(false);
      setError("Koi career select nahi kiya gaya hai.");
    }
  }, [careerSlug]);

  // Function to handle adding career skills to user's tracker
  const handleAddCareerSkills = async (careerId) => {
    setAddingSkills(true);
    setAddSkillsMessage('');
    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/skills/add-career-skills`, {
        method: 'POST',
        body: JSON.stringify({ careerId: careerId }),
      });
      setAddSkillsMessage(response.message || 'Skills added successfully!');
      // Optionally, refresh the SkillTracker component if it's visible or navigate to it
      if (refreshUserSkills) {
        refreshUserSkills(); // Call the function passed from App.jsx to refresh SkillTracker
      }
    } catch (err) {
      console.error('Failed to add career skills:', err);
      setAddSkillsMessage(err.message || 'Failed to add skills. Please try again.');
    } finally {
      setAddingSkills(false);
      setTimeout(() => setAddSkillsMessage(''), 5000); // Clear message after 5 seconds
    }
  };


  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-96">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-xl text-gray-700 mt-4">Career details load ho rahe hain...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-red-600 mb-4">{error}</p>
        <button
          onClick={() => navigateTo('careers')}
          className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center mx-auto"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Career Explorer
        </button>
      </div>
    );
  }

  if (!career) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-red-600">Career details nahi mile for ID: "{careerSlug}".</p>
        <button
          onClick={() => navigateTo('careers')}
          className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center mx-auto"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Career Explorer
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        {/* Back Button */}
        <button
          onClick={() => navigateTo('careers')}
          className="mb-6 px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors duration-200 flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Career Explorer
        </button>

        {/* Career Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-700 mb-2">
            {career.name} {career.icon && <span className="ml-2">{career.icon}</span>}
          </h1>
          <p className="text-xl text-gray-700 mb-4">{career.hindiName}</p>
          <p className="text-gray-600 text-lg italic">{career.tagline} / {career.hindiTagline}</p>
        </div>

        {/* Add Skills Button */}
        {career.skillsRequired && career.skillsRequired.length > 0 && (
          <div className="text-center mb-8">
            <button
              onClick={() => handleAddCareerSkills(career.id)}
              disabled={addingSkills}
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300 flex items-center justify-center mx-auto"
            >
              {addingSkills ? (
                <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <PlusCircleIcon className="h-5 w-5 mr-2" />
              )}
              Add {career.name} Skills to my Tracker
            </button>
            {addSkillsMessage && (
              <p className={`mt-3 text-sm font-medium ${addSkillsMessage.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
                {addSkillsMessage}
              </p>
            )}
          </div>
        )}

        {/* Career Image */}
        {career.image && (
          <div className="mb-8 flex justify-center">
            <img
              src={career.image}
              alt={career.name}
              className="rounded-xl shadow-lg max-w-full h-auto object-cover"
              style={{ maxHeight: '400px' }}
              onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/600x400/cccccc/333333?text=Image+Not+Found"; }}
            />
          </div>
        )}

        {/* Overview Section */}
        <section className="mb-10 p-6 bg-blue-50 rounded-xl shadow-inner">
          <h2 className="text-2xl font-semibold text-blue-800 mb-4 flex items-center">
            <LightBulbIcon className="h-7 w-7 mr-2" /> Overview
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">{career.description}</p>
          <p className="text-gray-700 leading-relaxed">{career.hindiDescription}</p>
        </section>

        {/* Key Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center"><CurrencyRupeeIcon className="h-6 w-6 mr-2 text-green-600" /> Salary Insights</h3>
            <p className="text-gray-700 text-lg font-bold mb-2">Average: ₹{career.averageSalary?.toLocaleString('en-IN')}</p>
            <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
              <li>Entry Level: ₹{career.entryLevelSalary?.toLocaleString('en-IN')}</li>
              <li>Mid-Career: ₹{career.midCareerSalary?.toLocaleString('en-IN')}</li>
              <li>Senior Level: ₹{career.seniorLevelSalary?.toLocaleString('en-IN')}</li>
            </ul>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center"><ChartBarIcon className="h-6 w-6 mr-2 text-purple-600" /> Growth & Outlook</h3>
            <p className="text-gray-700 text-lg font-bold mb-2">Growth Rate: {career.growthRate}%</p>
            <p className="text-gray-600 text-sm">{career.jobOutlook}</p>
          </div>
        </div>

        {/* Education & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center"><AcademicCapIcon className="h-6 w-6 mr-2 text-red-600" /> Education Requirements</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-1">
              {career.educationRequirements?.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center"><LightBulbIcon className="h-6 w-6 mr-2 text-yellow-600" /> Key Skills Required</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-1">
              {career.skillsRequired?.map((skill, index) => (
                <li key={index}>{skill}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Responsibilities */}
        <section className="mb-10 p-6 bg-gray-50 rounded-xl shadow-inner">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <BriefcaseIcon className="h-7 w-7 mr-2" /> Responsibilities
          </h2>
          <ul className="list-disc pl-5 text-gray-700 space-y-1">
            {career.responsibilities?.map((res, index) => (
              <li key={index}>{res}</li>
            ))}
          </ul>
        </section>

        {/* Career Path Section - UPDATED TO SHOW MORE DETAILS AND IMPROVED DESIGN */}
        {career.careerPath && career.careerPath.length > 0 && (
          <section className="mb-10 p-6 bg-blue-50 rounded-xl shadow-inner">
            <h2 className="text-2xl font-semibold text-blue-800 mb-6 flex items-center">
              <ChartBarIcon className="h-7 w-7 mr-2" /> Career Path
            </h2>
            <div className="relative border-l-4 border-blue-300 pl-8 py-4">
              {career.careerPath.map((path, index) => (
                <div key={index} className="mb-8 flex items-start">
                  {/* Timeline Dot with Step Number */}
                  <div className="absolute -left-3 mt-1 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-base shadow-md z-10 border-2 border-blue-300">
                    {index + 1}
                  </div>
                  {/* Career Path Card */}
                  <div className="ml-6 p-5 bg-white rounded-xl shadow-lg border border-gray-200 w-full transform transition-all duration-300 hover:scale-[1.01] hover:shadow-xl">
                    <h3 className="text-xl font-bold text-blue-700 mb-4">{path.level}</h3> {/* Increased mb */}
                    <p className="text-gray-700 text-base mb-4"> {/* Increased font size and mb */}
                      <span className="font-medium text-green-700">Salary Range:</span> {path.salaryRange}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> {/* New grid for side-by-side */}
                      {path.skillsNeeded && path.skillsNeeded.length > 0 && (
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-100"> {/* Added background and border */}
                          <p className="font-medium text-gray-800 text-base flex items-center mb-2"> {/* Increased font size */}
                            <LightBulbIcon className="h-5 w-5 mr-1 text-yellow-600" /> Skills Needed:
                          </p>
                          <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-2"> {/* Increased font size, adjusted ml */}
                            {path.skillsNeeded.map((skill, sIndex) => (
                              <li key={sIndex}>{skill}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {path.rolesResponsibilities && path.rolesResponsibilities.length > 0 && (
                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-100"> {/* Added background and border */}
                          <p className="font-medium text-gray-800 text-base flex items-center mb-2"> {/* Increased font size */}
                            <BriefcaseIcon className="h-5 w-5 mr-1 text-purple-600" /> Roles & Responsibilities:
                          </p>
                          <ul className="list-disc list-inside text-gray-600 text-sm space-y-1 ml-2"> {/* Increased font size, adjusted ml */}
                            {path.rolesResponsibilities.map((role, rIndex) => (
                              <li key={rIndex}>{role}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Careers */}
        {career.relatedCareers && career.relatedCareers.length > 0 && (
          <section className="mb-10 p-6 bg-gray-50 rounded-xl shadow-inner">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
              <BookmarkIcon className="h-7 w-7 mr-2" /> Related Careers
            </h2>
            <div className="flex flex-wrap gap-3">
              {career.relatedCareers.map((related, index) => (
                <button
                  key={index}
                  onClick={() => navigateTo('careerDetail', related.toLowerCase().replace(/\s+/g, '-'))} // Assuming related careers are slugs
                  className="px-4 py-2 bg-blue-200 text-blue-800 rounded-full hover:bg-blue-300 transition-colors duration-200 text-sm"
                >
                  {related}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default CareerDetailPage;
