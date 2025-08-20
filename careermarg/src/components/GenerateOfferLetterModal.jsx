import React, { useState, useEffect, useCallback } from 'react';
import { X, Send, FileText, Download } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const GenerateOfferLetterModal = ({ applicant, job, onClose, onSuccess }) => {
    const [templates, setTemplates] = useState([]);
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [offerDetails, setOfferDetails] = useState({
        joiningDate: '',
        salary: '',
        customMessage: ''
    });
    const [previewHtml, setPreviewHtml] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Fetch available offer letter templates when the modal opens
    useEffect(() => {
        const fetchTemplates = async () => {
            const token = localStorage.getItem('employerToken');
            try {
                const response = await fetch(`${API_BASE_URL}/api/employer/offer-templates`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) throw new Error('Could not fetch templates.');
                const data = await response.json();
                setTemplates(data);
                if (data.length > 0) {
                    setSelectedTemplateId(data[0]._id); // Select the first template by default
                }
            } catch (err) {
                setError(err.message);
            }
        };
        fetchTemplates();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setOfferDetails(prev => ({ ...prev, [name]: value }));
    };
    
    // Function to generate a preview of the offer letter
    const handlePreview = async () => {
        if (!selectedTemplateId) return;
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/offer-templates/preview`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    templateId: selectedTemplateId,
                    applicantName: applicant.fullName,
                    jobTitle: job.jobTitle,
                    ...offerDetails
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to generate preview.');
            setPreviewHtml(data.html);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Function to send the offer letter
    const handleSendOffer = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/offer-templates/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    templateId: selectedTemplateId,
                    applicationId: applicant._id,
                    ...offerDetails
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to send offer.');
            onSuccess(); // Notify parent component of success
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-8 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6 pb-4 border-b">
                    <h2 className="text-2xl font-bold text-gray-800">Generate Offer Letter</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X /></button>
                </div>

                <div className="flex-grow overflow-y-auto pr-4 space-y-4">
                    <p>To: <strong>{applicant.fullName}</strong> for the role of <strong>{job.jobTitle}</strong></p>
                    
                    <div>
                        <label className="block text-sm font-medium">Select Template</label>
                        <select value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)} className="w-full p-2 border rounded-md bg-white">
                            {templates.map(t => <option key={t._id} value={t._id}>{t.templateName}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium">Joining Date</label>
                            <input type="date" name="joiningDate" value={offerDetails.joiningDate} onChange={handleChange} className="w-full p-2 border rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Salary / Stipend</label>
                            <input type="text" name="salary" value={offerDetails.salary} onChange={handleChange} placeholder="e.g., ₹50,000 per month" className="w-full p-2 border rounded-md" />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium">Custom Message (Optional)</label>
                        <textarea name="customMessage" value={offerDetails.customMessage} onChange={handleChange} rows="3" className="w-full p-2 border rounded-md" placeholder="Add a personal note..."></textarea>
                    </div>

                    <button type="button" onClick={handlePreview} disabled={loading} className="w-full px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md flex items-center justify-center">
                        <FileText size={16} className="mr-2"/>
                        {loading ? 'Generating...' : 'Preview Offer Letter'}
                    </button>

                    {previewHtml && (
                        <div className="mt-4 p-4 border rounded-lg bg-gray-50 max-h-64 overflow-y-auto">
                            <h4 className="font-semibold text-gray-800 mb-2">Preview:</h4>
                            <div className="prose prose-sm" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                        </div>
                    )}
                </div>

                {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}

                <div className="mt-8 flex justify-end pt-4 border-t space-x-3">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSendOffer} disabled={loading || !previewHtml} className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-green-400 flex items-center">
                        <Send size={18} className="mr-2"/>
                        {loading ? 'Sending...' : 'Send Offer'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GenerateOfferLetterModal;