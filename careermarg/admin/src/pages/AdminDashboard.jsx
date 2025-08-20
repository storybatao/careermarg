import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import TeamAndRoles from './TeamAndRoles';
import ContentPage from './ContentPage';
import EmployerManagement from './EmployerManagement';
import JobManagement from './JobManagement';
import ApplicationOversightPage from './ApplicationOversightPage';
import EmployerDetailPage from './EmployerDetailPage';
import BroadcastCenterPage from './BroadcastCenterPage';
import AdminSupportPage from './AdminSupportPage';
import CouponManagementPage from './CouponManagementPage';
import MarketingHubPage from './MarketingHubPage'; // *** NEW CODE ADDED HERE ***
import { ArrowLeft, Users, Briefcase, Clock, Zap, Building, FilePlus, Star, IndianRupee, TrendingUp } from 'lucide-react';
import AdminNotificationDropdown from '../components/AdminNotificationDropdown';
import io from 'socket.io-client';

const API_BASE_URL = 'http://localhost:4000';
const socket = io(API_BASE_URL);

// --- Live Activity Feed Component ---
const ActivityFeed = ({ activities }) => {
    const ICONS = {
        NEW_EMPLOYER: <Users className="h-5 w-5 text-blue-500" />,
        NEW_JOB_POSTED: <FilePlus className="h-5 w-5 text-green-500" />,
        PLAN_UPGRADE: <Star className="h-5 w-5 text-purple-500" />,
    };

    const formatTimeAgo = (timestamp) => {
        const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " minutes ago";
        return "Just now";
    };

    return (
        <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                <Zap className="mr-2 text-yellow-500" /> Live Activity
            </h2>
            <div className="p-6 mt-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                {activities.length > 0 ? (
                    <ul className="space-y-4">
                        {activities.map((activity, index) => (
                            <li key={index} className="flex items-center space-x-3">
                                <div className="p-2 bg-gray-100 rounded-full">
                                    {ICONS[activity.type] || <Briefcase className="h-5 w-5 text-gray-500" />}
                                </div>
                                <div className="flex-grow">
                                    <p className="text-sm text-gray-700">{activity.message}</p>
                                    <p className="text-xs text-gray-400">{formatTimeAgo(activity.timestamp)}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-600 text-center py-4">No recent activity to display.</p>
                )}
            </div>
        </div>
    );
};


// The main dashboard content with stat cards
const DashboardContent = ({ onStatCardClick, activities }) => {
    const [financials, setFinancials] = useState({ mrr: '0', newSubsCount: 0, pendingApprovals: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFinancials = async () => {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await fetch(`${API_BASE_URL}/api/admin/dashboard/financials`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) throw new Error('Failed to fetch financial data.');
                const data = await response.json();
                setFinancials(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchFinancials();
    }, []);

    const StatCard = ({ title, value, icon, color, filter }) => (
      <div 
        onClick={() => onStatCardClick(filter)}
        className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg hover:border-blue-500 transition-all duration-300 cursor-pointer"
      >
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="mt-1 text-3xl font-bold text-gray-800">{value}</p>
          </div>
          <div className={`p-3 rounded-full ${color}`}>{icon}</div>
        </div>
      </div>
    );
    
    return (
        <div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Monthly Recurring Revenue" value={loading ? '...' : `₹${financials.mrr}`} icon={<IndianRupee className="w-6 h-6 text-green-800" />} color="bg-green-100" filter={{}} />
                <StatCard title="New Subs (This Month)" value={loading ? '...' : financials.newSubsCount} icon={<TrendingUp className="w-6 h-6 text-blue-800" />} color="bg-blue-100" filter={{}} />
                <StatCard title="Total Employers" value="85" icon={<Building className="w-6 h-6 text-purple-800" />} color="bg-purple-100" filter={{ status: '' }} />
                <StatCard title="Pending Approvals" value={loading ? '...' : financials.pendingApprovals} icon={<Clock className="w-6 h-6 text-red-800" />} color="bg-red-100" filter={{ status: 'Pending' }} />
            </div>
            <ActivityFeed activities={activities} />
        </div>
    );
};


const AdminDashboard = ({ onLogout }) => {
  const [activePage, setActivePage] = useState('Dashboard');
  const [viewingEmployerId, setViewingEmployerId] = useState(null);
  const [activities, setActivities] = useState([]);
  const [employerFilters, setEmployerFilters] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
        socket.emit('authenticate', token);
    }

    const handleNewActivity = (activity) => {
        setActivities(prevActivities => [activity, ...prevActivities].slice(0, 7)); // Keep last 7 activities
    };
    
    socket.on('newActivity', handleNewActivity);

    return () => {
        socket.off('newActivity', handleNewActivity);
    };
  }, []);

  const handleStatCardClick = (filters) => {
    if (filters.status !== undefined) {
        setEmployerFilters(filters);
        setActivePage('Employers');
    }
  };

  const renderContent = () => {
    if (viewingEmployerId) {
        return (
            <div>
                <button
                    onClick={() => setViewingEmployerId(null)}
                    className="flex items-center px-4 py-2 mb-6 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to All Employers
                </button>
                <EmployerDetailPage employerId={viewingEmployerId} />
            </div>
        );
    }
      
    switch (activePage) {
      case 'Team & Roles':
        return <TeamAndRoles socket={socket} />;
      case 'Content':
        return <ContentPage socket={socket} />;
      case 'Employers':
        return <EmployerManagement onViewDetails={setViewingEmployerId} initialFilters={employerFilters} socket={socket} />;
      case 'Jobs':
        return <JobManagement />;
      case 'Applications':
        return <ApplicationOversightPage />;
      case 'Broadcast':
        return <BroadcastCenterPage />;
      case 'Marketing': // *** NEW CODE ADDED HERE ***
        return <MarketingHubPage />;
      case 'Support':
        return <AdminSupportPage />;
      case 'Coupons':
        return <CouponManagementPage />;
      case 'Dashboard':
      default:
        return <DashboardContent onStatCardClick={handleStatCardClick} activities={activities} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      
      <div className="flex flex-col flex-1 overflow-y-auto">
        <header className="flex items-center justify-between p-6 bg-white border-b border-gray-200">
            <h1 className="text-2xl font-semibold text-gray-800">
                {viewingEmployerId ? 'Employer Details' : activePage}
            </h1>
            <div className="flex items-center space-x-4">
                <AdminNotificationDropdown />
                <button
                  onClick={onLogout}
                  className="px-4 py-2 font-semibold text-white bg-red-500 rounded-lg shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  Logout
                </button>
            </div>
        </header>

        <main className="p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;