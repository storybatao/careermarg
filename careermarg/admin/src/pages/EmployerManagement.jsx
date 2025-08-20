import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, X, CheckCircle, XCircle, Clock, MoreVertical, Briefcase, Calendar, Users, ChevronLeft, ChevronRight } from 'lucide-react';
// *** We no longer need to import io from here ***

const API_BASE_URL = 'http://localhost:4000';
// *** The local socket instance is now removed ***

// --- NEW: Pagination Component ---
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    return (
        <nav className="flex items-center justify-center mt-8">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 mx-1 rounded-md bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
                <ChevronLeft size={18} />
            </button>
            {pageNumbers.map(number => (
                <button
                    key={number}
                    onClick={() => onPageChange(number)}
                    className={`px-3 py-1 mx-1 rounded-md ${currentPage === number ? 'bg-blue-600 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    {number}
                </button>
            ))}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 mx-1 rounded-md bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
                <ChevronRight size={18} />
            </button>
        </nav>
    );
};

// --- NEW: Employer Card Component ---
const EmployerCard = ({ employer, onSelect, isSelected, onViewDetails, onStatusUpdate }) => {
    const statusStyles = {
        Approved: { icon: <CheckCircle size={14} />, bg: 'bg-green-100', text: 'text-green-800' },
        Pending: { icon: <Clock size={14} />, bg: 'bg-yellow-100', text: 'text-yellow-800' },
        Rejected: { icon: <XCircle size={14} />, bg: 'bg-red-100', text: 'text-red-800' }
    };
    const currentStatus = statusStyles[employer.status] || statusStyles['Pending'];

    return (
        <div className={`bg-white p-4 rounded-lg shadow-sm border transition-all duration-300 ${isSelected ? 'ring-2 ring-blue-500 border-blue-500' : 'hover:shadow-md'}`}>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={isSelected}
                        onChange={() => onSelect(employer._id)}
                    />
                    <div>
                        <h3 className="font-bold text-gray-800">{employer.companyName}</h3>
                        <p className="text-sm text-gray-500">{employer.email}</p>
                    </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${currentStatus.bg} ${currentStatus.text}`}>
                    {currentStatus.icon}
                    {employer.status}
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} />
                    <span>Joined: {new Date(employer.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase size={16} />
                    <span>{employer.jobsPosted} Jobs Posted</span>
                </div>
            </div>
            <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${employer.plan === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}`}>
                    {employer.plan} Plan
                </span>
                <div className="flex items-center gap-2">
                    <button onClick={() => onViewDetails(employer._id)} className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">View Details</button>
                    {employer.status === 'Pending' && (
                        <button onClick={() => onStatusUpdate(employer._id, 'Approved')} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Approve</button>
                    )}
                </div>
            </div>
        </div>
    );
};

// *** NEW CODE ADDED HERE: Component now accepts the socket prop ***
const EmployerManagement = ({ onViewDetails, initialFilters, socket }) => {
    const [data, setData] = useState({ employers: [], totalPages: 1, totalEmployers: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState(initialFilters || { search: '', status: '', plan: '' });
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedEmployers, setSelectedEmployers] = useState([]);

    const fetchEmployers = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');
        try {
            const query = new URLSearchParams({ ...filters, page: currentPage, limit: 9 }).toString();
            const response = await fetch(`${API_BASE_URL}/api/admin/employers?${query}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch employers.');
            const responseData = await response.json();
            
            if (Array.isArray(responseData)) {
                setData({ employers: responseData, totalPages: 1, totalEmployers: responseData.length });
            } else {
                setData(responseData);
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [filters, currentPage]);

    // *** NEW CODE ADDED HERE: This useEffect now uses the socket prop ***
    useEffect(() => {
        fetchEmployers();
        
        if (socket) {
            const handleUpdate = () => {
                console.log("Real-time update received on Employer page! Refetching...");
                fetchEmployers();
            };
            socket.on('employers-updated', handleUpdate);

            return () => {
                socket.off('employers-updated', handleUpdate);
            };
        }
    }, [fetchEmployers, socket]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    };
    
    const handleStatusUpdate = async (employerId, newStatus) => {
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: newStatus })
            });
            if (!response.ok) throw new Error('Failed to update status.');
            // No need to call fetchEmployers() here, the socket event will handle it
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleBulkAction = async (status) => {
        if (selectedEmployers.length === 0) return;
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/bulk-status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ employerIds: selectedEmployers, status: status })
            });
            if (!response.ok) throw new Error('Bulk action failed.');
            setSelectedEmployers([]);
             // No need to call fetchEmployers() here, the socket event will handle it
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    const handleSelectEmployer = (id) => {
        setSelectedEmployers(prev => 
            prev.includes(id) ? prev.filter(empId => empId !== id) : [...prev, id]
        );
    };

    return (
        <div>
            <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">Employer Management</h1>
            </div>

            <div className="p-4 my-6 bg-white border rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="lg:col-span-2">
                        <label htmlFor="search" className="text-sm font-medium">Search by Name/Email</label>
                        <div className="relative mt-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input type="text" name="search" id="search" value={filters.search} onChange={handleFilterChange} placeholder="Search..." className="w-full p-2 pl-10 border rounded-md" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="status" className="text-sm font-medium">Status</label>
                        <select name="status" id="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 mt-1 border rounded-md bg-white">
                            <option value="">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="plan" className="text-sm font-medium">Plan</label>
                        <select name="plan" id="plan" value={filters.plan} onChange={handleFilterChange} className="w-full p-2 mt-1 border rounded-md bg-white">
                            <option value="">All Plans</option>
                            <option value="free">Free</option>
                            <option value="premium">Premium</option>
                        </select>
                    </div>
                </div>
            </div>

            {selectedEmployers.length > 0 && (
                <div className="p-3 mb-6 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                    <p className="font-semibold text-blue-800">{selectedEmployers.length} selected</p>
                    <div className="flex items-center gap-2">
                        <button onClick={() => handleBulkAction('Approved')} className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Approve</button>
                        <button onClick={() => handleBulkAction('Rejected')} className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Reject</button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="text-center p-10">Loading employers...</div>
            ) : error ? (
                <div className="text-center p-10 text-red-500">{error}</div>
            ) : data.employers && data.employers.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No employers match the current filters.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.employers && data.employers.map(employer => (
                        <EmployerCard
                            key={employer._id}
                            employer={employer}
                            isSelected={selectedEmployers.includes(employer._id)}
                            onSelect={handleSelectEmployer}
                            onViewDetails={onViewDetails}
                            onStatusUpdate={handleStatusUpdate}
                        />
                    ))}
                </div>
            )}
            
            <Pagination 
                currentPage={currentPage} 
                totalPages={data.totalPages} 
                onPageChange={setCurrentPage} 
            />
        </div>
    );
};

export default EmployerManagement;