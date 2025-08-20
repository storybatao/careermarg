import React from 'react';
import { X, FileText } from 'lucide-react';

/**
 * A modal component to display a resume PDF.
 * It uses an iframe to embed the PDF directly in the modal.
 * @param {object} props - The component props.
 * @param {string} props.resumeUrl - The URL of the resume to display.
 * @param {function} props.onClose - The function to call when the modal is closed.
 */
const ResumeViewerModal = ({ resumeUrl, onClose }) => {
    if (!resumeUrl) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl p-6 flex flex-col">
                {/* Modal Header */}
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                        <FileText size={24} className="mr-3 text-blue-600" />
                        Candidate Resume
                    </h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <X className="h-6 w-6 text-gray-600" />
                    </button>
                </div>

                {/* Modal Content - The resume viewer */}
                <div className="flex-grow mt-4">
                    <iframe
                        src={resumeUrl}
                        title="Candidate Resume"
                        className="w-full h-full border-none rounded-lg"
                    >
                        Your browser does not support iframes. You can download the resume directly.
                    </iframe>
                </div>

                {/* Modal Footer */}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResumeViewerModal;
