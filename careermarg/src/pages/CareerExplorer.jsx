import React, { useEffect, useState } from 'react';
import { MagnifyingGlassIcon, AcademicCapIcon, ChartBarIcon, BriefcaseIcon, RocketLaunchIcon, GlobeAltIcon, LightBulbIcon } from '@heroicons/react/24/outline'; // Importing additional Heroicons

// CareerExplorer component to display a list of careers
function CareerExplorer({ navigateTo }) {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStream, setSelectedStream] = useState('All');
  const [selectedType, setSelectedType] = useState('All'); // New state for career type filter

  // Backend API URL - Replace with your Node.js server URL!
  const API_BASE_URL = 'http://localhost:4000'; // <--- **Change this if your backend is elsewhere!**

  // Define static options for Stream and Type filters as requested
  const streamOptions = ['All', 'Science', 'Commerce', 'Arts'];
  const typeOptions = ['All', 'Private', 'Govt', 'Freelance']; // 'Govt' for Government, 'Freelance' for Freelancer

  // Fetch careers data from the backend
  useEffect(() => {
    const fetchCareers = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/api/careers`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        // Ensure that the data is an array before setting it to state
        if (Array.isArray(data)) {
          // Filter out any potential null/undefined/non-object entries from the fetched data itself
          const cleanData = data.filter(item => item && typeof item === 'object' && item.id);
          setCareers(cleanData);
          if (cleanData.length === 0 && data.length > 0) {
            console.warn("Fetched data contains items, but none are valid career objects with an 'id'. Check your backend data structure.");
          }
        } else {
          console.error("API se prapt data array nahi hai:", data); // API received data is not an array
          setError("API se galat format mein data mila."); // API received data in wrong format
          setCareers([]); // Set to empty array to prevent further errors
        }
      } catch (err) {
        console.error("Failed to fetch careers:", err);
        setError("Careers load nahi ho paaye. Kripya baad mein try karein."); // Careers could not load. Please try again later.
        // Fallback to mock data if API fails during development
        // This is for development convenience, remove in production
        const fallbackData = [
          {
            "id": "software-developer",
            "name": "Software Developer",
            "hindiName": "सॉफ्टवेयर डेवलपर",
            "tagline": "Building the digital future, one line of code at a time.",
            "hindiTagline": "डिजिटल भविष्य का निर्माण, कोड की एक-एक लाइन के साथ।",
            "image": "https://images.unsplash.com/photo-1542831371-d00067f446b1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            "averageSalary": 800000,
            "growthRate": 25,
            "type": "Private",
            "stream": "Science",
            "icon": "💻",
            "keywords": ["software", "developer", "programming"]
          },
          {
            "id": "data-scientist",
            "name": "Data Scientist",
            "hindiName": "डेटा साइंटिस्ट",
            "tagline": "Unlocking insights from data to drive intelligent decisions.",
            "hindiTagline": "डेटा से अंतर्दृष्टि निकालकर बुद्धिमान निर्णय लेने में सहायक।",
            "image": "https://images.unsplash.com/photo-1551288259-cd197779d72a?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            "averageSalary": 1000000,
            "growthRate": 35,
            "type": "Private",
            "stream": "Science/Commerce",
            "icon": "🧠",
            "keywords": ["data", "scientist", "analytics"]
          },
          {
            "id": "cybersecurity-analyst",
            "name": "Cybersecurity Analyst",
            "hindiName": "साइबर सुरक्षा विश्लेषक",
            "tagline": "Protecting digital assets from evolving cyber threats.",
            "hindiTagline": "बढ़ते साइबर खतरों से डिजिटल संपत्तियों की रक्षा करना।",
            "image": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB3MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            "averageSalary": 850000,
            "growthRate": 30,
            "type": "Private",
            "stream": "Science",
            "icon": "🔒",
            "keywords": ["cybersecurity", "security", "infosec"]
          },
          {
            "id": "doctor",
            "name": "Doctor (MBBS)",
            "hindiName": "डॉक्टर (एमबीबीएस)",
            "tagline": "Healing lives and serving humanity with compassion.",
            "hindiTagline": "करुणा के साथ जीवन को ठीक करना और मानवता की सेवा करना।",
            "image": "https://images.unsplash.com/photo-1584516150909-f9024f96406c?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            "averageSalary": 1200000,
            "growthRate": 15,
            "type": "Govt/Private",
            "stream": "Science",
            "icon": "🩺",
            "keywords": ["doctor", "medical", "health"]
          }
        ];
        setCareers(fallbackData);
      } finally {
        setLoading(false);
      }
    };

    fetchCareers();
  }, []);

  // Filter and sort careers based on search term, selected stream, and selected type
  const filteredCareers = careers.filter(career => {
    // CRITICAL CHECK: Ensure career object is not null or undefined
    if (!career || typeof career !== 'object' || !career.id) {
      console.warn('Skipping invalid or incomplete career object in filter:', career);
      return false; // Filter out invalid entries
    }

    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const lowerCaseSelectedStream = selectedStream.toLowerCase();
    const lowerCaseSelectedType = selectedType.toLowerCase();

    // Check for name matches, ensuring career.name and career.hindiName are strings
    const nameMatches = (typeof career.name === 'string' && career.name.toLowerCase().includes(lowerCaseSearchTerm));
    const hindiNameMatches = (typeof career.hindiName === 'string' && career.hindiName.toLowerCase().includes(lowerCaseSearchTerm));
    
    // Check for keywords match, ensuring keywords is an array and each keyword is a string
    const keywordsMatch = Array.isArray(career.keywords) && career.keywords.some(keyword => 
      (typeof keyword === 'string' && keyword.toLowerCase().includes(lowerCaseSearchTerm))
    );

    const matchesSearch = nameMatches || hindiNameMatches || keywordsMatch;

    // Check for stream match
    const matchesStream = selectedStream === 'All' || (typeof career.stream === 'string' && career.stream.toLowerCase().includes(lowerCaseSelectedStream)); 
    
    // Check for type match (new filter)
    const matchesType = selectedType === 'All' || (typeof career.type === 'string' && career.type.toLowerCase() === lowerCaseSelectedType);

    return matchesSearch && matchesStream && matchesType;
  }).sort((a, b) => {
    // Ensure name properties exist before comparing
    const nameA = typeof a.name === 'string' ? a.name : '';
    const nameB = typeof b.name === 'string' ? b.name : '';
    return nameA.localeCompare(nameB);
  }); // Sort alphabetically by name

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-12 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-600"></div>
        <p className="mt-6 text-xl text-gray-700 font-semibold">Careers are loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center text-red-600 bg-red-50 rounded-lg shadow-md border border-red-200 animate-fade-in">
        <p className="text-xl font-semibold">{error}</p>
        <p className="mt-4 text-gray-700">Please try refreshing the page or ensure your backend server is running.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 font-inter bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-blue-200 transform transition-all duration-300 hover:shadow-3xl relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-40 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>

        {/* Hero Section */}
        <div className="text-center mb-10 bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 rounded-2xl shadow-lg animate-fade-in-down">
          <BriefcaseIcon className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-float" />
          <h2 className="text-4xl font-extrabold mb-3 leading-tight">
            Explore Diverse Career Paths
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Find the perfect career that aligns with your skills, interests, and future aspirations.
          </p>
        </div>

        {/* Why Choose Us Section */}
        <div className="mb-12 p-8 bg-green-50 rounded-2xl shadow-md border border-green-100 animate-fade-in">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Why Explore Careers with Us?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in">
                <LightBulbIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Detailed Insights</h4>
              <p className="text-gray-600 text-sm">Get in-depth information on roles, salaries, and growth prospects.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-100">
                <GlobeAltIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Wide Range of Fields</h4>
              <p className="text-gray-600 text-sm">Explore careers across Science, Commerce, Arts, and many more streams.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-200">
                <RocketLaunchIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Future-Proof Your Path</h4>
              <p className="text-gray-600 text-sm">Understand industry trends and future demand for various professions.</p>
            </div>
          </div>
        </div>

        {/* Search and Filter Section - Redesigned */}
        <div className="max-w-4xl mx-auto mb-10 p-8 bg-gray-50 rounded-2xl shadow-inner border border-gray-100 animate-fade-in-up">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Filter Careers
          </h3>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Search Input */}
            <div className="relative flex-grow w-full sm:w-auto">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search career..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-blue-500 focus:border-blue-500 text-base text-gray-800 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Stream Filter */}
            <div>
              <label htmlFor="stream-select" className="sr-only">Select Stream</label> {/* Hidden label for accessibility */}
              <select
                id="stream-select"
                className="px-5 py-3 rounded-xl border border-gray-300 bg-white text-gray-800 shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base w-full sm:w-auto"
                value={selectedStream}
                onChange={(e) => setSelectedStream(e.target.value)}
              >
                {streamOptions.map(stream => (
                  <option key={stream} value={stream}>{stream}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <label htmlFor="type-select" className="sr-only">Select Type</label> {/* Hidden label for accessibility */}
              <select
                id="type-select"
                className="px-5 py-3 rounded-xl border border-gray-300 bg-white text-gray-800 shadow-sm focus:ring-blue-500 focus:border-blue-500 text-base w-full sm:w-auto"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                {typeOptions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Career Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCareers.length > 0 ? (
            filteredCareers.map(career => (
              <div
                key={career.id}
                className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer border border-gray-200 animate-fade-in-up"
                onClick={() => navigateTo('careerDetail', career.id)}
              >
                <img
                  src={career.image}
                  alt={career.name}
                  className="w-full h-48 object-cover object-center"
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x250/cccccc/000000?text=Image+Not+Found'; }}
                />
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
                    {career.icon && <span className="mr-2 text-3xl">{career.icon}</span>}
                    {career.name}
                  </h2>
                  <p className="text-gray-600 mb-4 text-sm">{career.tagline}</p>
                  <div className="flex items-center text-gray-700 text-base mb-2">
                    <AcademicCapIcon className="h-5 w-5 mr-2 text-blue-500" />
                    <span className="font-medium">Stream:</span> {career.stream}
                  </div>
                  <div className="flex items-center text-gray-700 text-base">
                    <ChartBarIcon className="h-5 w-5 mr-2 text-green-500" />
                    <span className="font-medium">Avg. Salary:</span> ₹{career.averageSalary?.toLocaleString('en-IN')}
                  </div>
                  <div className="flex items-center text-gray-700 text-base mt-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      career.type === 'Govt' ? 'bg-blue-100 text-blue-800' :
                      career.type === 'Private' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800' // Default for Freelance or others
                    }`}>
                      {career.type}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-xl text-gray-600 py-10 animate-fade-in">No careers found matching your search criteria.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CareerExplorer;
