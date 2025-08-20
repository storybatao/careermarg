import React, { useState, useEffect, useCallback } from 'react';
import AddCareerModal from '../components/AddCareerModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { Edit, Trash2 } from 'lucide-react';

// *** We no longer need to import io from here ***

const API_BASE_URL = 'http://localhost:4000';
// *** The local socket instance is now removed ***

const ToggleSwitch = ({ isChecked, onChange }) => {
    return (
        <button
            onClick={onChange}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                isChecked ? 'bg-green-500' : 'bg-gray-300'
            }`}
        >
            <span
                className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${
                    isChecked ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
        </button>
    );
};

// *** NEW CODE ADDED HERE: Component now accepts the socket prop ***
const ContentPage = ({ socket }) => {
    const [careers, setCareers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingCareer, setEditingCareer] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

    const fetchCareers = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/content/careers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to fetch careers.');
            }
            const data = await response.json();
            setCareers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCareers();
    }, [fetchCareers]);

    // *** NEW CODE ADDED HERE: This useEffect now uses the socket prop ***
    useEffect(() => {
        if (socket) {
            const handleContentUpdate = (update) => {
                if (update.action === 'create') {
                    setCareers(prev => [update.data, ...prev]);
                } else if (update.action === 'update') {
                    setCareers(prev => prev.map(c => c._id === update.data._id ? update.data : c));
                } else if (update.action === 'delete') {
                    setCareers(prev => prev.filter(c => c._id !== update.data._id));
                }
            };
            socket.on('contentUpdated', handleContentUpdate);
            
            return () => {
                socket.off('contentUpdated', handleContentUpdate);
            };
        }
    }, [socket]); // It now depends on the socket prop

    const handleCareerSaved = (savedCareer) => {
        setEditingCareer(null);
    };
    
    const handleTogglePublish = async (careerId, currentStatus) => {
        setCareers(prev => prev.map(c => c._id === careerId ? { ...c, isPublished: !currentStatus } : c));
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/content/careers/${careerId}/toggle-status`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to update status.');
        } catch (err) {
            setCareers(prev => prev.map(c => c._id === careerId ? { ...c, isPublished: currentStatus } : c));
            alert('An error occurred.');
        }
    };
    
    const confirmDeleteCareer = async () => {
        if (!showDeleteConfirm) return;
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/content/careers/${showDeleteConfirm._id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete career.');
        } catch (err) {
            alert(`Error: ${err.message}`);
        } finally {
            setShowDeleteConfirm(null);
        }
    };

    if (loading) return <div className="text-center p-10">Loading content...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <>
            {(editingCareer !== null) && (
                <AddCareerModal 
                    onClose={() => setEditingCareer(null)}
                    onCareerSaved={handleCareerSaved}
                    careerToEdit={editingCareer === 'new' ? null : editingCareer}
                />
            )}
            {showDeleteConfirm && (
                <ConfirmationModal
                    isOpen={true}
                    onClose={() => setShowDeleteConfirm(null)}
                    onConfirm={confirmDeleteCareer}
                    title="Delete Career"
                    message={`Are you sure you want to delete the career "${showDeleteConfirm.name}"? This action cannot be undone.`}
                />
            )}

            <div>
                <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                    <h1 className="text-3xl font-bold text-gray-800">Content Management</h1>
                    <button onClick={() => setEditingCareer('new')} className="px-5 py-2 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700">
                        + Add New Career
                    </button>
                </div>

                <div className="mt-8">
                    <h2 className="text-xl font-semibold text-gray-800">Careers</h2>
                    <div className="mt-4 overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
                        <table className="min-w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Career Name</th>
                                    <th scope="col" className="px-6 py-3">Average Salary</th>
                                    <th scope="col" className="px-6 py-3">Last Updated</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {careers.map(career => (
                                    <tr key={career._id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{career.name}</td>
                                        <td className="px-6 py-4">{career.averageSalary ? `₹${new Intl.NumberFormat('en-IN').format(career.averageSalary)}` : 'N/A'}</td>
                                        <td className="px-6 py-4">{career.updatedAt ? new Date(career.updatedAt).toLocaleDateString('en-IN') : 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                <ToggleSwitch 
                                                    isChecked={career.isPublished} 
                                                    onChange={() => handleTogglePublish(career._id, career.isPublished)} 
                                                />
                                                <span className={`text-xs font-semibold ${career.isPublished ? 'text-green-600' : 'text-gray-500'}`}>
                                                    {career.isPublished ? 'Published' : 'Draft'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button onClick={() => setEditingCareer(career)} className="flex items-center px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200">
                                                    <Edit size={14} className="mr-1"/> Edit
                                                </button>
                                                <button onClick={() => setShowDeleteConfirm(career)} className="flex items-center px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200">
                                                    <Trash2 size={14} className="mr-1"/> Delete
                                                </button>
                                            </div>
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

export default ContentPage;