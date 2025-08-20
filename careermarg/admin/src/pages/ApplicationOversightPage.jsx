import React, { useState, useEffect, useMemo } from 'react';
import { FileText, Building, Calendar, User, Filter, Search, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const ApplicationOversightPage = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- NEW: State for filters ---
    const [filters, setFilters] = useState({
        candidateName: '',
        companyName: '',
        jobTitle: '',
        status: ''
    });

    useEffect(() => {
        const fetchAllApps = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('adminToken');
                const response = await fetch(`${API_BASE_URL}/api/admin/applications`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) {
                    throw new Error('Failed to fetch applications.');
                }
                const data = await response.json();
                setApplications(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchAllApps();
    }, []);

    // --- NEW: Memoized, derived state for filtered results ---
    const filteredApplications = useMemo(() => {
        return applications.filter(app => {
            const companyName = app.employer?.companyName || '';
            const jobTitle = app.job?.jobTitle || '';

            return (
                app.fullName.toLowerCase().includes(filters.candidateName.toLowerCase()) &&
                companyName.toLowerCase().includes(filters.companyName.toLowerCase()) &&
                jobTitle.toLowerCase().includes(filters.jobTitle.toLowerCase()) &&
                (filters.status === '' || app.status === filters.status)
            );
        });
    }, [applications, filters]);

    // --- NEW: Handlers for updating and resetting filters ---
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({
            candidateName: '',
            companyName: '',
            jobTitle: '',
            status: ''
        });
    };


    if (loading) return <div className="p-8 text-center">Loading all applications...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Application Oversight</h1>

            {/* --- NEW: Filter Controls Section --- */}
            <div className="p-4 mb-6 bg-white border rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <input type="text" name="candidateName" value={filters.candidateName} onChange={handleFilterChange} placeholder="Search Candidate..." className="p-2 border rounded-md" />
                    <input type="text" name="companyName" value={filters.companyName} onChange={handleFilterChange} placeholder="Filter by Company..." className="p-2 border rounded-md" />
                    <input type="text" name="jobTitle" value={filters.jobTitle} onChange={handleFilterChange} placeholder="Filter by Job Title..." className="p-2 border rounded-md" />
                    <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded-md bg-white">
                        <option value="">All Statuses</option>
                        <option value="Applied">Applied</option>
                        <option value="Viewed">Viewed</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Interviewing">Interviewing</option>
                        <option value="Offered">Offered</option>
                        <option value="Hired">Hired</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                    <button onClick={resetFilters} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center justify-center">
                        <X size={16} className="mr-2" /> Reset
                    </button>
                </div>
            </div>


            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Candidate</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Applied</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {/* --- UPDATED: Map over filteredApplications --- */}
                        {filteredApplications.map((app) => (
                            <tr key={app._id}>
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900">{app.fullName}</div>
                                    <div className="text-sm text-gray-500">{app.email}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-800">{app.job?.jobTitle || 'N/A'}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{app.employer?.companyName || 'N/A'}</td>
                                <td className="px-6 py-4 text-sm text-gray-600">{new Date(app.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        app.status === 'Shortlisted' ? 'bg-green-100 text-green-800' :
                                        app.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                        'bg-blue-100 text-blue-800'
                                    }`}>
                                        {app.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {/* --- NEW: Message for when no results match filters --- */}
                {filteredApplications.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No applications match your current filters.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApplicationOversightPage;