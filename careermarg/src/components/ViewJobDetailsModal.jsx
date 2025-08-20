// file: ViewJobDetailsModal.jsx

import React from 'react';
import { X, Briefcase, MapPin, DollarSign, CalendarDays, ClipboardCheck, Wrench, Building2 } from 'lucide-react';

// A specialized card for top-level info, making it scannable
const InfoCard = ({ icon, label, value }) => (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-center">
        <div className="mr-4 text-blue-600 bg-blue-100 p-2 rounded-lg">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="text-base font-semibold text-slate-800">{value || 'N/A'}</p>
        </div>
    </div>
);

// A wrapper for main content sections for consistent styling
const SectionWrapper = ({ title, icon, children }) => (
    <div className="mt-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-100 flex items-center">
            {icon}
            <span className="ml-3">{title}</span>
        </h3>
        {children}
    </div>
);

const ViewJobDetailsModal = ({ job, onClose }) => {
    if (!job) return null;

    return (
        // ===================================================================
        // *** THIS IS THE ONLY LINE THAT HAS CHANGED ***
        // Using a direct RGBA value to ensure the semi-transparent overlay works everywhere.
        // ===================================================================
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.7)] flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl p-8 transform transition-all duration-300 flex flex-col max-h-[90vh]">
                
                {/* --- HEADER --- */}
                <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-200">
                    <div>
                        <div className="flex items-center mb-1">
                            <Briefcase className="h-7 w-7 mr-3 text-blue-600" />
                            <h2 className="text-3xl font-extrabold text-slate-900">{job.jobTitle}</h2>
                        </div>
                        <div className="flex items-center text-slate-500 ml-10">
                            <Building2 size={16} className="mr-2" />
                            <p className="text-lg">{job.employer?.companyName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
                        <X className="h-6 w-6 text-slate-600" />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4 pr-4 -mr-4">
                    {/* --- INFO CARDS FOR KEY DETAILS --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InfoCard icon={<MapPin size={22} />} label="Location" value={job.location} />
                        <InfoCard icon={<DollarSign size={22} />} label="Salary Range" value={job.salaryRange} />
                        <InfoCard icon={<Briefcase size={22} />} label="Employment Type" value={job.employmentType} />
                        <InfoCard icon={<CalendarDays size={22} />} label="Application Deadline" value={new Date(job.applicationDeadline).toLocaleDateString()} />
                    </div>
                    
                    {/* --- REFINED SECTIONS --- */}
                    <SectionWrapper title="Job Description" icon={<ClipboardCheck size={20} />}>
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
                    </SectionWrapper>

                    {job.skillsRequired && job.skillsRequired.length > 0 && (
                        <SectionWrapper title="Skills Required" icon={<Wrench size={20} />}>
                            <div className="flex flex-wrap gap-3">
                                {job.skillsRequired.map((skill, index) => (
                                    <span key={index} className="bg-slate-200 text-slate-800 text-sm font-semibold px-4 py-1.5 rounded-md">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </SectionWrapper>
                    )}

                    {job.responsibilities && job.responsibilities.length > 0 && (
                        <SectionWrapper title="Key Responsibilities" icon={<ClipboardCheck size={20} />}>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 marker:text-blue-600">
                                {job.responsibilities.map((resp, index) => (
                                    <li key={index}>{resp}</li>
                                ))}
                            </ul>
                        </SectionWrapper>
                    )}
                </div>

                <div className="mt-8 flex justify-end pt-6 border-t border-slate-200">
                    <button onClick={onClose} className="px-8 py-2.5 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-700 transition-colors shadow-sm">Close</button>
                </div>
            </div>
        </div>
    );
};

export default ViewJobDetailsModal;