import React, { useState, useEffect } from 'react';
import { Briefcase, MapPin, Search, IndianRupee, Bookmark } from 'lucide-react';

function JobListingPage({ navigateTo }) {
  // State for live data, loading, and errors
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // States for filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [filteredJobs, setFilteredJobs] = useState([]);

  // 1. Fetch live jobs from the backend API
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        // ===============================================================
        // *** THIS IS THE FINAL CORRECTED URL ***
        // The port is now 5000, which points to your main server (server.js)
        // that is configured to talk to your main website.
        // ===============================================================
        const response = await fetch('http://localhost:4000/api/public/jobs'); 
        
        if (!response.ok) {
          const errorText = response.statusText || 'Could not fetch jobs from the server.';
          throw new Error(errorText);
        }
        const data = await response.json();
        setJobs(data);
        setFilteredJobs(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // 2. Apply filters whenever user input changes
  useEffect(() => {
    const results = jobs.filter((job) => {
      const companyName = job.employer?.companyName || '';

      const matchesSearch =
        job.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        companyName.toLowerCase().includes(searchTerm.toLowerCase());

      const jobCategory = (companyName.toLowerCase().includes('government') || companyName.toLowerCase().includes('commission')) ? 'Sarkari' : 'Private';
      
      const matchesType =
        jobTypeFilter === 'All' || jobCategory === jobTypeFilter;

      const matchesLocation =
        locationFilter === '' || job.location.toLowerCase().includes(locationFilter.toLowerCase());

      return matchesSearch && matchesType && matchesLocation;
    });
    setFilteredJobs(results);
  }, [searchTerm, jobTypeFilter, locationFilter, jobs]);

  // Helper to format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) return <div className="text-center p-20 text-xl">Loading...</div>;
  if (error) return <div className="text-center p-20 text-xl text-red-500">{error}</div>;

  return (
    <div className="bg-gray-50">
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Latest Job Openings</h2>
          <p className="text-center text-lg text-gray-600 mb-10">
            Find your dream job, whether it's Private or Government!
          </p>

          {/* Search and Filter Section */}
          <div className="mb-10 p-6 bg-white rounded-xl shadow-lg border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="md:col-span-2">
              <label htmlFor="search" className="block text-gray-700 text-sm font-medium mb-2">Search Job Title or Company</label>
              <div className="relative">
                <input
                  type="text"
                  id="search"
                  placeholder="e.g., Software Developer, Bank PO"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="jobType" className="block text-gray-700 text-sm font-medium mb-2">Job Type</label>
              <select
                id="jobType"
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Types</option>
                <option value="Private">Private Jobs</option>
                <option value="Sarkari">Sarkari Jobs</option>
              </select>
            </div>

            <div>
              <label htmlFor="location" className="block text-gray-700 text-sm font-medium mb-2">Location</label>
              <input
                type="text"
                id="location"
                placeholder="e.g., Bengaluru, Delhi"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Job Listings Grid */}
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredJobs.map((job) => {
                const jobCategory = (job.employer?.companyName.toLowerCase().includes('government') || job.employer?.companyName.toLowerCase().includes('commission')) ? 'Sarkari' : 'Private';
                const tagColor = jobCategory === 'Sarkari' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';

                return (
                  <div key={job._id} className="bg-white p-6 rounded-xl shadow-md border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1">
                    <div className="flex-grow">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-semibold text-gray-800">{job.jobTitle}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${tagColor}`}>{jobCategory}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2 flex items-center"><Briefcase className="h-4 w-4 mr-2 text-gray-500" /> {job.employer?.companyName}</p>
                      <p className="text-gray-600 text-sm mb-3 flex items-center"><MapPin className="h-4 w-4 mr-2 text-gray-500" /> {job.location}</p>
                      <p className="text-blue-700 font-medium text-base mb-4 flex items-center"><IndianRupee className="h-4 w-4 mr-1 text-blue-700" /> {job.salaryRange || 'Not Disclosed'}</p>
                      <p className="text-gray-600 text-sm flex-grow mb-4 line-clamp-3">{job.description}</p>
                    </div>
                    <div className="border-t-2 border-gray-100 pt-4 flex justify-between items-center mt-auto">
                      <span className="text-xs text-gray-500">Posted: {formatDate(job.createdAt)}</span>
                      <button
                        onClick={() => navigateTo('jobDetail', job._id)}
                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                      >
                        View Details <Bookmark className="ml-2 h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-600 text-lg">
              <p>No job openings found for your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobListingPage;
