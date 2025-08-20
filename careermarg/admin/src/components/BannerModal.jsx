import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// *** NEW CODE MODIFIED HERE: Added 'isOpen' to the props ***
const BannerModal = ({ isOpen, bannerToEdit, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        imageUrl: '',
        ctaLink: '',
        displayLocation: 'Homepage Top',
        isActive: false,
        startDate: '',
        endDate: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const isEditing = Boolean(bannerToEdit);

    useEffect(() => {
        if (isEditing) {
            setFormData({
                title: bannerToEdit.title || '',
                subtitle: bannerToEdit.subtitle || '',
                imageUrl: bannerToEdit.imageUrl || '',
                ctaLink: bannerToEdit.ctaLink || '',
                displayLocation: bannerToEdit.displayLocation || 'Homepage Top',
                isActive: bannerToEdit.isActive || false,
                startDate: bannerToEdit.startDate ? new Date(bannerToEdit.startDate).toISOString().split('T')[0] : '',
                endDate: bannerToEdit.endDate ? new Date(bannerToEdit.endDate).toISOString().split('T')[0] : '',
            });
        } else {
            setFormData({
                title: '', subtitle: '', imageUrl: '', ctaLink: '',
                displayLocation: 'Homepage Top', isActive: false, startDate: '', endDate: ''
            });
        }
    }, [bannerToEdit, isEditing]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');

        try {
            const url = isEditing
                ? `${API_BASE_URL}/api/banners/admin/${bannerToEdit._id}`
                : `${API_BASE_URL}/api/banners/admin`;
            
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to save banner.');

            onSave();
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    // *** NEW CODE ADDED HERE: Return null if the modal is not open ***
    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-white p-6 rounded-lg w-full max-w-2xl shadow-xl">
                <div className="flex justify-between items-center mb-4 pb-2 border-b">
                    <h2 className="text-xl font-bold">{isEditing ? 'Edit Banner' : 'Create New Banner'}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <InputField label="Title" name="title" value={formData.title} onChange={handleChange} required />
                    <InputField label="Subtitle (Optional)" name="subtitle" value={formData.subtitle} onChange={handleChange} />
                    <InputField label="Image URL" name="imageUrl" value={formData.imageUrl} onChange={handleChange} required />
                    <InputField label="CTA Link (e.g., /quiz)" name="ctaLink" value={formData.ctaLink} onChange={handleChange} required />
                    
                    <div>
                        <label className="block text-sm font-medium">Display Location</label>
                        <select name="displayLocation" value={formData.displayLocation} onChange={handleChange} className="w-full p-2 border rounded bg-white" required>
                            <option>Homepage Top</option>
                            <option>Jobs Page Side</option>
                            <option>Dashboard Top</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Start Date (Optional)" name="startDate" type="date" value={formData.startDate} onChange={handleChange} />
                        <InputField label="End Date (Optional)" name="endDate" type="date" value={formData.endDate} onChange={handleChange} />
                    </div>

                    <div className="flex items-center space-x-3">
                        <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 rounded" />
                        <label htmlFor="isActive" className="text-sm font-medium">Set as Active</label>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    
                    <div className="flex justify-end space-x-2 pt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-blue-400">
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Banner'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Helper component for consistent input fields
const InputField = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <input {...props} className="w-full p-2 border rounded" />
    </div>
);


export default BannerModal;