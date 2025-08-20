import React, { useState, useEffect, useCallback } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Clock, Users, Briefcase, Eye, BarChart2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';
const PIE_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#14B8A6', '#EF4444'];

const StatCard = ({ title, value, icon: Icon, unit = '' }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="text-3xl font-bold text-gray-800">{value}{unit}</p>
            </div>
        </div>
    </div>
);

const JobAnalytics = () => {
    const [funnelData, setFunnelData] = useState([]);
    const [reportsData, setReportsData] = useState({ averageTimeToHire: 0, jobPerformance: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const [funnelRes, reportsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/employer/analytics/application-funnel`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/analytics/advanced-reports`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);

            if (!funnelRes.ok || !reportsRes.ok) {
                throw new Error('Failed to fetch analytics data.');
            }
            const funnel = await funnelRes.json();
            const reports = await reportsRes.json();
            setFunnelData(funnel);
            setReportsData(reports);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return <div className="p-8 text-center text-lg text-gray-500 animate-pulse">Loading analytics data...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-lg text-red-500">Error: {error}</div>;
    }

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <BarChart2 className="mr-3 text-blue-600" /> Analytics & Reports
                </h1>
                <p className="text-gray-600 mt-2">Gain strategic insights into your hiring process and performance.</p>
            </header>

            {/* Key Metrics */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Average Time to Hire" value={reportsData.averageTimeToHire} unit=" days" icon={Clock} />
                <StatCard title="Total Job Posts" value={reportsData.jobPerformance.length} icon={Briefcase} />
                <StatCard title="Total Applications" value={funnelData.reduce((acc, curr) => acc + curr.value, 0)} icon={Users} />
            </section>

            {/* Application Funnel */}
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Application Funnel</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie data={funnelData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={(entry) => `${entry.name} (${entry.value})`}>
                            {funnelData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </section>

            {/* Job Post Performance */}
            <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Job Post Performance</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-6 py-3">Job Title</th>
                                <th className="px-6 py-3">Views</th>
                                <th className="px-6 py-3">Applications</th>
                                <th className="px-6 py-3">Conversion Rate</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportsData.jobPerformance.map(job => (
                                <tr key={job.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{job.title}</td>
                                    <td className="px-6 py-4">{job.views}</td>
                                    <td className="px-6 py-4">{job.applications}</td>
                                    <td className="px-6 py-4 font-semibold">{job.views > 0 ? `${((job.applications / job.views) * 100).toFixed(1)}%` : '0.0%'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default JobAnalytics;