import React, { useState, useEffect, useCallback } from 'react';
import { Check, X, Eye, ArrowLeft, User, FileText, ListChecks, Clock, CheckCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// A modal for entering a rejection reason
const RejectionModal = ({ onSubmit, onCancel }) => {
    const [reason, setReason] = useState('');
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
                <h3 className="text-lg font-bold mb-4">Rejection Reason</h3>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows="4"
                    className="w-full p-2 border rounded"
                    placeholder="Please provide a reason for rejecting this document..."
                />
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                    <button onClick={() => onSubmit(reason)} className="px-4 py-2 bg-red-600 text-white rounded">Submit Rejection</button>
                </div>
            </div>
        </div>
    );
};


const OnboardingDetailView = ({ candidate, onBack }) => {
    const [documents, setDocuments] = useState([]);
    const [checklist, setChecklist] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showRejectionModalFor, setShowRejectionModalFor] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('employerToken');
        try {
            const [docsResponse, checklistResponse] = await Promise.all([
                 fetch(`${API_BASE_URL}/api/employer/onboarding/application/${candidate._id}/documents`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                 fetch(`${API_BASE_URL}/api/employer/onboarding/application/${candidate._id}/checklist`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (!docsResponse.ok || !checklistResponse.ok) throw new Error('Failed to fetch onboarding details.');
            
            const docsData = await docsResponse.json();
            const checklistData = await checklistResponse.json();

            setDocuments(docsData);
            setChecklist(checklistData);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [candidate._id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleStatusUpdate = async (documentId, status, rejectionReason = '') => {
        // This function remains unchanged
        if (!documentId) {
            alert("Cannot update status for a document that has not been uploaded yet.");
            return;
        }
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/onboarding/documents/${documentId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status, rejectionReason })
            });
            if (!response.ok) throw new Error('Failed to update status.');
            fetchData();
            if (showRejectionModalFor) setShowRejectionModalFor(null);
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    
    if (loading) return <div className="p-8 text-center">Loading document details...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <>
            {showRejectionModalFor && (
                <RejectionModal
                    onCancel={() => setShowRejectionModalFor(null)}
                    onSubmit={(reason) => handleStatusUpdate(showRejectionModalFor, 'Rejected', reason)}
                />
            )}
            <div className="bg-white p-8 rounded-xl shadow-sm border">
                <button onClick={onBack} className="flex items-center text-blue-600 mb-6 font-semibold">
                    <ArrowLeft size={18} className="mr-2" /> Back to Onboarding List
                </button>

                <div className="p-4 bg-gray-50 rounded-lg border mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{candidate.fullName}</h2>
                    <p className="text-gray-600">Onboarding for: <strong>{candidate.job.jobTitle}</strong></p>
                </div>

                <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center"><FileText className="mr-2"/> Document Verification</h3>
                    <div className="space-y-3">
                        {documents.map(doc => (
                            <div key={doc.documentType} className="p-3 border rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{doc.documentType}</p>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                        doc.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                        doc.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                        doc.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                    }`}>{doc.status}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {doc.filePath ? (
                                        <>
                                            <a href={`${API_BASE_URL}${doc.filePath}`} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-gray-100 rounded-full" title="View Document">
                                                <Eye size={18} className="text-gray-600"/>
                                            </a>
                                            <button onClick={() => handleStatusUpdate(doc._id, 'Approved')} className="p-2 bg-green-100 text-green-700 rounded-full hover:bg-green-200" title="Approve">
                                                <Check size={18}/>
                                            </button>
                                            <button onClick={() => setShowRejectionModalFor(doc._id)} className="p-2 bg-red-100 text-red-700 rounded-full hover:bg-red-200" title="Reject">
                                                <X size={18}/>
                                            </button>
                                        </>
                                    ) : (
                                        <span className="text-xs text-gray-400">Not Uploaded</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* *** YAHAN NAYA CODE ADD KIYA GAYA HAI *** */}
                {checklist && checklist.tasks.length > 0 && (
                     <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center"><ListChecks className="mr-2"/> Checklist Progress</h3>
                        <div className="space-y-3">
                            {checklist.tasks.map(task => (
                                <div key={task.taskTemplateId} className={`p-3 border rounded-lg flex items-center ${task.status === 'Completed' ? 'bg-green-50' : ''}`}>
                                    {task.status === 'Completed' ? <CheckCircle size={18} className="mr-3 text-green-600"/> : <Clock size={18} className="mr-3 text-yellow-600"/>}
                                    <p className={`font-medium ${task.status === 'Completed' ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{task.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default OnboardingDetailView;