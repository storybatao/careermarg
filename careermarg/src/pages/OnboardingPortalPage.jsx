import React, { useState, useEffect, useCallback } from 'react';
import { UploadCloud, CheckCircle, XCircle, Clock, FileText, User, ListChecks, CheckSquare, ArrowRight, ArrowLeft, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// *** NEW CODE ADDED HERE: A modal to display policies ***
const PolicyModal = ({ task, onClose, onAgree }) => (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
        <div className="bg-white p-6 rounded-lg w-full max-w-2xl shadow-xl flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center mb-4 pb-2 border-b">
                <h2 className="text-xl font-bold">{task.title}</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20}/></button>
            </div>
            <div className="flex-grow overflow-y-auto mb-4">
                {task.documentLink ? (
                    <iframe src={task.documentLink} className="w-full h-full min-h-[50vh]" title={task.title}></iframe>
                ) : (
                    <p>No document link provided for this policy.</p>
                )}
            </div>
            <div className="flex justify-end space-x-2">
                <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                <button onClick={onAgree} className="px-4 py-2 bg-green-600 text-white rounded">I Agree & Complete Task</button>
            </div>
        </div>
    </div>
);


const Stepper = ({ currentStep, steps }) => (
    // This component remains unchanged
    <div className="w-full mb-8">
        <div className="flex justify-between items-center">
            {steps.map((step, index) => (
                <React.Fragment key={step}>
                    <div className="flex flex-col items-center text-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${currentStep >= index + 1 ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                            {currentStep > index + 1 ? <CheckCircle size={24} /> : <span>{index + 1}</span>}
                        </div>
                        <p className={`mt-2 text-sm font-semibold ${currentStep >= index + 1 ? 'text-blue-600' : 'text-gray-400'}`}>{step}</p>
                    </div>
                    {index < steps.length - 1 && <div className={`flex-grow h-1 mx-4 ${currentStep > index + 1 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>}
                </React.Fragment>
            ))}
        </div>
    </div>
);

const DocumentRow = ({ doc, onFileSelect, onUpload, uploading, message }) => {
    // This component remains unchanged
    const getStatusIndicator = () => {
        if (doc.status === 'Not Uploaded') {
            return <span className="text-sm font-semibold text-gray-500">Not Uploaded</span>;
        }
        return (
            <div className="flex flex-col items-center">
                <span className="flex items-center text-sm font-semibold text-green-600 mb-1">
                    <CheckCircle size={16} className="mr-2"/> Uploaded Successfully
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    doc.status === 'Approved' ? 'bg-blue-100 text-blue-800' :
                    doc.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                }`}>
                    Verification: {doc.status}
                </span>
            </div>
        );
    };

    return (
        <div className="p-4 bg-white border border-gray-200 rounded-lg grid grid-cols-1 md:grid-cols-3 items-center gap-4">
            <div>
                <p className="font-bold text-gray-800">{doc.name}</p>
                {doc.status === 'Rejected' && doc.rejectionReason && (
                    <p className="text-xs text-red-500 mt-1">Reason: {doc.rejectionReason}</p>
                )}
            </div>
            <div className="text-center">
                {getStatusIndicator()}
            </div>
            <div className="flex flex-col items-end">
                <div className="flex items-center space-x-2">
                    <input
                        type="file"
                        id={`file-${doc.name}`}
                        className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        onChange={(e) => onFileSelect(doc.name, e.target.files[0])}
                        accept=".pdf,.png,.jpg,.jpeg"
                        disabled={uploading || doc.status === 'Approved' || doc.status === 'Pending'}
                    />
                    <button
                        onClick={() => onUpload(doc.name)}
                        disabled={uploading || doc.status === 'Approved' || doc.status === 'Pending'}
                        className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                </div>
                {message && <p className={`text-xs mt-2 ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>{message.text}</p>}
            </div>
        </div>
    );
};

// *** NEW LOGIC: This component now handles different task types ***
const OnboardingTaskRow = ({ task, onToggle, onTaskClick }) => {
    const isCompleted = task.status === 'Completed';

    const handleInteraction = () => {
        // If it's a policy, open the modal via onTaskClick.
        // For other types, just toggle the status.
        if (task.taskType === 'Policy Acknowledgement') {
            onTaskClick(task);
        } else {
            onToggle(task.taskTemplateId, !isCompleted);
        }
    };

    return (
        <div className={`p-4 flex items-center justify-between rounded-lg transition-all ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'} border`}>
            <div className="flex items-center">
                <button
                    onClick={handleInteraction}
                    className="mr-4 flex-shrink-0"
                    // Disable checkbox for Document Upload type, as it's automatic
                    disabled={task.taskType === 'Document Upload'} 
                >
                    <CheckSquare size={24} className={isCompleted ? "text-green-600" : "text-gray-400 hover:text-gray-600"} />
                </button>
                <button 
                    onClick={handleInteraction}
                    className={`font-medium text-left ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-800'}`}
                    disabled={isCompleted || task.taskType === 'Document Upload'}
                >
                    {task.title}
                </button>
            </div>
            {isCompleted && (
                <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">Completed</span>
            )}
        </div>
    );
};


const ChecklistSection = ({ tasks, onToggleTask, onTaskClick }) => (
    <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border">
        <div className="text-center mb-6">
            <ListChecks size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800">Your Onboarding Checklist</h2>
            <p className="text-gray-600 mt-1">Please complete the following tasks to proceed.</p>
        </div>
        <div className="space-y-3">
            {tasks.map(task => (
                <OnboardingTaskRow key={task.taskTemplateId} task={task} onToggle={onToggleTask} onTaskClick={onTaskClick} />
            ))}
        </div>
    </div>
);

const DocumentsSection = ({ checklist, onFileSelect, onUpload, uploading, messages }) => (
    // This component remains unchanged
    <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border">
        <div className="text-center mb-6">
            <FileText size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800">Required Documents</h2>
            <p className="text-gray-600 mt-1">Please upload the following documents for verification.</p>
        </div>
        <div className="space-y-4">
            {checklist.map(doc => (
                <DocumentRow 
                    key={doc.name}
                    doc={doc}
                    onFileSelect={onFileSelect}
                    onUpload={onUpload}
                    uploading={uploading[doc.name]}
                    message={messages[doc.name]}
                />
            ))}
        </div>
    </div>
);


const OnboardingPortalPage = ({ token }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [documentChecklist, setDocumentChecklist] = useState([]);
    const [onboardingTasks, setOnboardingTasks] = useState([]);
    const [userName, setUserName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [files, setFiles] = useState({});
    const [uploading, setUploading] = useState({});
    const [messages, setMessages] = useState({});

    // *** NEW CODE ADDED HERE: State to manage the policy modal ***
    const [viewingPolicyTask, setViewingPolicyTask] = useState(null);
    
    const areAllTasksCompleted = onboardingTasks.every(task => task.status === 'Completed');

    const fetchPortalData = useCallback(async () => {
        // This function remains unchanged
        if (!token) {
            setError('Authentication token is missing. This link may be invalid.');
            setLoading(false);
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/public/onboarding/portal/${token}`);
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to fetch onboarding details.');
            }
            const data = await response.json();
            setDocumentChecklist(data.documentChecklist);
            setOnboardingTasks(data.onboardingChecklist?.tasks || []);
            setUserName(data.userName);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchPortalData();
    }, [fetchPortalData]);
    
    const handleFileSelect = (documentType, file) => {
        setFiles(prev => ({ ...prev, [documentType]: file }));
    };

    const handleUpload = async (documentType) => {
        // This function remains unchanged
        const file = files[documentType];
        if (!file) {
            setMessages(prev => ({ ...prev, [documentType]: { type: 'error', text: 'Please select a file first.' } }));
            return;
        }
        
        setUploading(prev => ({ ...prev, [documentType]: true }));
        setMessages(prev => ({ ...prev, [documentType]: null }));

        const formData = new FormData();
        formData.append('document', file);
        formData.append('documentType', documentType);
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/public/onboarding/portal/${token}/upload`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            setMessages(prev => ({ ...prev, [documentType]: { type: 'success', text: data.message } }));
            fetchPortalData();

        } catch (err) {
            setMessages(prev => ({ ...prev, [documentType]: { type: 'error', text: err.message } }));
        } finally {
            setUploading(prev => ({ ...prev, [documentType]: false }));
        }
    };
    
    const handleTaskToggle = async (taskTemplateId, isCompleted) => {
        // This function remains unchanged
        setOnboardingTasks(prevTasks =>
            prevTasks.map(task =>
                task.taskTemplateId === taskTemplateId
                    ? { ...task, status: isCompleted ? 'Completed' : 'Pending' }
                    : task
            )
        );

        try {
            const response = await fetch(`${API_BASE_URL}/api/public/onboarding/portal/${token}/task`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    taskTemplateId,
                    status: isCompleted ? 'Completed' : 'Pending'
                }),
            });
            if (!response.ok) {
                fetchPortalData();
                throw new Error('Failed to update task status.');
            }
        } catch (err) {
            console.error(err.message);
            fetchPortalData();
        }
    };
    
    if (loading) return <div className="text-center p-10">Loading Onboarding Portal...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <div className="bg-gray-50 min-h-screen p-8">
            {/* *** NEW CODE ADDED HERE: Render the policy modal *** */}
            {viewingPolicyTask && (
                <PolicyModal
                    task={viewingPolicyTask}
                    onClose={() => setViewingPolicyTask(null)}
                    onAgree={() => {
                        handleTaskToggle(viewingPolicyTask.taskTemplateId, true);
                        setViewingPolicyTask(null);
                    }}
                />
            )}
            <div className="max-w-4xl mx-auto">
                <div className="bg-white p-8 rounded-xl shadow-lg border text-center">
                     <User size={48} className="mx-auto text-blue-600 mb-4" />
                    <h1 className="text-3xl font-bold text-gray-800">Welcome, {userName}!</h1>
                    <p className="text-gray-600 mt-2">Please complete the steps below to finish your onboarding process.</p>
                </div>
                
                <div className="mt-8">
                    <Stepper currentStep={currentStep} steps={['Complete Checklist', 'Upload Documents']} />

                    {currentStep === 1 && (
                        <>
                            {onboardingTasks.length > 0 && (
                                <ChecklistSection 
                                    tasks={onboardingTasks} 
                                    onToggleTask={handleTaskToggle} 
                                    onTaskClick={setViewingPolicyTask} 
                                />
                            )}
                            <div className="flex justify-end mt-6">
                                <button
                                    onClick={() => setCurrentStep(2)}
                                    disabled={!areAllTasksCompleted}
                                    className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
                                >
                                    Next Step <ArrowRight size={18} className="ml-2"/>
                                </button>
                            </div>
                             {!areAllTasksCompleted && <p className="text-right text-sm text-gray-500 mt-2">Please complete all tasks to proceed.</p>}
                        </>
                    )}

                    {currentStep === 2 && (
                        <>
                            <DocumentsSection 
                                checklist={documentChecklist}
                                onFileSelect={handleFileSelect}
                                onUpload={handleUpload}
                                uploading={uploading}
                                messages={messages}
                            />
                             <div className="flex justify-between mt-6">
                                <button
                                    onClick={() => setCurrentStep(1)}
                                    className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 flex items-center"
                                >
                                    <ArrowLeft size={18} className="mr-2"/> Previous Step
                                </button>
                                <div className="p-3 bg-green-100 text-green-800 rounded-lg font-semibold">
                                    All Steps Completed!
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OnboardingPortalPage;