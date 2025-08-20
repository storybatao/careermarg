import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Link as LinkIcon, User } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css'; // Don't forget to install this library

const API_BASE_URL = 'http://localhost:4000';

const InterviewSchedulerModal = ({ applicant, job, onClose }) => {
  const [selectedDateTime, setSelectedDateTime] = useState(new Date());
  const [interviewLink, setInterviewLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!selectedDateTime || !interviewLink) {
      setError('Please select a date, time, and provide an interview link.');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('employerToken');
      const response = await fetch(`${API_BASE_URL}/api/employer/schedule-interview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          applicantId: applicant._id,
          jobId: job._id,
          dateTime: selectedDateTime,
          interviewLink,
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to schedule interview.');
      }

      setSuccess('Interview scheduled successfully!');
      setTimeout(onClose, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-8 flex flex-col">
        <div className="flex justify-between items-center mb-6 pb-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Calendar className="mr-3 text-blue-600" />
            Schedule Interview
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <p className="text-lg font-semibold text-gray-800">For: {applicant.fullName}</p>
            <p className="text-sm text-gray-500">Position: {job.jobTitle}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <div className="flex space-x-2">
              <div className="flex items-center w-full">
                <DatePicker
                  selected={selectedDateTime}
                  onChange={date => setSelectedDateTime(date)}
                  showTimeSelect
                  dateFormat="MMMM d, yyyy h:mm aa"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="interviewLink" className="block text-sm font-medium text-gray-700 mb-1">Interview Link (e.g., Zoom, Google Meet)</label>
            <div className="relative mt-1">
                <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                    type="url"
                    id="interviewLink"
                    value={interviewLink}
                    onChange={(e) => setInterviewLink(e.target.value)}
                    className="w-full p-2 pl-10 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://zoom.us/j/..."
                    required
                />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
          {success && <p className="text-sm text-green-600 mt-4">{success}</p>}

          <div className="flex justify-end space-x-3 mt-8 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-400">
              {loading ? 'Scheduling...' : 'Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewSchedulerModal;
