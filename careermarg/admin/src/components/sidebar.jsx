import React from 'react';
import { LifeBuoy, Ticket, Megaphone } from 'lucide-react'; // *** NEW CODE MODIFIED HERE ***

// A dedicated component for the SVG icons to keep the main component clean
const NavIcon = ({ iconName }) => {
  const icons = {
    Dashboard: (
      <svg xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
    'Team & Roles': (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m-7.5-2.962c.566-.649 1.26-1.25 2.028-1.785a9.954 9.954 0 014.212 0c.768.535 1.462 1.136 2.028 1.785m-8.256 0a4.5 4.5 0 01-9 0m9 0c.566-.649 1.26-1.25 2.028-1.785a9.954 9.954 0 014.212 0c.768.535 1.462 1.136 2.028 1.785m-8.256 0A4.5 4.5 0 016.75 12.75a4.5 4.5 0 019 0m-9 0a4.5 4.5 0 00-9 0" />
        </svg>
    ),
    Content: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
        </svg>
    ),
    Employers: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
        </svg>
    ),
    Jobs: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-1.125 0-2.062.938-2.062 2.063v7.625c0 1.125.937 2.063 2.063 2.063h10.25c1.125 0 2.063-.938 2.063-2.063V10.312c0-1.125-.938-2.063-2.063-2.063H8.25M9 12h3.75M9 15h3.75M9 18h3.75" />
        </svg>
    ),
    Applications: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    Broadcast: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
        </svg>
    ),
    Marketing: <Megaphone className="w-6 h-6" />, // *** NEW CODE ADDED HERE ***
    Coupons: <Ticket className="w-6 h-6" />,
    Support: <LifeBuoy className="w-6 h-6" />,
  };
  return <span className="mr-4 opacity-80">{icons[iconName]}</span>;
};

// The Sidebar now accepts props to manage the active page state
const Sidebar = ({ activePage, setActivePage }) => {
  const navLinks = [
    { name: 'Dashboard', icon: 'Dashboard' },
    { name: 'Team & Roles', icon: 'Team & Roles' },
    { name: 'Content', icon: 'Content' },
    { name: 'Employers', icon: 'Employers' },
    { name: 'Jobs', icon: 'Jobs' },
    { name: 'Applications', icon: 'Applications' },
    { name: 'Broadcast', icon: 'Broadcast' },
    { name: 'Marketing', icon: 'Marketing' }, // *** NEW CODE ADDED HERE ***
    { name: 'Coupons', icon: 'Coupons' },
    { name: 'Support', icon: 'Support' },
  ];

  return (
    <aside className="flex flex-col w-60 h-screen px-5 py-8 overflow-y-auto bg-blue-800 border-r rtl:border-r-0 rtl:border-l border-blue-900">
      <div className="flex items-center justify-center mb-12">
        <div className="flex items-center justify-center w-10 h-10 font-bold text-blue-700 bg-white rounded-full">
            CM
        </div>
        <h1 className="ml-3 text-2xl font-bold text-white">CareerMarg</h1>
      </div>

      <div className="flex flex-col justify-between flex-1">
        <nav className="-mx-3 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.name}
              className={`flex items-center w-full px-3 py-2.5 text-blue-100 transition-colors duration-300 transform rounded-lg hover:bg-blue-700 hover:text-white ${
                activePage === link.name ? 'bg-blue-700 text-white font-semibold' : ''
              }`}
              onClick={() => setActivePage(link.name)}
            >
              <NavIcon iconName={link.icon} />
              <span className="mx-2 text-sm font-medium">{link.name}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 mt-6 border-t border-blue-700">
           <div className="flex items-center px-3 py-2 text-blue-100 transition-colors duration-300 transform rounded-lg cursor-pointer hover:bg-blue-700">
                <img
                    className="object-cover w-9 h-9 rounded-full ring-2 ring-blue-300"
                    src="https://placehold.co/40x40/e0e7ff/3730a3?text=A"
                    alt="Admin Avatar"
                />
                <div className="mx-4">
                    <p className="text-sm font-semibold text-white">Admin User</p>
                    <p className="text-xs text-blue-200">Super Admin</p>
                </div>
           </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;