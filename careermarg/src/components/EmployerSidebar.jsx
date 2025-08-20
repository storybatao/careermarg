import React from 'react';
// *** 1. UserPlus ICON IMPORT KIYA GAYA HAI ***
import { LayoutDashboard, Briefcase, Users, Building2, LogOut, Settings, PlusCircle, Clock, UserCircle, MessageSquare, LifeBuoy, CreditCard, BarChart3, Zap, UserCheck, UserPlus } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const NavIcon = ({ iconName }) => {
  const icons = {
    Dashboard: <LayoutDashboard size={20} />,
    'Job Analytics': <BarChart3 size={20} />,
    'My Jobs': <Briefcase size={20} />,
    'Post New Job': <PlusCircle size={20} />,
    'Applications': <Users size={20} />,
    'Onboarding': <UserCheck size={20} />,
    'Employees': <UserPlus size={20} />, // *** 2. NAYA ICON ADD HUA HAI ***
    'Talent Pool': <Zap size={20} />,
    "Today's Interviews": <Clock size={20} />,
    'Team & Roles': <UserCircle size={20} />,
    'Team Hub': <MessageSquare size={20} />,
    'Company Profile': <Building2 size={20} />,
    'Settings': <Settings size={20} />,
    'Help & Support': <LifeBuoy size={20} />,
    'Billing': <CreditCard size={20} />, 
  };
  return <span className="mr-4">{icons[iconName]}</span>;
};

const permissionMap = {
    'Dashboard': 'dashboard.view',
    'Job Analytics': 'dashboard.view',
    'My Jobs': 'jobs.view',
    'Post New Job': 'jobs.create',
    'Applications': 'applications.view',
    'Onboarding': 'applications.view',
    'Employees': 'team.view', // *** 3. NAYI PERMISSION MAPPING ADD HUI HAI ***
    'Talent Pool': 'talentPool.view',
    "Today's Interviews": 'dashboard.view',
    'Team & Roles': 'team.view',
    'Team Hub': 'hub.view',
    'Company Profile': 'companyProfile.view',
    'Settings': 'settings.view',
    'Help & Support': 'settings.view',
    'Billing': 'settings.billing', 
};

const EmployerSidebar = ({ activePage, setActivePage, employerData, onLogout, userRole }) => {
  const allNavLinks = [
    { name: 'Dashboard', icon: 'Dashboard' },
    { name: 'Job Analytics', icon: 'Job Analytics' },
    { name: 'My Jobs', icon: 'My Jobs' },
    { name: 'Post New Job', icon: 'Post New Job' },
    { name: 'Applications', icon: 'Applications' },
    { name: 'Onboarding', icon: 'Onboarding' },
    { name: 'Employees', icon: 'Employees' }, // *** 4. NAYA LINK ADD HUA HAI ***
    { name: 'Talent Pool', icon: 'Talent Pool' },
    { name: "Today's Interviews", icon: "Today's Interviews" },
    { name: 'Team & Roles', icon: 'Team & Roles' },
    { name: 'Team Hub', icon: 'Team Hub' },
    { name: 'Company Profile', icon: 'Company Profile' },
    { name: 'Settings', icon: 'Settings' },
    { name: 'Billing', icon: 'Billing' }, 
    { name: 'Help & Support', icon: 'Help & Support' },
  ];

  const filteredNavLinks = userRole ? allNavLinks.filter(link => {
      const permissionKey = permissionMap[link.name];
      if (!permissionKey) return true;
      const [category, action] = permissionKey.split('.');
      return userRole.permissions?.[category]?.[action] === true;
  }) : [];

  const companyInitial = employerData?.companyName ? employerData.companyName.charAt(0).toUpperCase() : 'E';
  const logoUrl = employerData?.companyLogo ? `${API_BASE_URL}${employerData.companyLogo}` : null;

  return (
    <aside className="flex flex-col w-60 flex-shrink-0 px-5 py-8 overflow-y-auto no-scrollbar bg-blue-800 border-r rtl:border-r-0 rtl:border-l border-blue-900">
      <div className="flex items-center justify-center mb-12">
        <div className="flex items-center justify-center w-10 h-10 font-bold text-blue-700 bg-white rounded-full">
            CM
        </div>
        <h1 className="ml-3 text-2xl font-bold text-white">Employer</h1>
      </div>

      <div className="flex flex-col justify-between flex-1">
        <nav className="-mx-3 space-y-2">
          {filteredNavLinks.map((link) => (
            <button
              key={link.name}
              className={`flex items-center w-full px-3 py-2.5 text-blue-100 transition-colors duration-300 transform rounded-lg hover:bg-blue-700 hover:text-white 
                ${activePage === link.name ? 'bg-blue-700 text-white font-semibold' : ''}`
              }
              onClick={() => setActivePage(link.name)}
            >
              <NavIcon iconName={link.name} />
              <span className="mx-2 text-sm font-medium">{link.name}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 mt-6 border-t border-blue-700">
           <div className="flex items-center px-3 py-2 text-blue-100 transition-colors duration-300 transform rounded-lg cursor-pointer hover:bg-blue-700">
                <img
                    className="object-cover w-9 h-9 rounded-full ring-2 ring-blue-300 bg-white text-blue-800 flex items-center justify-center font-bold"
                    src={logoUrl || `https://placehold.co/40x40/e0e7ff/3730a3?text=${companyInitial}`}
                    alt="Company Logo"
                />
                <div className="mx-4">
                    <p className="text-sm font-semibold text-white">{employerData?.companyName || 'Employer User'}</p>
                    <p className="text-xs text-blue-200">{userRole?.name || 'Logged In'}</p>
                </div>
           </div>
            <button
                onClick={onLogout}
                className="flex items-center w-full px-3 py-2.5 mt-4 font-semibold text-blue-100 bg-blue-700 rounded-lg shadow-md hover:bg-blue-800 transition-colors duration-200"
            >
                <LogOut size={20} className="mr-4" />
                <span className="mx-2 text-sm font-medium">Logout</span>
            </button>
        </div>
      </div>
    </aside>
  );
};

export default EmployerSidebar;