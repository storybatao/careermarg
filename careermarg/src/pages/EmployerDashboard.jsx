import React, { useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { Briefcase, Users, CheckCircle, ArrowLeft, Building2, Mail, Phone, Globe, Edit, LogOut, LayoutDashboard, Settings, PlusCircle, CalendarDays, MapPin, DollarSign, Download, Bell, BellOff, Link as LinkIcon, Clock, FileText, Lock, UploadCloud } from 'lucide-react';
import EmployerSidebar from '../components/EmployerSidebar';
import PostJobPage from './PostJobPage';
import InterviewAnalytics from '../components/InterviewAnalytics';
import ViewJobDetailsModal from '../components/ViewJobDetailsModal';
import EditJobModal from '../components/EditJobModal';
import ApplicantListPage from './ApplicantListPage';
import NotificationDropdown from '../components/NotificationDropdown';
import JobAnalytics from './JobAnalytics';
import TodaysInterviews from '../components/TodaysInterviews';
import EmailTemplates from '../components/EmailTemplates';
import EmployerTeamAndRoles from './EmployerTeamAndRoles';
import EmployerTeamHubPage from './EmployerTeamHubPage';
import HelpAndSupportPage from './HelpAndSupportPage';
import EmployerBillingPage from './EmployerBillingPage';
import TalentPoolPage from './TalentPoolPage';
import OfferLetterTemplates from '../components/OfferLetterTemplates';
import OnboardingOversightPage from './OnboardingOversightPage';
import OnboardingDetailView from '../components/OnboardingDetailView';
import OnboardingTaskTemplates from './OnboardingTaskTemplates';
import EmployeeManagementPage from './EmployeeManagementPage';
import EmployeeProfilePage from './EmployeeProfilePage'; // *** 1. NEW COMPONENT IMPORTED ***


const API_BASE_URL = 'http://localhost:4000';

// (The StatCard, AccessDeniedPage, DashboardContent, etc., components remain unchanged)
const StatCard = ({ title, value, icon, colorClass, onClick }) => (
    <div
        onClick={onClick}
        className={`p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-shadow duration-300 flex items-center space-x-4 ${onClick ? 'cursor-pointer' : ''}`}
    >
        <div className={`p-3 rounded-full bg-opacity-20 flex-shrink-0 ${colorClass.includes('blue') ? 'bg-blue-100' : colorClass.includes('green') ? 'bg-green-100' : colorClass.includes('purple') ? 'bg-purple-100' : 'bg-gray-100'}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="mt-1 text-3xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const AccessDeniedPage = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-gray-50 rounded-lg border">
        <Lock size={48} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">Access Denied</h2>
        <p className="text-gray-600 mt-2">You do not have the necessary permissions to view this page.</p>
    </div>
);


const DashboardContent = ({ totalJobPostings, activeJobs, pendingApplications, setActivePage, setApplicationFilter, setJobFilter }) => (
    <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard
                title="Total Job Postings"
                value={totalJobPostings}
                icon={<Briefcase size={28} className="text-blue-600" />}
                colorClass="bg-blue-50"
                onClick={() => {
                    setActivePage('My Jobs');
                    setJobFilter('All');
                }}
            />
            <StatCard
                title="Active Jobs"
                value={activeJobs}
                icon={<CheckCircle size={28} className="text-green-600" />}
                colorClass="bg-green-50"
                onClick={() => {
                    setActivePage('My Jobs');
                    setJobFilter('Active');
                }}
            />
            <StatCard
                title="Pending Applications"
                value={pendingApplications}
                icon={<Users size={28} className="text-purple-600" />}
                colorClass="bg-purple-50"
                onClick={() => {
                    setActivePage('Applications');
                    setApplicationFilter('Applied');
                }}
            />
        </div>
        <InterviewAnalytics />
        <JobAnalytics />
    </>
);

const MyJobsContent = ({ setActivePage, navigateTo, onViewApplicants, initialStatusFilter, userRole }) => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [jobsError, setJobsError] = useState('');
    const [jobStatusFilter, setJobStatusFilter] = useState(initialStatusFilter || 'All');
    const [selectedJobForDetails, setSelectedJobForDetails] = useState(null);
    const [selectedJobForEdit, setSelectedJobForEdit] = useState(null);

    const fetchMyJobsAndApplications = useCallback(async () => {
        setLoadingJobs(true);
        setJobsError('');
        const token = localStorage.getItem('employerToken');

        if (!token) {
            setJobsError('Authentication required. Please log in.');
            setLoadingJobs(false);
            navigateTo('employerLogin');
            return;
        }

        try {
            const jobsUrl = jobStatusFilter === 'All' ? `${API_BASE_URL}/api/employer/jobs` : `${API_BASE_URL}/api/employer/jobs?status=${jobStatusFilter}`;
            const [jobsResponse, appsResponse] = await Promise.all([
                fetch(jobsUrl, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/applications`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            const jobsData = await jobsResponse.json();
            const appsData = await appsResponse.json();
            if (!jobsResponse.ok) {
                 if (jobsResponse.status === 401 || jobsResponse.status === 403) {
                    localStorage.removeItem('employerToken');
                    navigateTo('employerLogin');
                }
                throw new Error(jobsData.message || 'Failed to fetch your jobs.');
            }
            if (!appsResponse.ok) throw new Error(appsData.message || 'Failed to fetch applications.');
            setJobs(jobsData.jobs);
            setApplications(appsData);
        } catch (err) {
            setJobsError(err.message);
            console.error('Error fetching data:', err);
        } finally {
            setLoadingJobs(false);
        }
    }, [navigateTo, jobStatusFilter]);

    useEffect(() => {
        fetchMyJobsAndApplications();
    }, [fetchMyJobsAndApplications]);
    
    useEffect(() => {
        if (initialStatusFilter) {
            setJobStatusFilter(initialStatusFilter);
        }
    }, [initialStatusFilter]);

    const handleJobUpdated = (updatedJob) => {
        setJobs(prevJobs => prevJobs.map(job => job._id === updatedJob._id ? updatedJob : job));
    };

    const handleJobStatusUpdate = async (jobId, newStatus) => {
        const token = localStorage.getItem('employerToken');
        if (!window.confirm(`Are you sure you want to change the status to '${newStatus}'?`)) {
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/jobs/${jobId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update job status.');
            }
            setJobs(prevJobs => prevJobs.map(job => job._id === jobId ? { ...job, status: newStatus } : job));
        } catch (err) {
            console.error('Error updating job status:', err);
            alert(`Error: ${err.message}`);
        }
    };

    const getApplicantCount = (jobId) => {
        return applications.filter(app => app.job === jobId || app.job?._id === jobId).length;
    };

    if (loadingJobs) {
        return (
            <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 flex items-center justify-center h-64">
                <p className="text-xl text-blue-800 animate-pulse">Loading your jobs...</p>
            </section>
        );
    }

    if (jobsError) {
        return (
            <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center h-64">
                <p className="text-xl text-red-700 font-semibold mb-4">{jobsError}</p>
                <button
                    onClick={() => navigateTo('employerLogin')}
                    className="px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
                >
                    Go to Login
                </button>
            </section>
        );
    }

    return (
        <>
            {selectedJobForDetails && <ViewJobDetailsModal job={selectedJobForDetails} onClose={() => setSelectedJobForDetails(null)} />}
            {selectedJobForEdit && <EditJobModal job={selectedJobForEdit} onClose={() => setSelectedJobForEdit(null)} onJobUpdated={handleJobUpdated} />}
            <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-3">
                        <Briefcase size={24} className="text-blue-600" />
                        <span>My Job Listings</span>
                    </h2>
                    {userRole?.permissions?.jobs?.create && (
                        <button
                            onClick={() => setActivePage('Post New Job')}
                            className="px-5 py-2 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
                        >
                            <PlusCircle size={20} />
                            <span>Post New Job</span>
                        </button>
                    )}
                </div>
                <p className="text-gray-600 mb-4">Here you can view, edit, or see applicants for your job postings.</p>
                {jobs.length === 0 ? (
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-gray-500 text-center py-12 mt-6">
                        <p className="text-lg mb-2">You haven't posted any jobs yet.</p>
                        {userRole?.permissions?.jobs?.create && (
                            <button
                                onClick={() => setActivePage('Post New Job')}
                                className="px-4 py-2 font-semibold text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors duration-200"
                            >
                                Post Your First Job
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                        {jobs.map(job => {
                            const applicantCount = getApplicantCount(job._id);
                            return (
                                <div key={job._id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col justify-between transition-all hover:shadow-xl hover:-translate-y-1">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800 mb-2">{job.jobTitle}</h3>
                                        <p className="text-sm text-gray-600 flex items-center mb-1"><MapPin size={16} className="mr-2 text-gray-500" /> {job.location}</p>
                                        <div className={`inline-block px-3 py-1 text-xs font-semibold rounded-full mb-3 ${
                                            job.status === 'Active' ? 'bg-green-100 text-green-800' :
                                            job.status === 'Pending Review' ? 'bg-yellow-100 text-yellow-800' :
                                            job.status === 'Closed' ? 'bg-gray-100 text-gray-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>{job.status}</div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <button onClick={() => onViewApplicants(job._id)} className="w-full mb-2 px-3 py-2 text-sm font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors duration-200 flex items-center justify-center">
                                            <Users size={16} className="mr-2" />
                                            View Applicants ({applicantCount})
                                        </button>
                                        <div className="flex space-x-2">
                                            {job.status === 'Active' && userRole?.permissions?.jobs?.edit && (
                                                <button onClick={() => handleJobStatusUpdate(job._id, 'Closed')} className="flex-1 px-3 py-2 text-sm font-medium text-red-600 border border-red-600 rounded-md hover:bg-red-50 transition-colors duration-200">Close</button>
                                            )}
                                            {job.status === 'Closed' && userRole?.permissions?.jobs?.edit && (
                                                <button onClick={() => handleJobStatusUpdate(job._id, 'Active')} className="flex-1 px-3 py-2 text-sm font-medium text-green-600 border border-green-600 rounded-md hover:bg-green-50 transition-colors duration-200">Renew</button>
                                            )}
                                            <button onClick={() => setSelectedJobForDetails(job)} className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors duration-200">Details</button>
                                            {userRole?.permissions?.jobs?.edit && (
                                                <button onClick={() => setSelectedJobForEdit(job)} className="flex-1 px-3 py-2 text-sm font-medium text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-50 transition-colors duration-200">Edit</button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </section>
        </>
    );
};

const ApplicationsContent = ({ navigateTo, initialFilterStatus }) => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState(initialFilterStatus || 'All');

    const fetchAllApplications = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/applications`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                if (response.headers.get("content-type")?.includes("application/json")) {
                    const data = await response.json();
                    throw new Error(data.message || 'Failed to fetch applications.');
                }
                throw new Error(`Server responded with status: ${response.status}`);
            }
            const data = await response.json();
            setApplications(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllApplications();
    }, [fetchAllApplications]);

    useEffect(() => {
        if (initialFilterStatus) {
            setStatusFilter(initialFilterStatus);
        }
    }, [initialFilterStatus]);

    const filteredApplications = applications.filter(app => statusFilter === 'All' || app.status === statusFilter);

    if (loading) return <div className="p-8 text-center text-blue-800 animate-pulse">Loading applications...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-3 mb-6">
                <Users size={24} className="text-purple-600" />
                <span>All Received Applications</span>
            </h2>
            <div className="mb-4">
                 <label htmlFor="applications-filter" className="sr-only">Filter by Status</label>
                 <select
                    id="applications-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="All">All Statuses</option>
                    <option value="Applied">Applied</option>
                    <option value="Viewed">Viewed</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Offered">Offered</option>
                    <option value="Hired">Hired</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>
            {filteredApplications.length === 0 ? (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                    No applications match the current filter.
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied For</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resume</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredApplications.map(app => (
                                <tr key={app._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{app.fullName}</div>
                                        <div className="text-sm text-gray-500">{app.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{app.job?.jobTitle || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <a href={`${API_BASE_URL}${app.resumeUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
                                            <Download size={16} className="mr-1" /> View
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                            {app.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
};

const CompanyProfileContent = ({ employerData, userRole }) => {
    if (!employerData) return <div className="p-8 text-center text-blue-800 animate-pulse">Loading profile...</div>;
    return (
        <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Company Profile</h2>
                {userRole?.permissions?.companyProfile?.edit && (
                    <button className="px-4 py-2 font-semibold text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors duration-200">
                        <Edit size={18} className="inline mr-2" /> Edit Profile
                    </button>
                )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 text-base">
                <p><span className="font-medium text-gray-900">Company Name:</span> {employerData.companyName}</p>
                <p><span className="font-medium text-gray-900">Email:</span> {employerData.email}</p>
                <p><span className="font-medium text-gray-900">Mobile:</span> {employerData.mobileNumber}</p>
                <p><span className="font-medium text-gray-900">Website:</span> {employerData.companyWebsite}</p>
                <p><span className="font-medium text-gray-900">Status:</span> {employerData.status}</p>
            </div>
        </section>
    );
};

const SettingsContent = ({ employerData, fetchEmployerData, userRole }) => {
    const [activeTab, setActiveTab] = useState('profile');
    
    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return userRole?.permissions?.settings?.edit ? <ProfileSettings employerData={employerData} fetchEmployerData={fetchEmployerData} /> : <AccessDeniedPage />;
            case 'templates':
                return userRole?.permissions?.settings?.view ? <EmailTemplates /> : <AccessDeniedPage />;
            case 'offerLetters':
            return userRole?.permissions?.settings?.edit ? <OfferLetterTemplates /> : <AccessDeniedPage />;
            case 'onboardingTasks':
                return userRole?.permissions?.settings?.edit ? <OnboardingTaskTemplates /> : <AccessDeniedPage />;
            case 'integrations':
                return userRole?.permissions?.settings?.edit ? <IntegrationsSettings employerData={employerData} fetchEmployerData={fetchEmployerData} /> : <AccessDeniedPage />;
            case 'notifications':
                 return userRole?.permissions?.settings?.edit ? <NotificationSettings employerData={employerData} /> : <AccessDeniedPage />;
            case 'billing':
                return userRole?.permissions?.settings?.billing
                    ? <EmployerBillingPage />
                    : <AccessDeniedPage />;
            case 'Talent Pool':
                return userRole.permissions?.talentPool?.view
                    ? <TalentPoolPage userRole={userRole} />
                    : <AccessDeniedPage />;
            default:
                return userRole?.permissions?.settings?.view ? <ProfileSettings employerData={employerData} fetchEmployerData={fetchEmployerData} /> : <AccessDeniedPage />;
        }
    };

    return (
        <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">Settings</h2>
            <p className="text-gray-600 mt-2">Manage your account settings, integrations, and templates here.</p>

            <div className="border-b border-gray-200 mt-6">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <button onClick={() => setActiveTab('profile')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'profile' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Profile</button>
                    <button onClick={() => setActiveTab('templates')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'templates' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Email Templates</button>
                    <button onClick={() => setActiveTab('offerLetters')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'offerLetters' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Offer Letter Templates</button>
                    <button onClick={() => setActiveTab('onboardingTasks')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'onboardingTasks' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Onboarding Tasks</button>
                    <button onClick={() => setActiveTab('integrations')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'integrations' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Integrations</button>
                    <button onClick={() => setActiveTab('notifications')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'notifications' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Notifications</button>
                    <button onClick={() => setActiveTab('billing')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'billing' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>Billing</button>
                </nav>
            </div>
            <div className="mt-6">
                {renderTabContent()}
            </div>
        </section>
    );
};

const ProfileSettings = ({ employerData, fetchEmployerData }) => {
    const [formData, setFormData] = useState({
        companyName: '',
        email: '',
        companyWebsite: '',
        mobileNumber: '',
        companyAbout: '',
        companyServices: [],
    });
    const [newService, setNewService] = useState('');
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (employerData) {
            setFormData({
                companyName: employerData.companyName || '',
                email: employerData.email || '',
                companyWebsite: employerData.companyWebsite || '',
                mobileNumber: employerData.mobileNumber || '',
                companyAbout: employerData.companyAbout || '',
                companyServices: employerData.companyServices || [],
            });
            setLogoPreview(employerData.companyLogo ? `${API_BASE_URL}${employerData.companyLogo}` : '');
        }
    }, [employerData]);

    const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleLogoFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            setLogoFile(file);
            setLogoPreview(URL.createObjectURL(file));
        } else {
            setMessage('Error: Please select a valid image file.');
        }
    };
    
    const handleDeleteLogo = async () => {
        if (!window.confirm("Are you sure you want to delete your company logo?")) return;
        setLoading(true);
        setMessage('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/profile/logo`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete logo.');
            setMessage('Logo deleted successfully!');
            setLogoFile(null);
            setLogoPreview('');
            fetchEmployerData();
        } catch (err) {
            setMessage(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleAddService = () => {
        if (newService.trim() && !formData.companyServices.includes(newService.trim())) {
            setFormData(prev => ({...prev, companyServices: [...prev.companyServices, newService.trim()]}));
            setNewService('');
        }
    };
    
    const handleRemoveService = (serviceToRemove) => {
        setFormData(prev => ({...prev, companyServices: prev.companyServices.filter(s => s !== serviceToRemove)}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        const token = localStorage.getItem('employerToken');

        try {
            if (logoFile) {
                const uploadFormData = new FormData();
                uploadFormData.append('logo', logoFile);
                const logoResponse = await fetch(`${API_BASE_URL}/api/employer/profile/logo`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: uploadFormData
                });
                if (!logoResponse.ok) throw new Error('Logo upload failed.');
            }

            const profileResponse = await fetch(`${API_BASE_URL}/api/employer/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (!profileResponse.ok) throw new Error('Failed to update profile details.');

            setMessage('Profile saved successfully!');
            fetchEmployerData();
            setLogoFile(null);

        } catch (err) {
            setMessage(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
                <div className="flex items-center gap-5 p-4 border rounded-lg bg-gray-50">
                    <img
                        src={logoPreview || 'https://placehold.co/100x100/e0e7ff/3730a3?text=Logo'}
                        alt="Logo Preview"
                        className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                    />
                    <div className="flex-grow">
                        <input type="file" id="logo-upload" className="hidden" onChange={handleLogoFileChange} accept="image/png, image/jpeg, image/svg+xml" />
                        <label htmlFor="logo-upload" className="cursor-pointer px-4 py-2 bg-white text-blue-600 font-semibold border border-blue-600 rounded-lg hover:bg-blue-50 flex items-center justify-center">
                            <UploadCloud size={16} className="mr-2" />
                            {logoPreview ? 'Change Logo' : 'Upload Logo'}
                        </label>
                        <p className="text-xs text-gray-500 mt-2">Recommended: Square image (PNG, JPG, SVG).</p>
                        {employerData?.companyLogo && (
                             <button type="button" onClick={handleDeleteLogo} className="mt-2 text-xs text-red-500 hover:underline">Remove Logo</button>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Company Name</label>
                    <input type="text" name="companyName" value={formData.companyName} onChange={handleFormChange} className="w-full mt-1 p-2 border rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleFormChange} className="w-full mt-1 p-2 border rounded-md" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
                    <input type="tel" name="mobileNumber" value={formData.mobileNumber} onChange={handleFormChange} className="w-full mt-1 p-2 border rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Company Website</label>
                    <input type="url" name="companyWebsite" value={formData.companyWebsite} onChange={handleFormChange} className="w-full mt-1 p-2 border rounded-md" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">About Your Company</label>
                <textarea name="companyAbout" value={formData.companyAbout} onChange={handleFormChange} rows="5" className="w-full mt-1 p-2 border rounded-md" placeholder="Describe your company's mission, vision, and values."></textarea>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Our Services / Products</label>
                <div className="flex mt-1">
                    <input type="text" value={newService} onChange={(e) => setNewService(e.target.value)} placeholder="Add a service and press Enter" onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleAddService(); }}} className="flex-grow p-2 border rounded-l-md" />
                    <button type="button" onClick={handleAddService} className="px-4 bg-gray-200 text-gray-800 rounded-r-md hover:bg-gray-300">Add</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {formData.companyServices.map((service, index) => (
                        <div key={index} className="flex items-center px-2 py-1 text-sm text-blue-800 bg-blue-100 rounded-full">
                            <span>{service}</span>
                            <button type="button" onClick={() => handleRemoveService(service)} className="ml-2 font-bold text-blue-600">&times;</button>
                        </div>
                    ))}
                </div>
            </div>

            {message && <p className={`text-sm font-semibold ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>{message}</p>}
            
            <div className="flex justify-end pt-4 border-t">
                <button type="submit" className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700" disabled={loading}>{loading ? 'Saving...' : 'Save Profile'}</button>
            </div>
        </form>
    );
};

const IntegrationsSettings = ({ employerData, fetchEmployerData }) => {
    const [googleAuthMessage, setGoogleAuthMessage] = useState('');

     useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const authStatus = urlParams.get('google_auth');
        if (authStatus === 'success') {
            setGoogleAuthMessage('✅ Google Calendar connected successfully!');
            fetchEmployerData();
        } else if (authStatus === 'error') {
            setGoogleAuthMessage('🔴 Failed to connect Google Calendar. Please try again.');
        }
        if (authStatus) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, [fetchEmployerData]);

    const handleConnectGoogle = () => {
        const token = localStorage.getItem('employerToken');
        window.location.href = `${API_BASE_URL}/api/auth/google?token=${token}`;
    };

    return (
        <div>
            {googleAuthMessage && <p className={`text-sm font-semibold mb-4 ${googleAuthMessage.includes('Failed') ? 'text-red-600' : 'text-green-600'}`}>{googleAuthMessage}</p>}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div>
                    <p className="font-medium text-gray-800">Google Calendar</p>
                    <p className="text-sm text-gray-500">Automatically create calendar events for scheduled interviews.</p>
                </div>
                <div>
                    {employerData?.google_refresh_token ? (
                        <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 font-semibold rounded-lg">
                            <CheckCircle size={18} />
                            <span>Connected</span>
                        </div>
                    ) : (
                        <button onClick={handleConnectGoogle} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Connect</button>
                    )}
                </div>
            </div>
        </div>
    );
};

const NotificationSettings = ({ employerData }) => {
    return <p>Manage your notification preferences here.</p>;
};


const EmployerDashboard = ({ navigateTo }) => {
    const [employerData, setEmployerData] = useState(null);
    const [totalJobPostings, setTotalJobPostings] = useState(0);
    const [activeJobs, setActiveJobs] = useState(0);
    const [pendingApplications, setPendingApplications] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activePage, setActivePage] = useState('Dashboard');
    const [viewingApplicantsForJobId, setViewingApplicantsForJobId] = useState(null);
    const [applicationFilter, setApplicationFilter] = useState('');
    const [jobFilter, setJobFilter] = useState('All');
    const [selectedOnboardingCandidate, setSelectedOnboardingCandidate] = useState(null);
    const [viewingEmployeeId, setViewingEmployeeId] = useState(null); // *** 2. NEW STATE ADDED ***

    const [userRole, setUserRole] = useState(null);
    
    const fetchEmployerData = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        if (!token) {
            setError('No authentication token found. Please log in.');
            setLoading(false);
            navigateTo('employerLogin');
            return;
        }

        try {
            const decodedToken = jwtDecode(token);
            if (decodedToken.role) {
                setUserRole(decodedToken.role);
            } else {
                setUserRole({ 
                    name: 'Owner',
                    permissions: {
                        dashboard: { view: true },
                        jobs: { view: true, create: true, edit: true, delete: true },
                        applications: { view: true, edit: true, status: true, email: true },
                        talentPool: { view: true },
                        team: { view: true, invite: true, edit: true, delete: true },
                        companyProfile: { view: true, edit: true },
                        settings: { view: true, edit: true, billing: true },
                        hub: { view: true }
                    }
                });
            }


            const [profileResponse, jobsResponse, applicationsResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/api/employer/profile`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/jobs`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/applications`, { headers: { 'Authorization': `Bearer ${token}` } }),
            ]);
            const profileData = await profileResponse.json();
            const jobsData = await jobsResponse.json();
            const applicationsData = await applicationsResponse.json();
            if (!profileResponse.ok) throw new Error(profileData.message || 'Failed to fetch employer profile.');
            if (!jobsResponse.ok) throw new Error(jobsData.message || 'Failed to fetch jobs.');
            if (!applicationsResponse.ok) throw new Error(applicationsData.message || 'Failed to fetch applications.');
            setEmployerData(profileData);
            setTotalJobPostings(jobsData.jobs.length);
            setActiveJobs(jobsData.jobs.filter(job => job.status === 'Active').length);
            setPendingApplications(applicationsData.filter(app => app.status === 'Applied').length);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching employer data:', err);
        } finally {
            setLoading(false);
        }
    }, [navigateTo]);

    useEffect(() => {
        fetchEmployerData();
    }, [fetchEmployerData]);

    const handleLogout = () => {
        const token = localStorage.getItem('employerToken');
        if (token) {
            try {
                const decodedToken = jwtDecode(token);
                if (decodedToken.role) {
                    navigateTo('employerTeamMemberLogin');
                } else {
                    navigateTo('employerLogin');
                }
            } catch (error) {
                console.error("Error decoding token on logout:", error);
                navigateTo('employerLogin');
            }
        }
        localStorage.removeItem('employerToken');
    };
    
    const handleSetActivePage = (page) => {
        setActivePage(page);
        setSelectedOnboardingCandidate(null);
        setViewingEmployeeId(null); // *** Also reset employee view ***
    };

    if (viewingApplicantsForJobId) {
        return (
             <div className="flex h-screen overflow-hidden font-inter bg-gray-50">
                <EmployerSidebar 
                    activePage={activePage} 
                    setActivePage={handleSetActivePage} 
                    employerData={employerData}
                    onLogout={handleLogout} 
                    userRole={userRole} 
                />
                <div className="flex-grow p-8 overflow-y-auto no-scrollbar">
                     <button 
                        onClick={() => setViewingApplicantsForJobId(null)}
                        className="mb-6 px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 flex items-center"
                    >
                        <ArrowLeft size={18} className="mr-2"/>
                        Back to My Jobs
                    </button>
                    <ApplicantListPage jobId={viewingApplicantsForJobId} navigateTo={navigateTo} userRole={userRole}/>
                </div>
            </div>
        )
    }

    const renderContent = () => {
        if (!userRole) return null;

        // *** 3. UPDATED RENDER LOGIC ***
        if (viewingEmployeeId) {
            return (
                <EmployeeProfilePage 
                    employeeId={viewingEmployeeId} 
                    onBack={() => setViewingEmployeeId(null)}
                />
            );
        }

        switch (activePage) {
            case 'Dashboard':
                return userRole.permissions?.dashboard?.view 
                    ? <DashboardContent totalJobPostings={totalJobPostings} activeJobs={activeJobs} pendingApplications={pendingApplications} employerData={employerData} setActivePage={setActivePage} setApplicationFilter={setApplicationFilter} setJobFilter={setJobFilter} /> 
                    : <AccessDeniedPage />;
            case 'Job Analytics':
                return userRole.permissions?.dashboard?.view 
                    ? <JobAnalytics /> 
                    : <AccessDeniedPage />;
            case 'Onboarding':
                return userRole.permissions?.applications?.view 
                    ? (
                        selectedOnboardingCandidate ? (
                            <OnboardingDetailView 
                                candidate={selectedOnboardingCandidate}
                                onBack={() => setSelectedOnboardingCandidate(null)}
                            />
                        ) : (
                            <OnboardingOversightPage 
                                onSelectCandidate={setSelectedOnboardingCandidate}
                            />
                        )
                    )
                    : <AccessDeniedPage />;
            case 'Employees':
                return userRole.permissions?.team?.view
                    ? <EmployeeManagementPage onViewProfile={setViewingEmployeeId} />
                    : <AccessDeniedPage />;
            case 'My Jobs':
                return userRole.permissions?.jobs?.view 
                    ? <MyJobsContent setActivePage={setActivePage} navigateTo={navigateTo} onViewApplicants={setViewingApplicantsForJobId} initialStatusFilter={jobFilter} userRole={userRole} /> 
                    : <AccessDeniedPage />;
            case 'Post New Job':
                return userRole.permissions?.jobs?.create 
                    ? <PostJobPage navigateTo={navigateTo} /> 
                    : <AccessDeniedPage />;
            case 'Applications':
                return userRole.permissions?.applications?.view 
                    ? <ApplicationsContent navigateTo={navigateTo} initialFilterStatus={applicationFilter} /> 
                    : <AccessDeniedPage />;
            case 'Company Profile':
                return userRole.permissions?.companyProfile?.view 
                    ? <CompanyProfileContent employerData={employerData} userRole={userRole} /> 
                    : <AccessDeniedPage />;
            case 'Settings':
                return userRole.permissions?.settings?.view 
                    ? <SettingsContent employerData={employerData} fetchEmployerData={fetchEmployerData} userRole={userRole} /> 
                    : <AccessDeniedPage />;
            case "Today's Interviews":
                return userRole.permissions?.dashboard?.view 
                    ? <TodaysInterviews /> 
                    : <AccessDeniedPage />;
            case 'Team & Roles':
                return userRole.permissions?.team?.view 
                    ? <EmployerTeamAndRoles /> 
                    : <AccessDeniedPage />;
            case 'Team Hub':
                return userRole.permissions?.hub?.view 
                    ? <EmployerTeamHubPage userRole={userRole} /> 
                    : <AccessDeniedPage />;
            case 'Talent Pool':
            return userRole.permissions?.talentPool?.view
                ? <TalentPoolPage userRole={userRole} />
                : <AccessDeniedPage />;
            case 'Billing':
                return userRole.permissions?.settings?.billing
                    ? <EmployerBillingPage />
                    : <AccessDeniedPage />;
            case 'Help & Support':
                return userRole.permissions?.settings?.view 
                    ? <HelpAndSupportPage /> 
                    : <AccessDeniedPage />;
            default:
                return userRole.permissions?.dashboard?.view 
                    ? <DashboardContent totalJobPostings={totalJobPostings} activeJobs={activeJobs} pendingApplications={pendingApplications} employerData={employerData} setActivePage={setActivePage} setApplicationFilter={setApplicationFilter} setJobFilter={setJobFilter} />
                    : <AccessDeniedPage />;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <p className="text-xl text-blue-800 animate-pulse">Loading employer dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                <p className="text-xl text-red-700 font-semibold mb-4">{error}</p>
                <button
                    onClick={() => navigateTo('employerLogin')}
                    className="px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
                >
                    Go to Login
                </button>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden font-inter bg-gray-50">
            <EmployerSidebar
                activePage={activePage}
                setActivePage={handleSetActivePage}
                employerData={employerData}
                onLogout={handleLogout}
                userRole={userRole} 
            />
            <main className="flex-grow flex flex-col">
                <header className="flex items-center justify-between p-6 bg-white border-b border-gray-200">
                    <h1 className="text-2xl font-semibold text-gray-800">{activePage}</h1>
                    <div className="flex items-center space-x-6">
                        <NotificationDropdown />
                        <div className="h-8 border-l border-gray-300"></div>
                        <div className="text-right">
                            <p className="font-semibold text-gray-800">{employerData?.companyName}</p>
                            <p className="text-xs text-gray-500">{userRole?.name || 'Logged In'}</p>
                        </div>
                    </div>
                </header>
                <div className="flex-grow p-6 overflow-y-auto no-scrollbar">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default EmployerDashboard;