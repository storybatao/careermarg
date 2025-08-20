import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon, Briefcase, MapPin, DollarSign, CalendarDays, ClipboardCheck, Wrench, Building2, ArrowUpRight, CheckCircle } from 'lucide-react';
import ApplicationModal from '../components/ApplicationModal.jsx'; // 1. Import the new modal component

// Reusable component for a section with a heading
const SectionWrapper = ({ title, icon, children }) => (
    <div className="mt-8">
        <h3 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-100 flex items-center">
            {icon}
            <span className="ml-3">{title}</span>
        </h3>
        {children}
    </div>
);

function JobDetailPage({ navigateTo, jobId }) {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 2. Add state to control the modal and success message
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);

  useEffect(() => {
    if (!jobId) {
      setError('No Job ID provided.');
      setLoading(false);
      return;
    }

    const fetchJobDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:4000/api/public/jobs/${jobId}`);
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || 'Job not found.');
        }
        const data = await response.json();
        setJob(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetail();
  }, [jobId]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-96">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-xl text-gray-700 mt-4">Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-bold text-red-600 mb-4">Server Error</h2>
        <p className="text-xl text-red-500">{error || `Job not found or is not active`}</p>
        <button
          onClick={() => navigateTo('jobs')}
          className="mt-8 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2 inline" /> Back to Job Listings
        </button>
      </div>
    );
  }

  return (
    <>
        {/* 3. Conditionally render the Application Modal */}
        {isModalOpen && (
            <ApplicationModal
                jobId={job._id}
                jobTitle={job.jobTitle}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    setApplicationSuccess(true);
                }}
            />
        )}

        <div className="bg-slate-50 py-12">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-lg border border-slate-200">
                    
                    <button
                        onClick={() => navigateTo('jobs')}
                        className="mb-8 inline-flex items-center px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
                    >
                        <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Job Listings
                    </button>

                    {/* --- HEADER --- */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-extrabold text-slate-900">{job.jobTitle}</h1>
                        <div className="flex items-center text-slate-500 mt-2 text-lg">
                            <Building2 size={18} className="mr-2" />
                            <p>{job.employer?.companyName}</p>
                        </div>
                    </div>

                    {/* --- KEY DETAILS --- */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-10">
                        {/* ... (key details remain the same) ... */}
                    </div>

                    {/* --- SECTIONS --- */}
                    <SectionWrapper title="Job Description" icon={<ClipboardCheck size={20} />}>
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
                    </SectionWrapper>

                    {job.skillsRequired && job.skillsRequired.length > 0 && (
                        <SectionWrapper title="Skills Required" icon={<Wrench size={20} />}>
                            <div className="flex flex-wrap gap-3">
                                {job.skillsRequired.map((skill, index) => (
                                    <span key={index} className="bg-blue-100 text-blue-800 text-sm font-semibold px-4 py-1.5 rounded-md">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </SectionWrapper>
                    )}

                    {job.responsibilities && job.responsibilities.length > 0 && (
                         <SectionWrapper title="Key Responsibilities" icon={<ClipboardCheck size={20} />}>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 marker:text-blue-600">
                                {job.responsibilities.map((resp, index) => (
                                    <li key={index}>{resp}</li>
                                ))}
                            </ul>
                        </SectionWrapper>
                    )}

                    {/* --- 4. UPDATED APPLY SECTION --- */}
                    <div className="text-center mt-12">
                        {applicationSuccess ? (
                            <div className="p-4 bg-green-100 text-green-800 rounded-lg flex items-center justify-center">
                                <CheckCircle className="h-6 w-6 mr-3" />
                                <p className="font-semibold">Your application has been submitted successfully!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="inline-flex items-center px-10 py-4 bg-green-600 text-white text-lg font-bold rounded-xl shadow-lg hover:bg-green-700 transition-transform hover:scale-105"
                                >
                                    Apply on CareerMarg
                                </button>
                                <a
                                    href={job.companyWebsite || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block text-sm text-slate-500 hover:text-blue-600"
                                >
                                    or Visit Company Website <ArrowUpRight className="ml-1 h-4 w-4 inline" />
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </>
  );
}

export default JobDetailPage;
