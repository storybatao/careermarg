import React from 'react';
import { XMarkIcon, CheckCircleIcon, LightBulbIcon, SparklesIcon, BriefcaseIcon, ChartBarIcon, StarIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

function PsychometricReportModal({ reportData, onClose }) {
  if (!reportData) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-100 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col" style={{ maxHeight: '90vh' }}>
        <div className="p-6 bg-white rounded-t-2xl border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-blue-800">Your Psychometric Report</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
            <XMarkIcon className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        <div className="flex-grow p-6 overflow-y-auto space-y-6">
            <div className="p-6 bg-white rounded-xl border border-gray-200">
                <h3 className="font-bold text-xl text-gray-800 mb-3">Summary</h3>
                <p className="text-gray-700">{reportData.summary}</p>
            </div>
            <div className="p-6 bg-white rounded-xl border border-gray-200">
                <h3 className="font-bold text-xl text-blue-800 flex items-center gap-3 mb-3"><SparklesIcon className="h-6 w-6 text-yellow-500" />Key Traits</h3>
                <div className="flex flex-wrap gap-3">{reportData.keyTraits.map(trait => <span key={trait} className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">{trait}</span>)}</div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 bg-white rounded-xl border border-gray-200"><h3 className="font-bold text-xl text-green-800 flex items-center gap-3 mb-3"><CheckCircleIcon className="h-6 w-6" />Strengths</h3><p className="text-gray-700">{reportData.strengths}</p></div>
                <div className="p-6 bg-white rounded-xl border border-gray-200"><h3 className="font-bold text-xl text-red-800 flex items-center gap-3 mb-3"><ChartBarIcon className="h-6 w-6" />Areas for Development</h3><p className="text-gray-700">{reportData.weaknesses}</p></div>
            </div>
            <div className="p-6 bg-white rounded-xl border border-gray-200"><h3 className="font-bold text-xl text-purple-800 flex items-center gap-3 mb-3"><LightBulbIcon className="h-6 w-6" />Core Interests</h3><p className="text-gray-700">{reportData.interests}</p></div>
            <div className="p-6 bg-white rounded-xl border border-gray-200"><h3 className="font-bold text-xl text-indigo-800 flex items-center gap-3 mb-3"><BriefcaseIcon className="h-6 w-6" />Career Suggestions</h3><ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-gray-700">{reportData.careerSuggestions.map(career => <li key={career} className="flex items-center gap-2"><ChevronRightIcon className="h-4 w-4 text-indigo-400"/>{career}</li>)}</ul></div>
            <div className="p-6 bg-white rounded-xl border border-gray-200">
                <h3 className="font-bold text-xl text-teal-800 flex items-center gap-3 mb-3"><StarIcon className="h-6 w-6" />Actionable Next Steps</h3>
                <div className="space-y-4">
                    {reportData.nextSteps.map(step => (
                        <div key={step.title}>
                            <h4 className="font-semibold text-gray-800">{step.title}</h4>
                            <p className="text-gray-600 text-sm">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
        
        <div className="p-4 bg-white rounded-b-2xl border-t border-gray-200 text-right">
            <button onClick={onClose} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all">
                Close
            </button>
        </div>
      </div>
    </div>
  );
}

export default PsychometricReportModal;
