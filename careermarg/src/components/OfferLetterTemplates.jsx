import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, Save, X, FileText } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const OfferLetterTemplates = () => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // State to manage the editor view. Can be a template object for editing or an empty object for creating.
    const [editingTemplate, setEditingTemplate] = useState(null); 

    const fetchTemplates = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/offer-templates`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch offer letter templates.');
            const data = await response.json();
            setTemplates(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates]);

    const handleSave = async () => {
        if (!editingTemplate?.templateName || !editingTemplate?.subject || !editingTemplate?.body) {
            alert('Template Name, Subject, and Body are required.');
            return;
        }

        const isNew = !editingTemplate._id;
        const url = isNew 
            ? `${API_BASE_URL}/api/employer/offer-templates` 
            : `${API_BASE_URL}/api/employer/offer-templates/${editingTemplate._id}`;
        const method = isNew ? 'POST' : 'PUT';

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editingTemplate)
            });
            if (!response.ok) {
                 const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save template.');
            }
            
            await fetchTemplates(); // Refresh list
            setEditingTemplate(null); // Close editor
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this template?")) return;

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/offer-templates/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete template.');
            
            await fetchTemplates(); // Refresh list
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) return <p>Loading templates...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    // If we are creating or editing, show the editor view
    if (editingTemplate) {
        return (
            <div className="p-4 bg-white rounded-lg border animate-fade-in">
                <h3 className="text-lg font-bold mb-4">{editingTemplate._id ? 'Edit Offer Letter Template' : 'Create New Offer Letter Template'}</h3>
                <div className="space-y-4">
                    <input
                        type="text"
                        placeholder="Template Name (e.g., 'Software Engineer Offer')"
                        value={editingTemplate.templateName || ''}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, templateName: e.target.value })}
                        className="w-full p-2 border rounded-md"
                    />
                    <input
                        type="text"
                        placeholder="Email Subject"
                        value={editingTemplate.subject || ''}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                        className="w-full p-2 border rounded-md"
                    />
                    <textarea
                        placeholder="Offer Letter Body... Use placeholders like {candidateName}, {jobTitle}, {companyName}, {joiningDate}, {salary}, and {senderName}."
                        value={editingTemplate.body || ''}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, body: e.target.value })}
                        rows="12"
                        className="w-full p-2 border rounded-md font-mono text-sm"
                    />
                     <p className="text-xs text-gray-500">Placeholders will be automatically replaced when you generate the offer letter.</p>
                </div>
                <div className="mt-4 flex justify-end space-x-2">
                    <button onClick={() => setEditingTemplate(null)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 flex items-center"><X size={18} className="mr-2"/>Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center"><Save size={18} className="mr-2"/>Save Template</button>
                </div>
            </div>
        );
    }

    // Default view: list of templates
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <p className="text-gray-600">Create and manage templates for job offer letters.</p>
                <button onClick={() => setEditingTemplate({})} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center">
                    <Plus size={18} className="mr-2"/> Create Template
                </button>
            </div>
            <div className="space-y-3">
                {templates.length > 0 ? templates.map(template => (
                    <div key={template._id} className="p-4 border rounded-lg flex justify-between items-center bg-white">
                        <div>
                            <p className="font-bold text-gray-800">{template.templateName}</p>
                            <p className="text-sm text-gray-500">{template.subject}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => setEditingTemplate(template)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-md"><Edit size={18}/></button>
                            <button onClick={() => handleDelete(template._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-md"><Trash2 size={18}/></button>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <FileText size={32} className="mx-auto mb-2 text-gray-400" />
                        <p>You haven't created any offer letter templates yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OfferLetterTemplates;