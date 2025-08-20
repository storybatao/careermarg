import React, { useState, useEffect, useCallback } from 'react';
import { User, Calendar, Download, Briefcase, Filter, Search, Lock, LayoutGrid, List, CheckSquare, Mail, Edit, FilePlus } from 'lucide-react'; // Added FilePlus
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import ResumeViewerModal from '../components/ResumeViewerModal';
import InterviewSchedulerModal from '../components/InterviewSchedulerModal';
import BulkEmailModal from '../components/BulkEmailModal';
import GenerateOfferLetterModal from '../components/GenerateOfferLetterModal'; // *** NEW CODE ADDED HERE ***

const API_BASE_URL = 'http://localhost:4000';

// Kanban Column Component
const KanbanColumn = ({ status, applications, onCardClick, onScheduleInterview }) => (
    <div className="flex-shrink-0 w-72 bg-gray-100 rounded-lg p-3">
        <h3 className="font-semibold text-gray-700 mb-3 px-1">{status} ({applications.length})</h3>
        <Droppable droppableId={status}>
            {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3 min-h-[200px]">
                    {applications.map((app, index) => (
                        <Draggable key={app._id} draggableId={app._id} index={index}>
                            {(provided) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="bg-white p-3 rounded-md shadow-sm border"
                                >
                                    <p className="font-bold text-sm text-gray-800">{app.fullName}</p>
                                    <p className="text-xs text-gray-500">{app.email}</p>
                                    <div className="mt-3 flex justify-between items-center">
                                        <div className={`font-bold text-sm ${
                                            app.matchScore >= 75 ? 'text-green-600' :
                                            app.matchScore >= 50 ? 'text-yellow-600' :
                                            'text-red-600'
                                        }`}>
                                            {app.matchScore}%
                                        </div>
                                        <button 
                                            onClick={() => onScheduleInterview(app)}
                                            className="p-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200"
                                            title="Schedule Interview"
                                        >
                                            <Calendar size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Draggable>
                    ))}
                    {provided.placeholder}
                </div>
            )}
        </Droppable>
    </div>
);


const ApplicantListPage = ({ jobId, navigateTo }) => {
    const [applications, setApplications] = useState([]);
    const [jobDetails, setJobDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [employer, setEmployer] = useState(null);
    const [selectedResumeUrl, setSelectedResumeUrl] = useState(null);
    const [selectedApplicantForInterview, setSelectedApplicantForInterview] = useState(null);
    
    // *** NEW CODE ADDED HERE: State for offer letter modal ***
    const [selectedApplicantForOffer, setSelectedApplicantForOffer] = useState(null);

    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    
    const [viewMode, setViewMode] = useState('list');
    const [selectedApplicants, setSelectedApplicants] = useState([]);
    
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);


    const fetchApplicantsAndJob = useCallback(async () => {
        if (!jobId) {
            setError("No Job ID provided.");
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const token = localStorage.getItem('employerToken');

            const [jobRes, appsRes, employerRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/employer/jobs/${jobId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/employer/jobs/${jobId}/applications`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/employer/profile`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (!jobRes.ok || !appsRes.ok || !employerRes.ok) {
                throw new Error('Failed to fetch data. Please try again.');
            }

            const jobData = await jobRes.json();
            const appsData = await appsRes.json();
            const employerData = await employerRes.json();

            setJobDetails(jobData);
            setApplications(appsData);
            setEmployer(employerData);
            setError('');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [jobId]);

    useEffect(() => {
        fetchApplicantsAndJob();
    }, [fetchApplicantsAndJob]);

    const handleStatusChange = async (applicationId, newStatus) => {
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/applications/${applicationId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!response.ok) {
                throw new Error('Failed to update status.');
            }
            
            setApplications(prevApps => 
                prevApps.map(app => 
                    app._id === applicationId ? { ...app, status: newStatus } : app
                )
            );

        } catch (err) {
            console.error("Error updating status:", err);
            setError("Could not update applicant status.");
            fetchApplicantsAndJob();
        }
    };

    const handleBulkStatusChange = async (newStatus) => {
        if (selectedApplicants.length === 0 || !newStatus) {
            alert("Please select applicants and a new status.");
            return;
        }
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/applications/bulk-status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ applicationIds: selectedApplicants, status: newStatus })
            });

            if (!response.ok) {
                throw new Error('Failed to update statuses in bulk.');
            }
            
            setApplications(prevApps => 
                prevApps.map(app => 
                    selectedApplicants.includes(app._id) ? { ...app, status: newStatus } : app
                )
            );
            setSelectedApplicants([]);
            
        } catch (err) {
            console.error("Error updating bulk status:", err);
            setError("Could not update applicant statuses.");
            fetchApplicantsAndJob();
        }
    };

    const onDragEnd = (result) => {
        const { destination, source, draggableId } = result;
        if (!destination || (destination.droppableId === source.droppableId)) return;
        const updatedApplications = applications.map(app => 
            app._id === draggableId ? { ...app, status: destination.droppableId } : app
        );
        setApplications(updatedApplications);
        handleStatusChange(draggableId, destination.droppableId);
    };
    
    const handleSelectApplicant = (id) => {
        setSelectedApplicants(prev => 
            prev.includes(id) ? prev.filter(appId => appId !== id) : [...prev, id]
        );
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedApplicants(filteredApplications.map(app => app._id));
        } else {
            setSelectedApplicants([]);
        }
    };
    
    const filteredApplications = applications.filter(app => {
        const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
        const matchesSearch = searchTerm === '' || app.fullName.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    if (loading) return <div className="p-8 text-center text-lg">Loading applicants...</div>;
    if (error) return <div className="p-8 text-center text-lg text-red-500">{error}</div>;

    const applicationStatuses = ['Applied', 'Viewed', 'Shortlisted', 'Interviewing', 'Offered', 'Hired', 'Rejected'];

    return (
        <div className="p-6 md:p-10 bg-gray-50 min-h-full">
            {selectedResumeUrl && (
                <ResumeViewerModal
                    resumeUrl={`${API_BASE_URL}${selectedResumeUrl}`}
                    onClose={() => setSelectedResumeUrl(null)}
                />
            )}
            {selectedApplicantForInterview && jobDetails && (
                <InterviewSchedulerModal
                    applicant={selectedApplicantForInterview}
                    job={jobDetails}
                    onClose={() => setSelectedApplicantForInterview(null)}
                />
            )}
            {isEmailModalOpen && (
                <BulkEmailModal 
                    selectedApplicantIds={selectedApplicants}
                    jobDetails={jobDetails}
                    onClose={() => setIsEmailModalOpen(false)}
                    onSuccess={(message) => {
                        alert(message);
                        setSelectedApplicants([]);
                    }}
                />
            )}
            {/* *** NEW CODE ADDED HERE: Render the offer letter modal *** */}
            {selectedApplicantForOffer && jobDetails && (
                <GenerateOfferLetterModal
                    applicant={selectedApplicantForOffer}
                    job={jobDetails}
                    onClose={() => setSelectedApplicantForOffer(null)}
                    onSuccess={() => {
                        alert('Offer letter sent successfully!');
                        fetchApplicantsAndJob(); // Refresh data to show updated status
                    }}
                />
            )}

            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <Briefcase className="mr-3 text-blue-600" />
                        Applicants for: {jobDetails?.jobTitle || `Job ID ${jobId}`}
                    </h1>
                    <p className="text-gray-600 mt-2">Review and manage applications for your job posting.</p>
                </div>
                
                <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full md:w-auto flex-grow">
                        <div>
                            <label htmlFor="search-applicant" className="text-sm font-medium text-gray-700">Search by Name</label>
                            <div className="relative mt-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    id="search-applicant"
                                    placeholder="e.g., John Doe"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full p-2 pl-10 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="status-filter" className="text-sm font-medium text-gray-700">Filter by Status</label>
                            <div className="relative mt-1">
                                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <select
                                    id="status-filter"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full p-2 pl-10 border border-gray-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500 appearance-none"
                                >
                                    <option value="All">All Statuses</option>
                                    {applicationStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 border-l md:pl-4">
                        <button onClick={() => setViewMode('list')} className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`} title="List View">
                            <List size={20} />
                        </button>
                        <button onClick={() => setViewMode('kanban')} className={`p-2 rounded-md ${viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`} title="Kanban View">
                            <LayoutGrid size={20} />
                        </button>
                    </div>
                </div>

                {selectedApplicants.length > 0 && (
                    <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between animate-fade-in">
                        <p className="font-semibold text-blue-800">{selectedApplicants.length} applicant(s) selected</p>
                        <div className="flex items-center gap-2">
                            <select
                                onChange={(e) => handleBulkStatusChange(e.target.value)}
                                className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Move to...</option>
                                {applicationStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                            </select>
                            <button onClick={() => setIsEmailModalOpen(true)} className="px-3 py-2 text-sm bg-blue-600 text-white font-semibold rounded-lg flex items-center shadow-sm hover:bg-blue-700">
                                <Mail size={16} className="mr-2"/> Email
                            </button>
                        </div>
                    </div>
                )}

                {viewMode === 'list' ? (
                    <div className="bg-white shadow-lg rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            {filteredApplications.length > 0 ? (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-4">
                                                <input type="checkbox" className="h-4 w-4 rounded" onChange={handleSelectAll} />
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Candidate</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Applied On</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Resume</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Match Score</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredApplications.map(app => (
                                            <tr key={app._id} className={`hover:bg-gray-50 ${selectedApplicants.includes(app._id) ? 'bg-blue-50' : ''}`}>
                                                <td className="px-6 py-4">
                                                    <input type="checkbox" className="h-4 w-4 rounded" checked={selectedApplicants.includes(app._id)} onChange={() => handleSelectApplicant(app._id)} />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-bold">
                                                            {app.fullName.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{app.fullName}</div>
                                                            <div className="text-sm text-gray-500">{app.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <div className="flex items-center">
                                                        <Calendar size={16} className="mr-2 text-gray-400" />
                                                        {new Date(app.createdAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button
                                                        onClick={() => setSelectedResumeUrl(app.resumeUrl)}
                                                        className="text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium"
                                                    >
                                                        <Download size={16} className="mr-1" />
                                                        View Resume
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {employer?.plan === 'premium' ? (
                                                        <div className={`font-bold text-center text-lg ${
                                                            app.matchScore >= 75 ? 'text-green-600' :
                                                            app.matchScore >= 50 ? 'text-yellow-600' :
                                                            'text-red-600'
                                                        }`}>
                                                            {app.matchScore}%
                                                        </div>
                                                    ) : (
                                                        <div className="text-center" title="Upgrade to Premium to see score">
                                                            <Lock size={18} className="text-gray-400 mx-auto" />
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <select
                                                        value={app.status}
                                                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                                                        className="p-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        {applicationStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap space-x-2">
                                                    {/* *** NEW CODE MODIFIED HERE: Action buttons logic *** */}
                                                    <button
                                                        onClick={() => setSelectedApplicantForInterview(app)}
                                                        className="px-3 py-2 text-xs font-medium text-white bg-green-600 rounded-lg shadow-sm hover:bg-green-700"
                                                    >
                                                        Interview
                                                    </button>
                                                    {(app.status === 'Shortlisted' || app.status === 'Interviewing') && (
                                                        <button
                                                            onClick={() => setSelectedApplicantForOffer(app)}
                                                            className="px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
                                                        >
                                                            Generate Offer
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="p-10 text-center text-gray-500">
                                    {applications.length > 0 ? "No applicants match your current filters." : "No applicants yet for this job."}
                                </p>
                            )}
                        </div>
                    </div>
                ) : (
                    <DragDropContext onDragEnd={onDragEnd}>
                        <div className="flex space-x-4 overflow-x-auto pb-4">
                            {applicationStatuses.map(status => (
                                <KanbanColumn 
                                    key={status} 
                                    status={status} 
                                    applications={applications.filter(app => app.status === status)}
                                    onScheduleInterview={setSelectedApplicantForInterview}
                                />
                            ))}
                        </div>
                    </DragDropContext>
                )}
            </div>
        </div>
    );
};

export default ApplicantListPage;