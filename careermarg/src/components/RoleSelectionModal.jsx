import React from 'react';
import { XMarkIcon, UserIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';

const RoleSelectionModal = ({ isOpen, onClose, onSelectRole }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg mx-auto text-center">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Welcome to CareerMarg</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                        <XMarkIcon className="h-6 w-6 text-gray-500" />
                    </button>
                </div>

                <p className="text-gray-600 mb-8">To continue, please select your role:</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Student / Candidate Card */}
                    <button
                        onClick={() => onSelectRole('student')}
                        className="group p-6 bg-blue-50 border-2 border-blue-200 rounded-xl hover:bg-blue-100 hover:border-blue-400 transition-all duration-300 transform hover:scale-105"
                    >
                        <UserIcon className="h-16 w-16 mx-auto text-blue-500 group-hover:text-blue-600 transition-colors" />
                        <h3 className="mt-4 text-xl font-semibold text-blue-800">Student / Candidate</h3>
                        <p className="mt-1 text-sm text-blue-600">I'm here to explore careers and find jobs.</p>
                    </button>

                    {/* Employer / Recruiter Card */}
                    <button
                        onClick={() => onSelectRole('employer')}
                        className="group p-6 bg-green-50 border-2 border-green-200 rounded-xl hover:bg-green-100 hover:border-green-400 transition-all duration-300 transform hover:scale-105"
                    >
                        <BuildingOffice2Icon className="h-16 w-16 mx-auto text-green-500 group-hover:text-green-600 transition-colors" />
                        <h3 className="mt-4 text-xl font-semibold text-green-800">Employer / Recruiter</h3>
                        <p className="mt-1 text-sm text-green-600">I'm here to post jobs and hire talent.</p>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoleSelectionModal;