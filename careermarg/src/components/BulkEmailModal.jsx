import React, { useState, useEffect, useCallback } from 'react';
import { X, Send, Mail, CheckCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const BulkEmailModal = ({ selectedApplicantIds, jobDetails, onClose, onSuccess }) => {
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    // --- CHANGE: Added new state for the success message ---
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const token = localStorage.getItem('employerToken');
                const response = await fetch(`${API_BASE_URL}/api/employer/email-templates`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) throw new Error('Failed to fetch templates.');
                const data = await response.json();
                setTemplates(data);
            } catch (err) {
                setError(err.message);
            }
        };
        fetchTemplates();
    }, []);

    const handleSend = async () => {
        if (!selectedTemplate) {
            setError('Please select an email template.');
            return;
        }
        setLoading(true);
        setError('');
        setSuccessMessage(''); // Clear previous success message
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/applications/bulk-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ 
                    applicationIds: selectedApplicantIds, 
                    templateId: selectedTemplate 
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to send emails.');
            
            // --- CHANGE: Set success message and close modal after a delay ---
            setSuccessMessage(data.message);
            setTimeout(() => {
                onSuccess(); // This will clear the selected applicants
                onClose();   // This will close the modal
            }, 2000); // Wait 2 seconds before closing

        } catch (err) {
            setError(err.message);
            setLoading(false); // Stop loading on error
        } 
        // --- CHANGE: Removed finally block to control loading state precisely ---
    };

    const chosenTemplate = templates.find(t => t._id === selectedTemplate);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6 pb-4 border-b flex-shrink-0">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                        <Mail className="mr-3 text-blue-600" />
                        Send Bulk Email
                    </h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                        <X className="h-6 w-6 text-gray-600" />
                    </button>
                </div>
                
                <div className="flex-grow overflow-y-auto pr-4 -mr-4">
                    <p className="mb-4 text-gray-600">You are about to send an email to {selectedApplicantIds.length} applicant(s).</p>

                    <div className="space-y-6">
                        <div>
                            <label htmlFor="template-select" className="block text-sm font-medium text-gray-700 mb-1">Select Email Template</label>
                            <select
                                id="template-select"
                                value={selectedTemplate}
                                onChange={(e) => setSelectedTemplate(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md bg-white"
                                disabled={!!successMessage} // Disable after success
                            >
                                <option value="">-- Choose a template --</option>
                                {templates.map(template => (
                                    <option key={template._id} value={template._id}>{template.name}</option>
                                ))}
                            </select>
                        </div>

                        {chosenTemplate && (
                            <div className="p-4 border rounded-lg bg-gray-50">
                                <h4 className="font-semibold text-gray-800">Template Preview</h4>
                                <div className="mt-2 p-3 bg-white border rounded-md">
                                    <p className="font-bold text-sm">Subject: {chosenTemplate.subject}</p>
                                    <hr className="my-2"/>
                                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{chosenTemplate.body}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Placeholders like {'{candidateName}'} will be filled for each applicant.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- CHANGE: Display success or error message inside the modal --- */}
                <div className="mt-4 h-6"> 
                    {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                    {successMessage && (
                        <p className="text-sm text-green-600 font-semibold text-center flex items-center justify-center">
                            <CheckCircle size={18} className="mr-2"/>
                            {successMessage}
                        </p>
                    )}
                </div>

                <div className="flex justify-end space-x-3 mt-4 pt-4 border-t flex-shrink-0">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">
                        Cancel
                    </button>
                    <button onClick={handleSend} disabled={loading || !selectedTemplate || !!successMessage} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-400 flex items-center">
                        <Send size={18} className="mr-2" />
                        {loading ? 'Sending...' : successMessage ? 'Sent!' : `Send to ${selectedApplicantIds.length} Applicants`}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BulkEmailModal;
