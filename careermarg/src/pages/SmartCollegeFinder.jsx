import React, { useState, useCallback, useEffect } from 'react';
import { MagnifyingGlassIcon, AcademicCapIcon, MapPinIcon, StarIcon, ChevronDownIcon, HomeModernIcon, BuildingOffice2Icon, MegaphoneIcon, RocketLaunchIcon, BookOpenIcon } from '@heroicons/react/24/outline'; // Corrected GraduationCapIcon to AcademicCapIcon

// Define API base URL
const API_BASE_URL = 'http://localhost:4000'; // <--- Make sure this matches your backend server URL!

// List of common entrance exams and categories (These can remain client-side or be fetched from backend if dynamic)
const entranceExams = [
  { name: 'None', value: '' },
  { name: 'JEE Main', value: 'JEE Main' },
  { name: 'JEE Advanced', value: 'JEE Advanced' },
  { name: 'NEET', value: 'NEET' },
  { name: 'CLAT', value: 'CLAT' },
  { name: 'CAT', value: 'CAT' },
  { name: 'SNAP', value: 'SNAP' },
  { name: 'CUET', value: 'CUET' },
  { name: 'SRMJEE', value: 'SRMJEE' },
  // Add more exams as needed
];

const categories = [
  { name: 'Select Category', value: '' },
  { name: 'General', value: 'General' },
  { name: 'OBC', value: 'OBC' },
  { name: 'SC', value: 'SC' },
  { name: 'ST', value: 'ST' },
  { name: 'EWS', value: 'EWS' },
  { name: 'PwD', value: 'PwD' },
];

const careerFields = [
  { name: 'All', value: '' },
  { name: 'Engineering', value: 'Engineering' },
  { name: 'Medical', value: 'Medical' },
  { name: 'Law', value: 'Law' },
  { name: 'Management', value: 'Management' },
  { name: 'Arts', value: 'Arts' },
  { name: 'Science', value: 'Science' },
  // Add more career fields as needed
];

const states = [
  { name: 'All', value: '' },
  { name: 'Andhra Pradesh', value: 'Andhra Pradesh' },
  { name: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
  { name: 'Assam', value: 'Assam' },
  { name: 'Bihar', value: 'Bihar' },
  { name: 'Chhattisgarh', value: 'Chhattisgarh' },
  { name: 'Goa', value: 'Goa' },
  { name: 'Gujarat', value: 'Gujarat' },
  { name: 'Haryana', value: 'Haryana' },
  { name: 'Himachal Pradesh', value: 'Himachal Pradesh' },
  { name: 'Jharkhand', value: 'Jharkhand' },
  { name: 'Karnataka', value: 'Karnataka' },
  { name: 'Kerala', value: 'Kerala' },
  { name: 'Madhya Pradesh', value: 'Madhya Pradesh' },
  { name: 'Maharashtra', value: 'Maharashtra' },
  { name: 'Manipur', value: 'Manipur' },
  { name: 'Meghalaya', value: 'Meghalaya' },
  { name: 'Mizoram', value: 'Mizoram' },
  { name: 'Nagaland', value: 'Nagaland' },
  { name: 'Odisha', value: 'Odisha' },
  { name: 'Punjab', value: 'Punjab' },
  { name: 'Rajasthan', value: 'Rajasthan' },
  { name: 'Sikkim', value: 'Sikkim' },
  { name: 'Tamil Nadu', value: 'Tamil Nadu' },
  { name: 'Telangana', value: 'Telangana' },
  { name: 'Tripura', value: 'Tripura' },
  { name: 'Uttar Pradesh', value: 'Uttar Pradesh' },
  { name: 'Uttarakhand', value: 'Uttarakhand' },
  { name: 'West Bengal', value: 'West Bengal' },
  { name: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
  { name: 'Chandigarh', value: 'Chandigarh' },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
  { name: 'Delhi', value: 'Delhi' },
  { name: 'Lakshadweep', value: 'Lakshadweep' },
  { name: 'Puducherry', value: 'Puducherry' },
  // Add more states/UTs as needed
];


// SmartCollegeFinder component
function SmartCollegeFinder({ navigateTo }) {
  // State to store colleges fetched from the API
  const [colleges, setColleges] = useState([]);
  // Loading state to show spinner while data is being fetched
  const [loading, setLoading] = useState(true);
  // Error state to display any fetching errors
  const [error, setError] = useState(null);

  const [searchCriteria, setSearchCriteria] = useState({
    career: '',
    state: '',
    marks: '',
    type: 'All',
    hostel: 'All',
    rating: 0,
    selectedExam: '',
    examScore: '',
    category: '',
  });
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchMessage, setSearchMessage] = useState('');

  // useEffect to fetch college data when the component mounts
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        setLoading(true); // Set loading to true before fetching
        setError(null);    // Clear any previous errors

        const response = await fetch(`${API_BASE_URL}/api/colleges`); // Fetch from the new backend endpoint
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setColleges(data); // Set the fetched colleges to state
        setFilteredColleges(data); // Initially, show all colleges
        console.log("Colleges fetched successfully:", data);
      } catch (err) {
        console.error("Error fetching colleges:", err);
        setError(`Failed to load colleges: ${err.message}. Please ensure your backend server is running and accessible.`);
      } finally {
        setLoading(false); // Set loading to false after fetching (success or error)
      }
    };
    fetchColleges();
  }, []); // Empty dependency array means this effect runs only once after the initial render

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSearchCriteria({ ...searchCriteria, [name]: value });
    setSearchMessage(''); // Clear message on new input
  };

  // Handle search logic
  const handleSearch = (e) => {
    e.preventDefault();
    setSearchPerformed(true);
    setSearchMessage(''); // Clear previous search message

    // Filter the 'colleges' state (data fetched from API)
    const results = colleges.filter((college) => {
      // General filters
      const matchesCareer = searchCriteria.career === '' || college.career === searchCriteria.career;
      const matchesState = searchCriteria.state === '' || college.state === searchCriteria.state;
      const matchesType = searchCriteria.type === 'All' || college.type === searchCriteria.type;
      const matchesHostel = searchCriteria.hostel === 'All' || (searchCriteria.hostel === 'Yes' && college.hostel) || (searchCriteria.hostel === 'No' && !college.hostel);
      const matchesRating = college.rating >= parseInt(searchCriteria.rating);

      // Exam-specific filtering logic
      let matchesExamCriteria = true;
      if (searchCriteria.selectedExam && searchCriteria.examScore && searchCriteria.category) {
        const userExamScore = parseInt(searchCriteria.examScore);
        const userCategory = searchCriteria.category;

        const acceptedExam = college.acceptedExams?.find(
          (exam) => exam.examName === searchCriteria.selectedExam
        );

        if (acceptedExam) {
          const categoryCutoff = acceptedExam.cutoffs?.find(
            (cutoff) => cutoff.category === userCategory
          );

          if (categoryCutoff) {
            if (categoryCutoff.cutoffRank !== undefined) {
              matchesExamCriteria = userExamScore <= categoryCutoff.cutoffRank;
            } else if (categoryCutoff.cutoffScore !== undefined) {
              matchesExamCriteria = userExamScore >= categoryCutoff.cutoffScore;
            } else if (categoryCutoff.cutoffPercentile !== undefined) {
              matchesExamCriteria = userExamScore >= categoryCutoff.cutoffPercentile;
            } else {
              matchesExamCriteria = false;
            }
          } else {
            matchesExamCriteria = false;
          }
        } else {
          matchesExamCriteria = false;
        }
      } else if (searchCriteria.marks) {
        matchesExamCriteria = college.minMarksGeneral <= parseInt(searchCriteria.marks);
      } else {
        matchesExamCriteria = true;
      }

      return matchesCareer && matchesState && matchesType && matchesHostel && matchesRating && matchesExamCriteria;
    });

    setFilteredColleges(results);

    if (results.length === 0) {
      setSearchMessage('No colleges found matching your search criteria. Please change your filters.');
    } else {
      setSearchMessage(`${results.length} colleges found for you!`);
    }
  };

  // Display loading indicator
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-12 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-600"></div>
        <p className="mt-6 text-xl text-gray-700 font-semibold">Loading top colleges for you...</p>
      </div>
    );
  }

  // Display error message
  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center text-red-600 bg-red-50 rounded-lg shadow-md border border-red-200">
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
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>

        {/* Hero Section */}
        <div className="text-center mb-10 bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 rounded-2xl shadow-lg animate-fade-in-down">
          <AcademicCapIcon className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-float" /> {/* Changed to AcademicCapIcon */}
          <h2 className="text-4xl font-extrabold mb-3 leading-tight">
            Find Your Perfect College
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Discover top colleges that match your academic profile, career aspirations, and personal preferences.
          </p>
        </div>

        {/* Why Choose Us Section */}
        <div className="mb-12 p-8 bg-purple-50 rounded-2xl shadow-md border border-purple-100 animate-fade-in">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Why Choose Our College Finder?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in">
                <RocketLaunchIcon className="h-10 w-10 text-purple-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Personalized Matches</h4>
              <p className="text-gray-600 text-sm">Get recommendations tailored to your unique academic background and interests.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-100">
                <BookOpenIcon className="h-10 w-10 text-purple-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Comprehensive Database</h4>
              <p className="text-gray-600 text-sm">Access a vast collection of colleges across various streams and states.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-200">
                <MegaphoneIcon className="h-10 w-10 text-purple-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Easy Application Links</h4>
              <p className="text-gray-600 text-sm">Direct links to apply to your chosen colleges, simplifying the process.</p>
            </div>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-12 p-8 bg-gray-50 rounded-2xl shadow-inner grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
          <h3 className="md:col-span-3 text-2xl font-bold text-center text-gray-800 mb-4">
            Your College Search Criteria
          </h3>
          {/* Career Field Dropdown */}
          <div>
            <label htmlFor="career" className="block text-gray-700 text-sm font-medium mb-2">Career Field</label>
            <select
              name="career"
              id="career"
              value={searchCriteria.career}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              {careerFields.map((field) => (
                <option key={field.value} value={field.value}>{field.name}</option>
              ))}
            </select>
          </div>
          {/* State Dropdown */}
          <div>
            <label htmlFor="state" className="block text-gray-700 text-sm font-medium mb-2">State</label>
            <select
              name="state"
              id="state"
              value={searchCriteria.state}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              {states.map((s) => (
                <option key={s.value} value={s.value}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="type" className="block text-gray-700 text-sm font-medium mb-2">College Type</label>
            <select
              name="type"
              id="type"
              value={searchCriteria.type}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              <option value="All">All</option>
              <option value="Govt">Government</option>
              <option value="Private">Private</option>
              <option value="Deemed">Deemed</option>
            </select>
          </div>
          <div>
            <label htmlFor="hostel" className="block text-gray-700 text-sm font-medium mb-2">Hostel Available</label>
            <select
              name="hostel"
              id="hostel"
              value={searchCriteria.hostel}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
          <div>
            <label htmlFor="rating" className="block text-gray-700 text-sm font-medium mb-2">Min. Rating (1-5)</label>
            <input
              type="number"
              name="rating"
              id="rating"
              min="0"
              max="5"
              placeholder="e.g., 4"
              value={searchCriteria.rating}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
            />
          </div>

          {/* New: Exam-based Filters */}
          <div>
            <label htmlFor="selectedExam" className="block text-gray-700 text-sm font-medium mb-2">Entrance Exam</label>
            <select
              name="selectedExam"
              id="selectedExam"
              value={searchCriteria.selectedExam}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              {entranceExams.map((exam) => (
                <option key={exam.value} value={exam.value}>{exam.name}</option>
              ))}
            </select>
          </div>

          {searchCriteria.selectedExam === '' ? ( // Show general marks if no exam selected
            <div>
              <label htmlFor="marks" className="block text-gray-700 text-sm font-medium mb-2">Min. Marks/Percentile</label>
              <input
                type="number"
                name="marks"
                id="marks"
                placeholder="e.g., 85"
                value={searchCriteria.marks}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              />
            </div>
          ) : ( // Show exam score and category if an exam is selected
            <>
              <div>
                <label htmlFor="examScore" className="block text-gray-700 text-sm font-medium mb-2">Exam Score/Rank</label>
                <input
                  type="number"
                  name="examScore"
                  id="examScore"
                  placeholder="e.g., 9500 (Rank) or 680 (Score)"
                  value={searchCriteria.examScore}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-gray-700 text-sm font-medium mb-2">Category</label>
                <select
                  name="category"
                  id="category"
                  value={searchCriteria.category}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="md:col-span-3 flex justify-center mt-6">
            <button
              type="submit"
              className="px-8 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center"
            >
              <MagnifyingGlassIcon className="h-5 w-5 mr-2" /> Find Colleges
            </button>
          </div>
        </form>

        {/* Search Feedback Message */}
        {searchPerformed && searchMessage && (
          <div className={`text-center py-4 text-lg font-semibold animate-fade-in ${filteredColleges.length > 0 ? 'text-green-700' : 'text-red-600'}`}>
            {searchMessage}
          </div>
        )}

        {/* College List */}
        {searchPerformed && (
          <div className="mt-8">
            {filteredColleges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredColleges.map((college) => (
                  <div key={college.id} className="bg-white p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1 animate-fade-in-up">
                    <div className="flex items-center mb-4">
                      <img src={college.logo} alt={`${college.name} Logo`} className="h-16 w-16 rounded-full mr-4 object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/64x64/cccccc/000000?text=Logo'; }} />
                      <div>
                        <h4 className="text-xl font-semibold text-gray-800">{college.name}</h4>
                        <p className="text-gray-600 text-sm flex items-center"><MapPinIcon className="h-4 w-4 mr-1" /> {college.location}</p>
                      </div>
                    </div>
                    <div className="text-gray-700 text-sm mb-4">
                      <p><strong>Career:</strong> {college.career}</p>
                      <p><strong>Type:</strong> {college.type}</p>
                      <p><strong>Hostel:</strong> {college.hostel ? 'Yes' : 'No'}</p>
                      <p className="flex items-center">
                        <strong>Rating:</strong> {college.rating} <StarIcon className="h-4 w-4 ml-1 text-yellow-500" />
                      </p>
                      {/* Display accepted exams and relevant cutoffs */}
                      {college.acceptedExams && college.acceptedExams.length > 0 && (
                        <div className="mt-2">
                          <p className="font-semibold text-gray-800">Accepted Exams:</p>
                          {college.acceptedExams.map((exam, idx) => (
                            <div key={idx} className="text-xs text-gray-600 ml-2">
                              - {exam.examName}:
                              {exam.cutoffs.map((cutoff, cIdx) => (
                                <span key={cIdx} className="ml-1">
                                  {cutoff.category}: {cutoff.cutoffRank || cutoff.cutoffScore || cutoff.cutoffPercentile}{cutoff.cutoffRank ? ' Rank' : (cutoff.cutoffPercentile ? '%' : '')} ({cutoff.year || 'Latest'})
                                </span>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <a
                      href={college.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center justify-center w-full"
                    >
                      Apply Now <AcademicCapIcon className="ml-2 h-4 w-4" />
                    </a>
                    {/* View Details Button */}
                    <button
                      onClick={() => navigateTo('collegeDetail', college.id)}
                      className="mt-2 px-5 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center justify-center w-full"
                    >
                      View Details <ChevronDownIcon className="ml-2 h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-600 text-lg animate-fade-in">
                {searchPerformed ? 'No colleges found matching your search criteria.' : 'Use the filters above to find colleges.'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SmartCollegeFinder;
