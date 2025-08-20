import React, { useState, useEffect, useCallback } from 'react';
import { Lock, Search, FileText, Briefcase, Star, User } from 'lucide-react';
import ResumeViewerModal from '../components/ResumeViewerModal';
import io from 'socket.io-client';

const API_BASE_URL = 'http://localhost:4000';

// A dedicated component to show when a feature is locked
const PremiumFeatureLock = () => (
    <div className="text-center p-12 bg-gray-50 rounded-xl border border-gray-200">
        <div className="flex items-center justify-center h-16 w-16 bg-yellow-100 rounded-full mx-auto mb-4">
            <Lock size={32} className="text-yellow-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">This is a Premium Feature</h2>
        <p className="text-gray-600 mt-2 max-w-md mx-auto">
            Upgrade to our Premium Plan to unlock the Talent Pool and get direct access to a curated list of top candidates.
        </p>
        <button className="mt-6 px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg shadow-md hover:bg-yellow-600 transition-all">
            Upgrade to Premium
        </button>
    </div>
);

// A component for displaying a single candidate card
const CandidateCard = ({ candidate, onViewResume }) => (
    <div className="bg-white p-5 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-all duration-300 flex flex-col">
        <div className="flex-grow">
            <div className="flex items-center mb-3">
                <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-bold text-xl">
                    {candidate.name.charAt(0).toUpperCase()}
                </div>
                <div className="ml-4">
                    <h3 className="font-bold text-lg text-gray-900">{candidate.name}</h3>
                    <p className="text-sm text-gray-500">{candidate.email}</p>
                </div>
            </div>
            <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center"><Star size={14} className="mr-2 text-yellow-500" /> Key Skills</h4>
                <div className="flex flex-wrap gap-2">
                    {candidate.skills.slice(0, 4).map((skill, index) => (
                        <span key={index} className="bg-gray-200 text-gray-800 text-xs font-medium px-2.5 py-1 rounded-full">{skill}</span>
                    ))}
                </div>
            </div>
        </div>
        <button
            onClick={() => onViewResume(candidate.resumeUrl)}
            className="w-full mt-auto px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center"
        >
            <FileText size={16} className="mr-2" />
            View Resume
        </button>
    </div>
);


const TalentPoolPage = ({ userRole }) => {
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedResumeUrl, setSelectedResumeUrl] = useState(null);

    const fetchTalentPool = useCallback(async (currentSearchTerm) => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/talent-pool/search?skills=${currentSearchTerm}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch talent pool.');
            }
            const data = await response.json();
            setCandidates(data.candidates || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (userRole?.permissions?.talentPool?.view) {
            fetchTalentPool('');
            
            const socket = io(API_BASE_URL);
            const token = localStorage.getItem('employerToken');
            if (token) {
                socket.emit('authenticate-employer', token);
            }

            socket.on('new-candidate-discoverable', (newCandidate) => {
                setCandidates(prev => {
                    // Avoid adding duplicates
                    if (prev.find(c => c._id === newCandidate._id)) {
                        return prev;
                    }
                    return [newCandidate, ...prev];
                });
            });

            socket.on('candidate-not-discoverable', ({ userId }) => {
                setCandidates(prev => prev.filter(c => c._id !== userId));
            });

            return () => {
                socket.disconnect();
            };

        } else {
            setLoading(false);
        }
    }, [userRole, fetchTalentPool]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchTalentPool(searchTerm);
    };

    if (!userRole?.permissions?.talentPool?.view) {
        return <PremiumFeatureLock />;
    }

    return (
        <>
            {selectedResumeUrl && (
                <ResumeViewerModal
                    resumeUrl={`${API_BASE_URL}${selectedResumeUrl}`}
                    onClose={() => setSelectedResumeUrl(null)}
                />
            )}
            {/* *** THIS IS THE ONLY LINE THAT HAS CHANGED *** */}
            <div className="h-full flex flex-col">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <User size={30} className="mr-3 text-blue-600" />
                        Talent Pool
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Explore profiles of top candidates who have been unlocked for you.
                    </p>
                </header>

                <form onSubmit={handleSearch} className="mb-6">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by skill (e.g., Python, Marketing)..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full max-w-lg p-3 pl-12 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500"
                        />
                         <button type="submit" className="absolute left-0 top-0 bottom-0 px-4 text-gray-400 hover:text-blue-600">
                            <Search className="h-5 w-5" />
                        </button>
                    </div>
                </form>

                {loading ? (
                    <div className="text-center py-12 text-gray-500">Loading candidates...</div>
                ) : error ? (
                    <div className="text-center py-12 text-red-500">{error}</div>
                ) : candidates.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <Briefcase size={40} className="mx-auto mb-4 text-gray-400" />
                        <h3 className="text-xl font-semibold">Your Talent Pool is Empty</h3>
                        <p>No candidates match your search, or you haven't unlocked any yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {candidates.map(candidate => (
                            <CandidateCard
                                key={candidate._id}
                                candidate={candidate}
                                onViewResume={setSelectedResumeUrl}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default TalentPoolPage;