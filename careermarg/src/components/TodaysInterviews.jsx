import React, { useState, useEffect, useCallback } from 'react';
import { Clock, UserCheck, MessageSquare, Download, CheckCircle, XCircle } from 'lucide-react';

// You would create this as a new component file
const InterviewFeedbackModal = ({ interview, onClose, onSave }) => {
    const [feedback, setFeedback] = useState(interview.feedback || '');
    const [result, setResult] = useState(interview.result || 'Pending');

    const handleSave = () => {
        // When saving, set the interview status to 'Completed'
        onSave(interview._id, { feedback, result, status: 'Completed' });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-lg shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Feedback for {interview.applicant.fullName}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">&times;</button>
                </div>
                
                {/* --- NEW: Display existing feedback if it exists --- */}
                {interview.status === 'Completed' && (
                    <div className="mb-4 p-3 bg-gray-50 border rounded-lg">
                        <h3 className="font-semibold text-gray-700">Previously Saved Feedback:</h3>
                        <p className="text-gray-600 mt-1 whitespace-pre-wrap">{interview.feedback || 'No notes were saved.'}</p>
                        <p className="mt-2">
                            <span className="font-semibold">Result:</span>
                            <span className={`ml-2 font-bold ${interview.result === 'Qualified' ? 'text-green-600' : 'text-red-600'}`}>
                                {interview.result}
                            </span>
                        </p>
                    </div>
                )}

                <label htmlFor="feedback-notes" className="block text-sm font-medium text-gray-700 mb-1">
                    {interview.status === 'Completed' ? 'Update Feedback Notes' : 'Feedback Notes'}
                </label>
                <textarea
                    id="feedback-notes"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows="6"
                    className="w-full p-2 border rounded mb-4 focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your notes about the candidate..."
                ></textarea>
                <div className="mb-4">
                    <label htmlFor="interview-result" className="block text-sm font-medium text-gray-700 mb-1">Interview Result:</label>
                    <select id="interview-result" value={result} onChange={(e) => setResult(e.target.value)} className="w-full p-2 border rounded bg-white">
                        <option value="Pending">Pending</option>
                        <option value="Qualified">Qualified for Next Round</option>
                        <option value="Not Qualified">Not Qualified</option>
                    </select>
                </div>
                <div className="flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Save Feedback</button>
                </div>
            </div>
        </div>
    );
};

const TodaysInterviews = () => {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState(null);

    const fetchTodaysInterviews = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch('http://localhost:4000/api/employer/interviews/today', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setInterviews(data);
        } catch (error) {
            console.error("Failed to fetch today's interviews:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTodaysInterviews();
    }, [fetchTodaysInterviews]);

    const handleSaveFeedback = async (id, feedbackData) => {
        const token = localStorage.getItem('employerToken');
        try {
            await fetch(`http://localhost:4000/api/employer/interviews/${id}/feedback`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(feedbackData)
            });
            fetchTodaysInterviews(); // Refresh the list
            setSelectedInterview(null); // Close modal
        } catch (error) {
            console.error("Failed to save feedback:", error);
        }
    };

    if (loading) return <p>Loading today's interviews...</p>;

    return (
        <>
            {selectedInterview && <InterviewFeedbackModal interview={selectedInterview} onClose={() => setSelectedInterview(null)} onSave={handleSaveFeedback} />}
            <section className="bg-white p-8 rounded-xl shadow-sm border">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Today's Interviews</h2>
                {interviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <p>No interviews scheduled for today.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {interviews
                            // --- FIX ADDED: Filter out interviews with no applicant data to prevent crash ---
                            .filter(interview => interview.applicant && interview.applicant.job)
                            .map(interview => (
                            <div key={interview._id} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between sm:items-center">
                                <div className="mb-4 sm:mb-0">
                                    <p className="font-bold text-gray-800">{interview.applicant.fullName}</p>
                                    <p className="text-sm text-gray-600">For: {interview.applicant.job.jobTitle}</p>
                                    <div className="text-sm text-gray-500 flex items-center mt-1">
                                        <Clock size={14} className="mr-2" />
                                        {new Date(interview.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {/* --- NEW: Visual indicator for completed interviews --- */}
                                    {interview.status === 'Completed' && (
                                        <span 
                                          className={`flex items-center text-sm font-semibold px-3 py-1 rounded-full ${
                                              interview.result === 'Qualified' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                          }`}
                                        >
                                          {interview.result === 'Qualified' ? <CheckCircle size={16} className="mr-2"/> : <XCircle size={16} className="mr-2"/>}
                                          {interview.result}
                                        </span>
                                    )}
                                    <a href={`http://localhost:4000${interview.applicant.resumeUrl}`} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-gray-100 rounded-full" title="View Resume">
                                        <Download size={20} className="text-gray-600"/>
                                    </a>
                                    <button onClick={() => setSelectedInterview(interview)} className="px-4 py-2 text-sm bg-blue-600 text-white font-semibold rounded-lg flex items-center shadow-sm hover:bg-blue-700">
                                        <MessageSquare size={16} className="mr-2" />
                                        {interview.status === 'Completed' ? 'View/Edit Feedback' : 'Add Feedback'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
};

export default TodaysInterviews;