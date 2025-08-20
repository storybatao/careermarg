import React, { useState, useEffect } from 'react';
import { X, UploadCloud, Send } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist'; // --- NEW CODE ADDED ---

// --- NEW CODE ADDED: Configure the PDF.js worker ---
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const ApplicationModal = ({ jobId, jobTitle, onClose, onSuccess }) => {
    // Form state
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [coverLetter, setCoverLetter] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [resumeText, setResumeText] = useState(''); // --- NEW CODE ADDED ---

    // UI/UX state
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        // Placeholder for pre-filling user data
    }, []);

    // --- NEW CODE ADDED: Function to read text from PDF ---
    const extractTextFromPdf = async (file) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            const pdfData = new Uint8Array(event.target.result);
            const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
            let textContent = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const text = await page.getTextContent();
                textContent += text.items.map(s => s.str).join(' ');
            }
            setResumeText(textContent);
        };
        reader.readAsArrayBuffer(file);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setResumeFile(file);
            setFileName(file.name);
            setError('');
            if (file.type === 'application/pdf') {
                extractTextFromPdf(file); // Extract text when file is selected
            } else {
                setResumeText(''); // Clear text if not a PDF
            }
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) {
            setResumeFile(file);
            setFileName(file.name);
            setError('');
            if (file.type === 'application/pdf') {
                extractTextFromPdf(file); // Extract text on drop
            } else {
                setResumeText('');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!resumeFile) {
            setError('Please upload your resume.');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('fullName', fullName);
        formData.append('email', email);
        formData.append('phoneNumber', phoneNumber);
        formData.append('coverLetter', coverLetter);
        formData.append('resume', resumeFile);
        formData.append('resumeText', resumeText); // --- NEW CODE ADDED ---

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`http://localhost:4000/api/applications/jobs/${jobId}/apply`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.headers.get("content-type")?.includes("application/json")) {
                    throw new Error(data.message || 'Failed to submit application.');
                }
                throw new Error(`Server responded with status: ${response.status}`);
            }

            onSuccess();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4" onDragEnter={handleDrag}>
            <form 
                onSubmit={handleSubmit}
                className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 flex flex-col max-h-[90vh]"
            >
                <div className="flex justify-between items-center mb-6 pb-4 border-b">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Apply for {jobTitle}</h2>
                        <p className="text-sm text-gray-500">Submit your application below.</p>
                    </div>
                    <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                        <X className="h-6 w-6 text-gray-600" />
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4 pr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Full Name</label>
                            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full mt-1 p-2 border rounded-md" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Address</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mt-1 p-2 border rounded-md" required />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone Number (Optional)</label>
                        <input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full mt-1 p-2 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Cover Letter (Optional)</label>
                        <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows="4" className="w-full mt-1 p-2 border rounded-md"></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Upload Resume (PDF only)</label>
                        <div 
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                        >
                            <input type="file" id="resume-upload" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept=".pdf" />
                            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-600">
                                <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                            </p>
                            {fileName && <p className="mt-2 text-xs text-gray-500">{fileName}</p>}
                        </div>
                    </div>
                </div>
                
                {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}

                <div className="mt-8 flex justify-end pt-4 border-t space-x-3">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">Cancel</button>
                    <button type="submit" disabled={loading} className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-green-400 flex items-center">
                        <Send size={18} className="mr-2"/>
                        {loading ? 'Submitting...' : 'Submit Application'}
                    </button>
                </div>
            </form>
            {dragActive && <div className="absolute inset-0 w-full h-full" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
        </div>
    );
};

export default ApplicationModal;