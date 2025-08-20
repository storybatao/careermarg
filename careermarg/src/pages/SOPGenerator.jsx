import React, { useState, useRef } from 'react';
import { ArrowDownTrayIcon, ClipboardDocumentIcon, ShareIcon, EyeIcon, SparklesIcon, BookOpenIcon, LightBulbIcon, CheckCircleIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline'; // Corrected MessageSquareTextIcon to ChatBubbleBottomCenterTextIcon
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Backend API URL - Replace with your Node.js server URL!
// For local development: 'http://localhost:5000'
const API_BASE_URL = 'http://localhost:4000'; // <--- **Change this if your backend is elsewhere!**

// API Key for Gemini API (provided by Canvas or manually set for testing)
// IMPORTANT: If running outside Canvas environment, replace "" with your actual Gemini API Key.
const GEMINI_API_KEY = "AIzaSyCrPsOrJKRRlOqC1_xlVM2UFXnceOfslLU"; // User-provided API Key

// SOPGenerator component
function SOPGenerator({ navigateTo }) {
  const [formData, setFormData] = useState({
    stream: '',
    program: '',
    university: '',
    interests: '',
    projects: '',
    goals: '',
  });
  const [generatedSOP, setGeneratedSOP] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(false); // Loading state for generation
  const [pdfLoading, setPdfLoading] = useState(false); // Loading state for PDF download
  const [errorMessage, setErrorMessage] = useState(''); // Error message state

  // Ref for the generated SOP section to scroll to it
  const sopRef = useRef(null);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Function to generate SOP using Gemini API
  const generateSOP = async () => {
    const { stream, program, university, interests, projects, goals } = formData;

    // Basic validation
    if (!stream || !program || !university || !interests || !goals) {
      setErrorMessage('Please fill in all required fields to generate SOP.');
      return;
    }

    setLoading(true); // Start loading for generation
    setErrorMessage(''); // Clear previous errors
    setGeneratedSOP(''); // Clear previous SOP

    try {
      // Construct the prompt for the Gemini API
      // This is where the AI (Gemini) will be used to generate the SOP text.
      const prompt = `
        Write a detailed and compelling Statement of Purpose (SOP) for a student.
        Ensure the SOP includes a clear introduction, academic background, relevant experiences, future goals, and motivation for the university/program.
        Write the SOP in an engaging and professional tone.
        The SOP should be minimum 400 words and maximum 800 words.

        Student Information:
        - Stream: ${stream}
        - Program applying for: ${program}
        - University Name: ${university}
        - Key academic interests: ${interests}
        - Relevant projects or experiences: ${projects || 'No specific projects or experiences provided.'}
        - Long-term career goals: ${goals}
      `;

      // Check if API key is provided
      if (!GEMINI_API_KEY) {
        throw new Error("Gemini API Key is missing. Please provide it in the code.");
      }

      // Gemini API call to generate the SOP content
      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });
      const payload = { contents: chatHistory };
      const apiKey = GEMINI_API_KEY;
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
      }

      const result = await response.json();

      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        const text = result.candidates[0].content.parts[0].text;
        setGeneratedSOP(text.trim());
      } else {
        setErrorMessage('Unable to generate SOP. Please try again.');
      }
    } catch (error) {
      console.error('Error generating SOP:', error);
      setErrorMessage(`An error occurred while generating SOP: ${error.message}. Please check your API key and network connection.`);
    } finally {
      setLoading(false); // End loading for generation
    }
  };

  // Function to scroll to the generated SOP section
  const scrollToSOP = () => {
    if (sopRef.current) {
      sopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Function to copy SOP to clipboard
  const copyToClipboard = () => {
    if (generatedSOP) {
      const textarea = document.createElement('textarea');
      textarea.value = generatedSOP;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000); // Hide toast after 3 seconds
      } catch (err) {
        console.error('Failed to copy SOP: ', err);
        setErrorMessage('Failed to copy SOP. Please copy manually.');
      }
      document.body.removeChild(textarea);
    }
  };

  // Function to download SOP as PDF
  const handleDownloadPDF = async () => {
    if (!generatedSOP) {
      setErrorMessage('Please generate the SOP first.');
      return;
    }

    setPdfLoading(true); // Start loading for PDF download
    setErrorMessage('');

    try {
      // Ensure this matches your backend URL for PDF generation
      const API_BASE_URL = 'http://localhost:4000';
      const response = await fetch(`${API_BASE_URL}/api/generate-pdf`, { // Corrected path to /api/generate-pdf
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Assuming PDF generation also requires authentication
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          // Use a professional and clean HTML structure for PDF
          html: `
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Statement of Purpose</title>
                <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                <style>
                    body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #333; }
                    .sop-container { padding: 1in; max-width: 8.5in; margin: 0 auto; }
                    .sop-title { font-size: 2em; font-weight: bold; text-align: center; margin-bottom: 1em; color: #1a202c; }
                    .sop-content { white-space: pre-wrap; font-size: 1em; }
                </style>
            </head>
            <body>
                <div class="sop-container">
                    <h1 class="sop-title">Statement of Purpose</h1>
                    <div class="sop-content">${generatedSOP}</div>
                </div>
            </body>
            </html>
          `,
          filename: 'Statement_of_Purpose.pdf',
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`PDF generation failed: ${response.status} - ${errorText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Statement_of_Purpose.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setShowToast(true); // Use the same toast for success
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setErrorMessage(`An error occurred while downloading PDF: ${error.message}. Ensure your backend is running and accessible.`);
    } finally {
      setPdfLoading(false); // End loading for PDF download
    }
  };

  // Function to share SOP to WhatsApp
  const shareToWhatsApp = () => {
    if (!generatedSOP) {
      setErrorMessage('Please generate the SOP first to share.');
      return;
    }
    const message = encodeURIComponent(`Here is my Statement of Purpose:\n\n${generatedSOP}`);
    // Using web.whatsapp.com for broad compatibility
    window.open(`https://web.whatsapp.com/send?text=${message}`, '_blank');
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 font-inter">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-blue-200 transform transition-all duration-300 hover:shadow-3xl relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-40 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>

        {/* Hero Section */}
        <div className="text-center mb-10 bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-8 rounded-2xl shadow-lg">
          <BookOpenIcon className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-pulse-slow" />
          <h2 className="text-4xl font-extrabold mb-3 leading-tight">
            Generate Your Perfect Statement of Purpose
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Craft a compelling SOP that highlights your strengths and aspirations with our AI-powered generator.
          </p>
        </div>

        {/* How It Works Section */}
        <div className="mb-12 p-8 bg-indigo-50 rounded-2xl shadow-md border border-indigo-100">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <LightBulbIcon className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">1. Provide Your Details</h4>
              <p className="text-gray-600 text-sm">Fill out the form with your academic background, interests, and goals.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <SparklesIcon className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">2. AI Generates SOP</h4>
              <p className="text-gray-600 text-sm">Our AI will craft a unique and persuasive SOP tailored to your input.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-indigo-200 p-4 rounded-full mb-4 shadow-md">
                <CheckCircleIcon className="h-10 w-10 text-indigo-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">3. Review & Download</h4>
              <p className="text-gray-600 text-sm">Review the generated SOP, make edits if needed, and download it as PDF.</p>
            </div>
          </div>
        </div>

        {/* SOP Form Section */}
        <div className="p-8 bg-gray-50 rounded-2xl shadow-inner border border-gray-100 mb-10">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6 flex items-center justify-center gap-2">
            <ChatBubbleBottomCenterTextIcon className="h-7 w-7 text-blue-600" /> {/* Corrected to ChatBubbleBottomCenterTextIcon */}
            Your SOP Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <input
              type="text"
              name="stream"
              placeholder="Your Academic Stream (e.g., Computer Science, Business, Arts)"
              value={formData.stream}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            />
            <input
              type="text"
              name="program"
              placeholder="Program Applying For (e.g., Master of Science in AI, MBA)"
              value={formData.program}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            />
            <input
              type="text"
              name="university"
              placeholder="Target University/College Name"
              value={formData.university}
              onChange={handleChange}
              className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            />
            <textarea
              name="interests"
              placeholder="Your key academic interests (e.g., Machine Learning, Financial Analysis, Modern History)"
              value={formData.interests}
              onChange={handleChange}
              rows="3"
              className="md:col-span-2 p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            ></textarea>
            <textarea
              name="projects"
              placeholder="Relevant projects or experiences (e.g., Developed a mobile app, Conducted research on X, Volunteered at Y)"
              value={formData.projects}
              onChange={handleChange}
              rows="3"
              className="md:col-span-2 p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
            ></textarea>
            <textarea
              name="goals"
              placeholder="Your long-term career goals (e.g., Become a Software Engineer at Google, Start my own tech startup)"
              value={formData.goals}
              onChange={handleChange}
              rows="3"
              className="md:col-span-2 p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
              required
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
            <button
              onClick={generateSOP}
              className={`px-8 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              {loading ? 'Generating SOP...' : 'Generate SOP'}
            </button>

            {/* View Generated SOP Button (Preview) - Appears after generation */}
            {generatedSOP && (
              <button
                onClick={scrollToSOP}
                className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-full shadow-md hover:bg-gray-800 transition-all duration-300 flex items-center"
              >
                <EyeIcon className="h-5 w-5 mr-2" /> View Generated SOP
              </button>
            )}
          </div>
        </div> {/* End of SOP Form Section */}

        {/* Error Message Display */}
        {errorMessage && (
          <div className="mt-8 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center shadow-md">
            {errorMessage}
          </div>
        )}

        {/* Generated SOP Preview Section */}
        {generatedSOP && (
          <div ref={sopRef} className="mt-12 p-8 bg-gray-50 border border-gray-200 rounded-2xl shadow-inner">
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6 border-b pb-4">SOP Preview</h3>
            <div className="whitespace-pre-wrap text-gray-800 text-base leading-relaxed p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
              {generatedSOP}
            </div>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
              <button
                onClick={copyToClipboard}
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300 flex items-center"
              >
                <ClipboardDocumentIcon className="h-5 w-5 mr-2" /> Copy SOP
              </button>
              <button
                onClick={handleDownloadPDF}
                className={`px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-all duration-300 flex items-center ${pdfLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={pdfLoading}
              >
                <ArrowDownTrayIcon className="h-5 w-5 mr-2" /> {pdfLoading ? 'Downloading...' : 'Download as PDF'}
              </button>
              <button
                onClick={shareToWhatsApp}
                className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 transition-all duration-300 flex items-center"
              >
                <ShareIcon className="h-5 w-5 mr-2" /> Share to WhatsApp
              </button>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {showToast && (
          <div className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
            Action successful!
          </div>
        )}
      </div>
    </div>
  );
}

export default SOPGenerator;
