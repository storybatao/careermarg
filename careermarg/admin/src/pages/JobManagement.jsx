import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import ViewJobDetailsModal from '../../../src/components/ViewJobDetailsModal'; // Ensure this path is correct

const API_BASE_URL = 'http://localhost:4000';

const JobManagement = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedJob, setSelectedJob] = useState(null); // 2. Add state to manage the modal

    const fetchAllJobs = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');

        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/jobs`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to fetch jobs.');
            }

            const data = await response.json();
            setJobs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllJobs();
    }, [fetchAllJobs]);

    const handleStatusUpdate = async (jobId, newStatus) => {
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/jobs/${jobId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!response.ok) throw new Error(`Failed to update job status to ${newStatus}.`);
            
            const updatedJob = await response.json();
            
            // Update the job list with the new status
            setJobs(prevJobs => prevJobs.map(job => job._id === jobId ? updatedJob : job));

        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) return <div className="text-center p-10">Loading all jobs...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <>
            {/* 3. Render the modal conditionally */}
            {selectedJob && (
                <ViewJobDetailsModal
                    job={selectedJob}
                    onClose={() => setSelectedJob(null)}
                />
            )}

            <div>
                <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                    <h1 className="text-3xl font-bold text-gray-800">Job Post Management</h1>
                </div>

                <div className="mt-8">
                    <div className="mt-4 overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
                        <table className="min-w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4">Job Title</th>
                                    <th scope="col" className="px-6 py-4">Company Name</th>
                                    <th scope="col" className="px-6 py-4">Status</th>
                                    <th scope="col" className="px-6 py-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jobs.map(job => (
                                    <tr key={job._id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{job.jobTitle}</td>
                                        <td className="px-6 py-4">{job.employer?.companyName || 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${
                                                job.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                job.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {job.status === 'Pending Review' && <Clock size={12} className="mr-1" />}
                                                {job.status === 'Active' && <CheckCircle size={12} className="mr-1" />}
                                                {job.status === 'Rejected' && <XCircle size={12} className="mr-1" />}
                                                {job.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 space-x-2 text-center">
                                            {/* 4. Add the 'View' button */}
                                            <button 
                                                onClick={() => setSelectedJob(job)}
                                                className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                                            >
                                                View
                                            </button>
                                            
                                            {job.status === 'Pending Review' && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(job._id, 'Active')} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Approve</button>
                                                    <button onClick={() => handleStatusUpdate(job._id, 'Rejected')} className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Reject</button>
                                                </>
                                            )}
                                            {job.status !== 'Pending Review' && (
                                                <span className="text-xs text-gray-400">No actions</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default JobManagement;