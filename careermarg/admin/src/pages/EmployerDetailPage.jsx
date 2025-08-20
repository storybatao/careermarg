import React, { useState, useEffect, useCallback } from 'react';
import { Briefcase, Users, Mail, Phone, Globe, BarChart3, LogIn, KeyRound, Download, Ban, CheckCircle, RotateCcw, IndianRupee } from 'lucide-react';
import ConfirmationModal from '../components/ConfirmationModal';

const API_BASE_URL = 'http://localhost:4000';

// --- Reusable Components ---
const TabButton = ({ children, isActive, onClick, icon: Icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
            isActive ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
        }`}
    >
        <Icon size={16} className="mr-2" />
        {children}
    </button>
);

const StatCard = ({ title, value, icon: Icon }) => (
    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    </div>
);

// --- Tab Content Components ---
const OverviewTab = ({ stats, employerStatus, onImpersonate, onSuspend, onReactivate, onSendPasswordReset }) => (
    <div className="space-y-6">
        <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4">Key Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard title="Total Jobs Posted" value={stats.totalJobs} icon={Briefcase} />
                <StatCard title="Active Jobs" value={stats.activeJobs} icon={Briefcase} />
                <StatCard title="Total Applications" value={stats.totalApplications} icon={Users} />
            </div>
        </div>
        <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4">Admin Actions</h3>
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
                <p className="text-sm text-red-700">These are powerful actions. Please use with caution.</p>
                <div className="flex items-center gap-2 flex-wrap justify-center">
                    {employerStatus === 'Suspended' ? (
                        <button onClick={onReactivate} className="px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 flex items-center">
                            <RotateCcw size={14} className="mr-1"/> Reactivate Account
                        </button>
                    ) : (
                        <button onClick={onSuspend} className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 flex items-center">
                            <Ban size={14} className="mr-1"/> Suspend Account
                        </button>
                    )}
                    <button onClick={onSendPasswordReset} className="px-3 py-1.5 text-xs font-semibold text-white bg-yellow-500 rounded-md hover:bg-yellow-600 flex items-center"><KeyRound size={14} className="mr-1"/> Send Password Reset</button>
                    <button onClick={onImpersonate} className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 flex items-center"><LogIn size={14} className="mr-1"/> Login as Employer</button>
                </div>
            </div>
        </div>
    </div>
);

const BillingTab = ({ billingHistory, onDownloadInvoice }) => {
    return (
        <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4">Payment History</h3>
            {billingHistory.length > 0 ? (
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-2 text-left">Transaction ID</th>
                            <th className="p-2 text-left">Date</th>
                            <th className="p-2 text-left">Amount</th>
                            <th className="p-2 text-left">Status</th>
                            <th className="p-2 text-right">Invoice</th>
                        </tr>
                    </thead>
                    <tbody>
                        {billingHistory.map(payment => (
                            <tr key={payment._id} className="border-b">
                                <td className="p-2 font-mono text-xs">{payment.razorpay_payment_id}</td>
                                <td className="p-2">{new Date(payment.createdAt).toLocaleDateString('en-IN')}</td>
                                <td className="p-2">₹{(payment.amount / 100).toLocaleString('en-IN')}</td>
                                <td className="p-2"><span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">{payment.status}</span></td>
                                <td className="p-2 text-right">
                                    <button onClick={() => onDownloadInvoice(payment.razorpay_payment_id)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full">
                                        <Download size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="text-center text-gray-500 py-8">No billing history found for this employer.</p>
            )}
        </div>
    );
};


const EmployerDetailPage = ({ employerId }) => {
    const [employer, setEmployer] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState({ totalJobs: 0, activeJobs: 0, totalApplications: 0 });
    const [billingHistory, setBillingHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [modalState, setModalState] = useState({ isOpen: false, action: null });
    const [actionMessage, setActionMessage] = useState({ text: null, type: 'success' });

    useEffect(() => {
        if (actionMessage.text) {
            const timer = setTimeout(() => {
                setActionMessage({ text: null, type: 'success' });
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [actionMessage]);

    const fetchData = useCallback(async () => {
        // setLoading(true); // Keep UI visible during refetch
        setError('');
        const token = localStorage.getItem('adminToken');
        try {
            const [employerRes, jobsRes, appsRes, statsRes, billingRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/admin/employers/${employerId}`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/jobs`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/applications`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/stats`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/billing`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);

            if (!employerRes.ok) throw new Error('Failed to fetch employer details.');
            
            setEmployer(await employerRes.json());
            setJobs(await jobsRes.json());
            setApplications(await appsRes.json());
            setStats(await statsRes.json());
            setBillingHistory(await billingRes.json());

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [employerId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const updateEmployerStatus = async (newStatus) => {
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: newStatus })
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || `Failed to set status to ${newStatus}.`);
            }
            fetchData();
            const successMessage = newStatus === 'Suspended' ? 'Employer account has been suspended.' : 'Employer account has been reactivated.';
            setActionMessage({ text: successMessage, type: 'success' });
        } catch (err) {
            setActionMessage({ text: `Error: ${err.message}`, type: 'error' });
        } finally {
            setModalState({ isOpen: false, action: null });
        }
    };

    const handleConfirmImpersonate = async () => {
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/impersonate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            localStorage.setItem('employerToken', data.token);
            window.open('http://localhost:5173/employer-dashboard', '_blank');
        } catch (err) {
            setActionMessage({ text: `Error: ${err.message}`, type: 'error' });
        } finally {
            setModalState({ isOpen: false, action: null });
        }
    };

    const handleConfirmPasswordReset = async () => {
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/${employerId}/send-reset`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            setActionMessage({ text: 'Password reset email sent successfully.', type: 'success' });
        } catch (err) {
            setActionMessage({ text: `Error: ${err.message}`, type: 'error' });
        } finally {
            setModalState({ isOpen: false, action: null });
        }
    };

    const handleDownloadInvoice = async (paymentId) => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${API_BASE_URL}/api/admin/employers/invoice/${paymentId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Invoice download failed. Ensure the backend route is configured correctly.');
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${paymentId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            setActionMessage({ text: `Error: ${error.message}`, type: 'error' });
        }
    };

    if (loading) return <div className="text-center p-10">Loading employer data...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;
    if (!employer) return null;

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return <OverviewTab 
                            stats={stats} 
                            employerStatus={employer.status}
                            onImpersonate={() => setModalState({ isOpen: true, action: 'impersonate' })} 
                            onSuspend={() => setModalState({ isOpen: true, action: 'suspend' })}
                            onReactivate={() => setModalState({ isOpen: true, action: 'reactivate' })}
                            onSendPasswordReset={() => setModalState({ isOpen: true, action: 'sendReset' })}
                        />;
            case 'billing':
                return <BillingTab billingHistory={billingHistory} onDownloadInvoice={handleDownloadInvoice} />;
            case 'jobs':
                 return (
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Jobs Posted by {employer.companyName}</h3>
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50"><tr><th className="p-2 text-left">Job Title</th><th className="p-2 text-left">Status</th><th className="p-2 text-left">Applications</th></tr></thead>
                            <tbody>
                                {jobs.map(job => (
                                    <tr key={job._id} className="border-b">
                                        <td className="p-2">{job.jobTitle}</td>
                                        <td className="p-2">{job.status}</td>
                                        <td className="p-2">{job.applicationCount || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            case 'applications':
                 return (
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Applications Received</h3>
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50"><tr><th className="p-2 text-left">Candidate</th><th className="p-2 text-left">Job Applied For</th><th className="p-2 text-left">Status</th></tr></thead>
                            <tbody>
                                {applications.map(app => (
                                    <tr key={app._id} className="border-b">
                                        <td className="p-2">{app.fullName}</td>
                                        <td className="p-2">{app.job?.jobTitle || 'N/A'}</td>
                                        <td className="p-2">{app.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            default:
                return null;
        }
    };
    
    const modalConfig = {
        suspend: {
            title: "Suspend Employer Account",
            message: "Are you sure? The employer will not be able to log in or access their account.",
            confirmText: "Yes, Suspend",
            onConfirm: () => updateEmployerStatus('Suspended'),
        },
        reactivate: {
            title: "Reactivate Employer Account",
            message: "Are you sure? The employer will regain access to their account immediately.",
            confirmText: "Yes, Reactivate",
            confirmButtonClass: 'bg-green-600 hover:bg-green-700',
            icon: RotateCcw,
            iconColorClass: 'text-green-600',
            iconBgClass: 'bg-green-100',
            onConfirm: () => updateEmployerStatus('Approved'),
        },
        sendReset: {
            title: "Send Password Reset",
            message: `This will send a password reset link to ${employer.email}. Do you want to continue?`,
            confirmText: "Yes, Send Email",
            confirmButtonClass: 'bg-yellow-500 hover:bg-yellow-600',
            icon: KeyRound,
            iconColorClass: 'text-yellow-600',
            iconBgClass: 'bg-yellow-100',
            onConfirm: handleConfirmPasswordReset,
        },
        impersonate: {
            title: "Login as Employer",
            message: "This will open a new tab where you will be logged in as this employer. Your admin session will remain active here.",
            confirmText: "Yes, Continue",
            confirmButtonClass: 'bg-indigo-600 hover:bg-indigo-700',
            icon: LogIn,
            iconColorClass: 'text-indigo-600',
            iconBgClass: 'bg-indigo-100',
            onConfirm: handleConfirmImpersonate,
        }
    };
    const currentModal = modalState.action ? modalConfig[modalState.action] : {};

    return (
        <>
            <ConfirmationModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState({ isOpen: false, action: null })}
                {...currentModal}
            />

            <div className="space-y-6">
                {actionMessage.text && (
                    <div className={`p-4 rounded-md text-sm font-semibold flex items-center shadow-md animate-fade-in ${actionMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <CheckCircle size={18} className="mr-3" />
                        {actionMessage.text}
                    </div>
                )}

                <section className="p-6 bg-white rounded-xl shadow-sm border">
                    <div className="flex justify-between items-start">
                        <h2 className="text-2xl font-bold text-gray-800">{employer.companyName}</h2>
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                            employer.status === 'Approved' ? 'bg-green-100 text-green-800' :
                            employer.status === 'Suspended' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                        }`}>
                            {employer.status}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 text-sm">
                        <p className="flex items-center text-gray-600"><Mail className="w-4 h-4 mr-2" /> {employer.email}</p>
                        <p className="flex items-center text-gray-600"><Phone className="w-4 h-4 mr-2" /> {employer.mobileNumber}</p>
                        <a href={employer.companyWebsite} target="_blank" rel="noopener noreferrer" className="flex items-center text-blue-600 hover:underline"><Globe className="w-4 h-4 mr-2" /> {employer.companyWebsite || 'Not Provided'}</a>
                    </div>
                </section>

                <div className="flex space-x-2 border-b">
                    <TabButton isActive={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={BarChart3}>Overview</TabButton>
                    <TabButton isActive={activeTab === 'jobs'} onClick={() => setActiveTab('jobs')} icon={Briefcase}>Jobs ({jobs.length})</TabButton>
                    <TabButton isActive={activeTab === 'applications'} onClick={() => setActiveTab('applications')} icon={Users}>Apps ({applications.length})</TabButton>
                    <TabButton isActive={activeTab === 'billing'} onClick={() => setActiveTab('billing')} icon={IndianRupee}>Billing</TabButton>
                </div>

                <div className="p-6 bg-white rounded-xl shadow-sm border min-h-[300px]">
                    {renderTabContent()}
                </div>
            </div>
        </>
    );
};

export default EmployerDetailPage;