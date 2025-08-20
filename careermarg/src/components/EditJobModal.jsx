import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const EditJobModal = ({ job, onClose, onJobUpdated }) => {
    // Initialize form state with all fields from the job object
    const [formData, setFormData] = useState({
        jobTitle: '',
        description: '',
        location: '',
        salaryRange: '',
        employmentType: '',
        experienceLevel: '',
        skillsRequired: '',
        responsibilities: '',
        applicationDeadline: '',
        vacancies: 1,
        contactEmail: '',
        hrMobileNumber: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (job) {
            setFormData({
                jobTitle: job.jobTitle || '',
                description: job.description || '',
                location: job.location || '',
                salaryRange: job.salaryRange || '',
                employmentType: job.employmentType || '',
                experienceLevel: job.experienceLevel || '',
                // Convert arrays to comma-separated strings for the textareas
                skillsRequired: Array.isArray(job.skillsRequired) ? job.skillsRequired.join(', ') : '',
                responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities.join(', ') : '',
                // Format date for the date input field
                applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split('T')[0] : '',
                vacancies: job.vacancies || 1,
                contactEmail: job.contactEmail || '',
                hrMobileNumber: job.hrMobileNumber || '',
            });
        }
    }, [job]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Convert comma-separated strings back to arrays before sending to backend
        const submissionData = {
            ...formData,
            skillsRequired: formData.skillsRequired.split(',').map(s => s.trim()).filter(Boolean),
            responsibilities: formData.responsibilities.split(',').map(r => r.trim()).filter(Boolean),
        };

        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/jobs/${job._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(submissionData)
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to update job.');
            }

            onJobUpdated(data);
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    if (!job) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl p-8 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6 pb-4 border-b">
                    <h2 className="text-2xl font-bold text-gray-800">Edit Job Post</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
                        <X className="h-6 w-6 text-gray-600" />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4 pr-4">
                    {/* --- EXPANDED FORM FIELDS --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Job Title</label>
                            <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Location</label>
                            <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Salary Range</label>
                            <input type="text" name="salaryRange" value={formData.salaryRange} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Application Deadline</label>
                            <input type="date" name="applicationDeadline" value={formData.applicationDeadline} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                            <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md bg-white" required>
                                <option value="" disabled>Select Type</option>
                                <option>Full-time</option>
                                <option>Part-time</option>
                                <option>Contract</option>
                                <option>Internship</option>
                                <option>Freelance</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Experience Level</label>
                            <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="w-full mt-1 p-2 border rounded-md bg-white" required>
                                <option value="" disabled>Select Level</option>
                                <option>Entry-level</option>
                                <option>Associate</option>
                                <option>Mid-level</option>
                                <option>Senior-level</option>
                                <option>Director</option>
                                <option>Executive</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows="5" className="w-full mt-1 p-2 border rounded-md" required></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Skills Required (Comma-separated)</label>
                        <textarea name="skillsRequired" value={formData.skillsRequired} onChange={handleChange} rows="3" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Key Responsibilities (Comma-separated)</label>
                        <textarea name="responsibilities" value={formData.responsibilities} onChange={handleChange} rows="4" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                </div>
                
                {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}

                <div className="mt-8 flex justify-end pt-4 border-t space-x-3">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">Cancel</button>
                    <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-400 flex items-center">
                        <Save size={18} className="mr-2"/>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditJobModal;