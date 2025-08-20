import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, UserX } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const StatCard = ({ title, value, icon }) => (
    <div className="p-6 bg-white rounded-xl shadow-sm border">
        <div className="flex items-center space-x-4">
            {icon}
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="mt-1 text-3xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    </div>
);

const InterviewAnalytics = () => {
    const [stats, setStats] = useState({ scheduled: 0, completed: 0, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchInterviewStats = async () => {
            const token = localStorage.getItem('employerToken');
            setLoading(true);
            try {
                // *** THIS IS THE CORRECTED API URL ***
                const response = await fetch(`${API_BASE_URL}/api/employer/interviews/analytics`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) {
                    throw new Error('Could not fetch interview statistics.');
                }
                const data = await response.json();
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch interview stats:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };
        fetchInterviewStats();
    }, []);

    if (loading) return <p className="text-center p-4">Loading interview stats...</p>;
    if (error) return <p className="text-center p-4 text-red-500">{error}</p>;

    return (
        <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Interview Pipeline</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Scheduled" value={stats.total} icon={<Calendar size={28} className="text-blue-600" />} />
                <StatCard title="Pending Interview" value={stats.scheduled} icon={<UserX size={28} className="text-yellow-600" />} />
                <StatCard title="Interview Completed" value={stats.completed} icon={<UserCheck size={28} className="text-green-600" />} />
            </div>
        </div>
    );
};

export default InterviewAnalytics;