import React, { useState, useEffect, useMemo } from 'react';
import { MagnifyingGlassIcon, AcademicCapIcon, CurrencyRupeeIcon, ArrowTopRightOnSquareIcon, ExclamationTriangleIcon, CalendarDaysIcon, TagIcon, GiftIcon, LightBulbIcon, CheckCircleIcon, TrophyIcon } from '@heroicons/react/24/outline'; // Added more Heroicons
import axios from 'axios';

// Define the base URL for your backend API
const API_BASE_URL = 'http://localhost:4000';

// ScholarshipFinder component
function ScholarshipFinder() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStream, setSelectedStream] = useState('All');
  const [allScholarships, setAllScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`${API_BASE_URL}/api/v1/scholarships/all`);
        setAllScholarships(response.data.scholarships || []);
      } catch (err) {
        console.error("Failed to fetch scholarships:", err);
        setError("Could not load scholarships. Please check if the backend server is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchScholarships();
  }, []);

  const filteredScholarships = useMemo(() => {
    return allScholarships.filter((scholarship) => {
      const matchesSearch =
        scholarship.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scholarship.eligibility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scholarship.provider.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || scholarship.category === selectedCategory;
      const matchesStream = selectedStream === 'All' || (scholarship.stream && scholarship.stream.includes(selectedStream));
      return matchesSearch && matchesCategory && matchesStream;
    });
  }, [searchTerm, selectedCategory, selectedStream, allScholarships]);

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Merit-Based': return 'from-blue-500 to-indigo-600';
      case 'Need-Based': return 'from-green-500 to-emerald-600';
      case 'Category-Based': return 'from-purple-500 to-violet-600';
      case 'Special Category': return 'from-orange-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
          <p className="mt-6 text-lg text-gray-600">Searching for amazing scholarships for you...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-10 px-4 bg-red-50 text-red-800 rounded-lg border border-red-200 animate-fade-in">
          <ExclamationTriangleIcon className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-xl font-semibold mb-2">Oops! Something went wrong.</h3>
          <p>{error}</p>
        </div>
      );
    }

    if (filteredScholarships.length > 0) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredScholarships.map((scholarship) => (
            <div
              key={scholarship._id || scholarship.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 overflow-hidden flex flex-col animate-fade-in-up"
            >
              <div className={`bg-gradient-to-r ${getCategoryColor(scholarship.category)} p-5 text-white`}>
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold leading-tight">{scholarship.name}</h3>
                    <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold">
                        {scholarship.category}
                    </div>
                </div>
                <p className="text-sm mt-2 opacity-90 flex items-center gap-2">
                  <AcademicCapIcon className="h-4 w-4" /> Provider: {scholarship.provider}
                </p>
              </div>
              
              <div className="p-6 flex-grow flex flex-col">
                <div className="mb-4">
                  <p className="text-gray-700 text-sm"><span className="font-semibold text-gray-800">Eligibility:</span> {scholarship.eligibility}</p>
                </div>
                <div className="mt-auto pt-4 border-t border-gray-200 space-y-4">
                    <p className="text-indigo-800 font-bold text-xl flex items-center gap-2">
                        <CurrencyRupeeIcon className="h-6 w-6 text-indigo-600" /> {scholarship.amount}
                    </p>
                    <p className="text-red-600 font-semibold text-sm flex items-center gap-2">
                        <CalendarDaysIcon className="h-5 w-5" /> Deadline: {new Date(scholarship.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <a
                  href={scholarship.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full text-center px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  Apply Now <ArrowTopRightOnSquareIcon className="h-5 w-5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="text-center py-20 animate-fade-in">
        <h3 className="text-2xl font-semibold text-gray-700">No scholarships found.</h3>
        <p className="mt-2 text-gray-500">Please adjust your search filters and try again.</p>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen font-inter">
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-blue-200 transform transition-all duration-300 hover:shadow-3xl relative overflow-hidden">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-40 -z-10"
               style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
          ></div>

          {/* Hero Section */}
          <div className="text-center mb-10 bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 rounded-2xl shadow-lg animate-fade-in-down">
            <GiftIcon className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-float" />
            <h2 className="text-4xl font-extrabold mb-3 leading-tight">
              Unlock Your Educational Dreams
            </h2>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              Find and apply for the perfect scholarships to fund your academic journey.
            </p>
          </div>

          {/* How It Works Section */}
          <div className="mb-12 p-8 bg-purple-50 rounded-2xl shadow-md border border-purple-100 animate-fade-in">
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
              How Our Scholarship Finder Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in">
                  <MagnifyingGlassIcon className="h-10 w-10 text-purple-700" />
                </div>
                <h4 className="font-semibold text-lg text-gray-800 mb-2">1. Search & Filter</h4>
                <p className="text-gray-600 text-sm">Easily search by keywords or filter by category and stream.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-100">
                  <LightBulbIcon className="h-10 w-10 text-purple-700" />
                </div>
                <h4 className="font-semibold text-lg text-gray-800 mb-2">2. Discover Matches</h4>
                <p className="text-gray-600 text-sm">Find scholarships that perfectly match your profile and needs.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-purple-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-200">
                  <TrophyIcon className="h-10 w-10 text-purple-700" />
                </div>
                <h4 className="font-semibold text-lg text-gray-800 mb-2">3. Apply & Succeed</h4>
                <p className="text-gray-600 text-sm">Access direct application links and secure your financial aid.</p>
              </div>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="mb-12 p-8 bg-gray-50 rounded-2xl shadow-inner border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6 items-end animate-fade-in-up">
            <h3 className="md:col-span-3 text-2xl font-bold text-center text-gray-800 mb-4">
              Find Your Ideal Scholarship
            </h3>
            <div className="md:col-span-1">
              <label htmlFor="search" className="block text-gray-800 text-sm font-semibold mb-2">Search Scholarship</label>
              <div className="relative">
                <input
                  type="text"
                  id="search"
                  placeholder="e.g., Reliance, Post-Matric"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 pl-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition shadow-sm"
                />
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="category" className="block text-gray-800 text-sm font-semibold mb-2">Category</label>
              <select
                id="category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white shadow-sm"
              >
                <option value="All">All Categories</option>
                <option value="Merit-Based">Merit-Based</option>
                <option value="Need-Based">Need-Based</option>
                <option value="Category-Based">Category-Based (SC/ST/OBC)</option>
                <option value="Special Category">Special Category (Sports/Disability)</option>
              </select>
            </div>

            <div>
              <label htmlFor="stream" className="block text-gray-800 text-sm font-semibold mb-2">Stream</label>
              <select
                id="stream"
                value={selectedStream}
                onChange={(e) => setSelectedStream(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white shadow-sm"
              >
                <option value="All">All Streams</option>
                <option value="Science">Science</option>
                <option value="Engineering">Engineering</option>
                <option value="Medical">Medical</option>
                <option value="Commerce">Commerce</option>
                <option value="Arts">Arts</option>
              </select>
            </div>
            <div className="md:col-span-3 flex justify-center mt-6">
              <button
                type="button" // Changed to type="button" as it's not a form submit button for the whole form
                onClick={() => { /* Trigger search if needed, or let filters update automatically */ }}
                className="px-8 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center"
              >
                <MagnifyingGlassIcon className="h-5 w-5 mr-2" /> Apply Filters
              </button>
            </div>
          </div>
          
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default ScholarshipFinder;
