import React, { useState, useEffect, useCallback } from 'react';
import { Users, Search } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// *** THIS COMPONENT NOW RECEIVES 'onViewProfile' AS A PROP ***
const EmployeeManagementPage = ({ onViewProfile }) => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchEmployees = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/employees`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch employee data.');
            const data = await response.json();
            setEmployees(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    const filteredEmployees = employees.filter(employee =>
        employee.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.jobTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="p-8 text-center">Loading employee directory...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Users size={28} className="mr-3 text-blue-600" />
                    Employee Directory
                </h1>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name or title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-10 border rounded-md"
                    />
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">Employee Name</th>
                            <th className="px-6 py-3">Job Title</th>
                            <th className="px-6 py-3">Joining Date</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEmployees.length > 0 ? (
                            filteredEmployees.map(employee => (
                                <tr key={employee._id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{employee.fullName}</td>
                                    <td className="px-6 py-4 text-gray-600">{employee.jobTitle}</td>
                                    <td className="px-6 py-4 text-gray-600">{new Date(employee.joiningDate).toLocaleDateString('en-IN')}</td>
                                    <td className="px-6 py-4">
                                        <span className="font-semibold px-3 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                            {employee.employeeStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {/* *** THIS BUTTON NOW CALLS THE 'onViewProfile' PROP *** */}
                                        <button 
                                            onClick={() => onViewProfile(employee._id)}
                                            className="px-3 py-1 text-xs font-medium text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50"
                                        >
                                            View Profile
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="text-center py-12 text-gray-500">
                                    No employees found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EmployeeManagementPage;