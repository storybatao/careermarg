import React, { useState, useEffect, useCallback } from 'react';
import { UserCheck, ChevronRight } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// Main Component for the Onboarding Oversight Page
const OnboardingOversightPage = ({ onSelectCandidate }) => {
    const [hiredCandidates, setHiredCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchHiredCandidates = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            // This API endpoint will fetch all applications with the status "Hired"
            const response = await fetch(`${API_BASE_URL}/api/employer/applications?status=Hired`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                throw new Error('Failed to fetch hired candidates.');
            }
            const data = await response.json();
            setHiredCandidates(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHiredCandidates();
    }, [fetchHiredCandidates]);

    if (loading) {
        return <div className="p-8 text-center">Loading new hires...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-500">{error}</div>;
    }

    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <UserCheck size={28} className="mr-3 text-blue-600" />
                    Onboarding Management
                </h1>
            </div>

            <p className="text-gray-600 mb-6">
                Review and manage the onboarding process for all your new hires. Select a candidate to view their submitted documents and checklist progress.
            </p>

            <div className="space-y-4">
                {hiredCandidates.length > 0 ? (
                    hiredCandidates.map(candidate => (
                        <div
                            key={candidate._id}
                            // *** THIS IS THE FIX: The onClick handler is now active ***
                            onClick={() => onSelectCandidate(candidate)} 
                            className="p-4 border rounded-lg flex justify-between items-center hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                            <div>
                                <p className="font-bold text-gray-800">{candidate.fullName}</p>
                                <p className="text-sm text-gray-500">Applied for: {candidate.job.jobTitle}</p>
                            </div>
                            <ChevronRight size={20} className="text-gray-400" />
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <p>You have no candidates in the onboarding phase yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OnboardingOversightPage;