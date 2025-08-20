import React, { useState } from 'react';
import { ChatBubbleLeftEllipsisIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

// WhatsAppAlerts component
function WhatsAppAlerts({ navigateTo }) {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    stream: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission (placeholder for backend integration)
  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call to save data
    setTimeout(() => {
      console.log('Form Data Submitted:', formData);
      setIsSubmitted(true);
      setIsLoading(false);
      // In a real app, you'd send this data to Firebase/Google Sheet
    }, 2000); // Simulate network delay
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">WhatsApp Alerts</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Entrance exam forms, deadlines, aur important career tips sidhe apne WhatsApp par pao!
        </p>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-gray-700 text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                id="name"
                placeholder="Apna poora naam likhein"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="mobile" className="block text-gray-700 text-sm font-medium mb-2">Mobile Number (WhatsApp)</label>
              <input
                type="tel"
                name="mobile"
                id="mobile"
                placeholder="e.g., 9876543210"
                value={formData.mobile}
                onChange={handleChange}
                pattern="[0-9]{10}" // Basic 10-digit number pattern
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Please enter a 10-digit Indian mobile number.</p>
            </div>
            <div>
              <label htmlFor="stream" className="block text-gray-700 text-sm font-medium mb-2">Your Stream/Interest</label>
              <select
                name="stream"
                id="stream"
                value={formData.stream}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              >
                <option value="">Select your stream</option>
                <option value="Science (JEE/NEET)">Science (JEE/NEET)</option>
                <option value="Commerce">Commerce</option>
                <option value="Arts/Humanities">Arts/Humanities</option>
                <option value="Vocational/Skills">Vocational/Skills</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="flex justify-center mt-8">
              <button
                type="submit"
                className="px-8 py-4 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
                disabled={isLoading}
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <ChatBubbleLeftEllipsisIcon className="h-5 w-5 mr-2" />
                )}
                {isLoading ? 'Submitting...' : 'Get Free Alerts on WhatsApp'}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-10">
            <CheckCircleIcon className="h-20 w-20 text-green-500 mx-auto mb-6 animate-bounce-in" />
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Aapki request submit ho gayi hai!</h3>
            <p className="text-lg text-gray-700 mb-6">
              Aapko jald hi WhatsApp par important alerts milna shuru ho jayenge.
            </p>
            <button
              onClick={() => navigateTo('home')}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Go to Homepage
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default WhatsAppAlerts;
