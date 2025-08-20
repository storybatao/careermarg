import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, Save, X, FileText, ListChecks } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const OnboardingTaskTemplates = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingTask, setEditingTask] = useState(null); 

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/onboarding-tasks`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch onboarding tasks.');
            const data = await response.json();
            setTasks(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleSave = async () => {
        if (!editingTask?.title || !editingTask?.taskType) {
            alert('Task Title and Task Type are required.');
            return;
        }

        const isNew = !editingTask._id;
        const url = isNew 
            ? `${API_BASE_URL}/api/employer/onboarding-tasks` 
            : `${API_BASE_URL}/api/employer/onboarding-tasks/${editingTask._id}`;
        const method = isNew ? 'POST' : 'PUT';

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editingTask)
            });
            if (!response.ok) {
                 const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save task.');
            }
            
            await fetchTasks();
            setEditingTask(null);
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task template?")) return;

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/onboarding-tasks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete task template.');
            
            await fetchTasks();
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) return <p>Loading task templates...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    if (editingTask) {
        return (
            <div className="p-4 bg-white rounded-lg border animate-fade-in">
                <h3 className="text-lg font-bold mb-4">{editingTask._id ? 'Edit Task Template' : 'Create New Task Template'}</h3>
                <div className="space-y-4">
                    <input
                        type="text"
                        placeholder="Task Title (e.g., 'Sign Offer Letter')"
                        value={editingTask.title || ''}
                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                        className="w-full p-2 border rounded-md"
                    />
                    <select
                        value={editingTask.taskType || ''}
                        onChange={(e) => setEditingTask({ ...editingTask, taskType: e.target.value })}
                        className="w-full p-2 border rounded-md bg-white"
                    >
                        <option value="" disabled>Select Task Type</option>
                        <option>General</option>
                        <option>Document Upload</option>
                        <option>Policy Acknowledgement</option>
                        <option>Profile Completion</option>
                    </select>
                    <textarea
                        placeholder="Description (optional)"
                        value={editingTask.description || ''}
                        onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                        rows="4"
                        className="w-full p-2 border rounded-md font-mono text-sm"
                    />
                     {/* *** NEW CODE ADDED HERE: Conditionally show the link input *** */}
                     {editingTask.taskType === 'Policy Acknowledgement' && (
                        <input
                            type="text"
                            placeholder="Link to Policy Document (e.g., Google Drive link)"
                            value={editingTask.documentLink || ''}
                            onChange={(e) => setEditingTask({ ...editingTask, documentLink: e.target.value })}
                            className="w-full p-2 border rounded-md"
                        />
                     )}
                </div>
                <div className="mt-4 flex justify-end space-x-2">
                    <button onClick={() => setEditingTask(null)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 flex items-center"><X size={18} className="mr-2"/>Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center"><Save size={18} className="mr-2"/>Save Template</button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <p className="text-gray-600">Create and manage task templates for your new hire onboarding checklist.</p>
                <button onClick={() => setEditingTask({})} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center">
                    <Plus size={18} className="mr-2"/> Create Task
                </button>
            </div>
            <div className="space-y-3">
                {tasks.length > 0 ? tasks.map(task => (
                    <div key={task._id} className="p-4 border rounded-lg flex justify-between items-center bg-white">
                        <div>
                            <p className="font-bold text-gray-800">{task.title}</p>
                            <p className="text-sm text-gray-500">{task.taskType}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => setEditingTask(task)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-md"><Edit size={18}/></button>
                            <button onClick={() => handleDelete(task._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-md"><Trash2 size={18}/></button>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <ListChecks size={32} className="mx-auto mb-2 text-gray-400" />
                        <p>You haven't created any onboarding tasks yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingTaskTemplates;