import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, User, Mail, Phone, Briefcase, Calendar, FileText, Download } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const InfoCard = ({ label, value, icon: Icon }) => (
    <div className="bg-gray-50 p-4 rounded-lg border">
        <label className="text-xs text-gray-500 font-semibold flex items-center mb-1">
            <Icon size={14} className="mr-2" /> {label}
        </label>
        <p className="text-gray-800">{value || 'Not provided'}</p>
    </div>
);

const EmployeeProfilePage = ({ employeeId, onBack }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/employees/${employeeId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch employee profile.');
            const data = await response.json();
            setProfile(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [employeeId]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    if (loading) return <div className="p-8 text-center">Loading employee profile...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!profile) return null;

    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border animate-fade-in">
            <button onClick={onBack} className="flex items-center text-blue-600 mb-6 font-semibold">
                <ArrowLeft size={18} className="mr-2" /> Back to Employee Directory
            </button>

            <div className="flex items-center mb-6">
                <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-3xl font-bold mr-4">
                    {profile.fullName.charAt(0)}
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{profile.fullName}</h1>
                    <p className="text-gray-600">{profile.jobTitle}</p>
                </div>
            </div>
            
            <div className="space-y-6">
                {/* Personal & Job Information */}
                <section>
                    <h3 className="font-bold text-lg mb-3">Personal & Job Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InfoCard label="Full Name" value={profile.fullName} icon={User} />
                        <InfoCard label="Email Address" value={profile.email} icon={Mail} />
                        <InfoCard label="Job Title" value={profile.jobTitle} icon={Briefcase} />
                        <InfoCard label="Joining Date" value={new Date(profile.joiningDate).toLocaleDateString()} icon={Calendar} />
                    </div>
                </section>

                {/* Onboarding Documents */}
                <section>
                    <h3 className="font-bold text-lg mb-3">Onboarding Documents</h3>
                    <div className="space-y-2">
                        {profile.documents.map(doc => (
                            <div key={doc._id} className="p-3 border rounded-md flex justify-between items-center bg-gray-50">
                                <span className="font-medium text-sm">{doc.documentType}</span>
                                <a href={`${API_BASE_URL}${doc.filePath}`} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-gray-200 rounded-full">
                                    <Download size={16} className="text-gray-600"/>
                                </a>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default EmployeeProfilePage;