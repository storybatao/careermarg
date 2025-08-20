import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowDownTrayIcon, EyeIcon, SparklesIcon, PlusCircleIcon, TrashIcon, BookmarkIcon, ClipboardDocumentListIcon, ChartBarIcon, DocumentMinusIcon, BriefcaseIcon, FolderOpenIcon, DocumentPlusIcon, DocumentTextIcon, PencilIcon, XMarkIcon, UserIcon, AcademicCapIcon, BuildingOffice2Icon, CodeBracketIcon, TrophyIcon, IdentificationIcon, LanguageIcon, LightBulbIcon, StarIcon } from '@heroicons/react/24/outline'; // Added more Heroicons and corrected some

// Backend API URL - Replace with your Node.js server URL!
// For local development: 'http://localhost:5000'
const API_BASE_URL = 'http://localhost:4000'; // <--- **Change this if your backend is elsewhere!**

// Gemini API Key (provided by Canvas or manually set for testing)
// IMPORTANT: If running outside Canvas environment, replace "" with your actual Gemini API Key.
const GEMINI_API_KEY = "AIzaSyCrPsOrJKRRlOqC1_xlVM2UFXnceOfslLU"; // User-provided API Key

// --- API Utility for authenticated fetches ---
// This function is crucial for making requests to protected backend routes.
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('token'); // Assuming JWT token is stored in localStorage
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Something went wrong');
  }
  return response.json();
};

// --- Save Resume Modal Component ---
const SaveResumeModal = ({
  showSaveModal, setShowSaveModal,
  saveActionType, currentResumeId, currentResumeName,
  newResumeName, setNewResumeName,
  saveMessage, loadingSave,
  handleSaveResume
}) => {
  if (!showSaveModal) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full animate-scale-in">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">
          {saveActionType === 'save' && currentResumeId ? 'Update Resume Name' : 'Save Resume'}
        </h3>
        <p className="text-gray-600 mb-4">
          Please enter a name for this resume:
        </p>
        <input
          type="text"
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
          placeholder="e.g., My Software Dev Resume, Marketing Resume v1"
          value={newResumeName}
          onChange={(e) => setNewResumeName(e.target.value)}
        />
        {saveMessage && <p className="text-red-500 text-sm mt-2">{saveMessage}</p>}
        <div className="mt-6 flex justify-end space-x-3">
          <button
            onClick={() => setShowSaveModal(false)}
            className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200 shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveResume}
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition duration-200 disabled:opacity-50 shadow-md"
            disabled={loadingSave || !newResumeName.trim()}
          >
            {loadingSave ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Load Resume Modal Component ---
const LoadResumeModal = ({
  showLoadModal, setShowLoadModal,
  loadingLoad, resumes,
  loadResume, userId,
  setResumeToDelete, setShowDeleteConfirm
}) => {
  if (!showLoadModal) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto animate-scale-in">
        <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center justify-between">
          <span>Load Resume</span>
          <button onClick={() => setShowLoadModal(false)} className="text-gray-500 hover:text-gray-700">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </h3>
        {loadingLoad ? (
          <p className="text-center text-gray-600 py-4">Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <p className="text-center text-gray-600 py-4">No saved resumes found. Start by creating a new one!</p>
        ) : (
          <ul className="space-y-3">
            {resumes.map((resume) => (
              <li key={resume.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200 shadow-sm transition-all duration-200 hover:bg-gray-100">
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-lg">{resume.versionName}</p>
                  <p className="text-sm text-gray-500">
                    Last Updated: {new Date(resume.updatedAt).toLocaleDateString()} {new Date(resume.updatedAt).toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => loadResume(resume.id, userId)}
                    className="p-2 bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200 transition duration-200 shadow-sm"
                    title="Load this resume"
                  >
                    <FolderOpenIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => { setResumeToDelete(resume); setShowDeleteConfirm(true); }}
                    className="p-2 bg-red-100 text-red-700 rounded-full hover:bg-red-200 transition duration-200 shadow-sm"
                    title="Delete this resume"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setShowLoadModal(false)}
            className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200 shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Delete Confirm Modal Component ---
const DeleteConfirmModal = ({
  showDeleteConfirm, setShowDeleteConfirm,
  resumeToDelete, loadingSave,
  deleteResume
}) => {
  if (!showDeleteConfirm) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full animate-scale-in">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">Delete Resume</h3>
        <p className="text-gray-600 mb-4">
          Are you sure you want to delete the resume "<span className="font-semibold">{resumeToDelete?.versionName}</span>"? This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end space-x-3">
          <button
            onClick={() => { setShowDeleteConfirm(false); }}
            className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200 shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={deleteResume}
            className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 disabled:opacity-50 shadow-md"
            disabled={loadingSave}
          >
            {loadingSave ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};


// ResumeGenerator component
function ResumeGenerator({ currentUser, onShowAuthModal }) {
  // Initial state for formData - ensures all fields are present from the start
  const initialFormData = {
    name: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
    portfolio: '',
    address: '',
    dob: '',
    summary: '',
    education: [{ degree: '', university: '', year: '', description: '' }],
    experience: [{ title: '', company: '', duration: '', description: '' }],
    skills: '',
    projects: [{ name: '', description: '', link: '' }],
    awards: [{ title: '', description: '' }],
    certifications: [{ title: '', issuer: '', year: '' }],
    languages: '',
    interests: '',
    customSections: [],
  };

  const [formData, setFormData] = useState(initialFormData);
  const [showPreview, setShowPreview] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('modern'); // New state for selected resume format

  // New states for ATS Checker
  const [atsScore, setAtsScore] = useState(null);
  const [atsSuggestions, setAtsSuggestions] = useState([]);
  const [atsFeedback, setAtsFeedback] = useState('');
  const [loadingATS, setLoadingATS] = useState(false);
  const [showATSResults, setShowATSResults] = useState(false); // State to control visibility of ATS results

  // New states for Job Matcher
  const [jobDescription, setJobDescription] = useState('');
  const [jobMatchScore, setJobMatchScore] = useState(null);
  const [jobMatchKeywords, setJobMatchKeywords] = useState([]);
  const [jobMatchSuggestions, setJobMatchSuggestions] = useState([]);
  const [loadingJobMatch, setLoadingJobMatch] = useState(false);
  const [showJobMatchResults, setShowJobMatchResults] = useState(false); // State to control visibility of Job Match results

  // States for Multiple Resume Versions (using server-side persistence)
  const [resumes, setResumes] = useState([]); // List of all saved resumes for the user (metadata)
  const [currentResumeId, setCurrentResumeId] = useState(null); // ID of the currently loaded resume (from server DB)
  const [currentResumeName, setCurrentResumeName] = useState('New Resume'); // Name of the currently loaded resume
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newResumeName, setNewResumeName] = useState('');
  const [saveActionType, setSaveActionType] = useState('save'); // 'save' or 'saveAsNew'
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null); // Resume object to be deleted
  const [isPublished, setIsPublished] = useState(false); // *** NEW CODE ADDED HERE ***

  const previewRef = useRef(null); // Ref for the preview content

  // Check if user is logged in
  const isLoggedIn = currentUser && currentUser.userId;

  // Use currentUser.userId if logged in, otherwise null
  const userId = isLoggedIn ? currentUser.userId : null;


  useEffect(() => {
    // Fetch resumes when component mounts and userId is available (only for logged-in users)
    if (isLoggedIn && userId) {
      fetchResumesMetadata(userId);
    } else {
      // If logged out, clear saved resumes and reset to default
      setResumes([]);
      setFormData(initialFormData);
      setCurrentResumeId(null);
      setCurrentResumeName('New Resume');
    }
  }, [isLoggedIn, userId]); // Re-run when isLoggedIn or userId changes

  // --- Resume Management Functions (Interacting with your Node.js Server) ---

  // Helper function to get resume data as a plain text string for ATS
  const getResumePlainText = (data) => {
    let text = `${data.name}\n${data.email} | ${data.phone} | ${data.linkedin} | ${data.github} | ${data.portfolio} | ${data.address}\n\n`;
    if (data.summary) text += `Summary:\n${data.summary}\n\n`;
    if (data.education.length > 0) {
      text += 'Education:\n';
      data.education.forEach(edu => {
        text += `${edu.degree} from ${edu.university}, ${edu.year}\n`;
        if (edu.description) text += `  ${edu.description}\n`;
      });
      text += '\n';
    }
    if (data.experience.length > 0) {
      text += 'Experience:\n';
      data.experience.forEach(exp => {
        text += `Title: ${exp.title}\nCompany: ${exp.company}\nDuration: ${exp.duration}\nDescription: ${exp.description}\n`;
      });
      text += '\n';
    }
    if (data.skills) text += `Skills:\n${data.skills}\n\n`;
    if (data.projects.length > 0) {
      text += 'Projects:\n';
      data.projects.forEach(proj => {
        text += `Project Name: ${proj.name}\nDescription: ${proj.description}\nLink: ${proj.link}\n`;
      });
      text += '\n';
    }
    if (data.awards.length > 0) {
      text += 'Awards:\n';
      data.awards.forEach(award => {
        text += `${award.title} - ${award.description}\n`;
      });
      text += '\n';
    }
    if (data.certifications.length > 0) {
      text += 'Certifications:\n';
      data.certifications.forEach(cert => {
        text += `${cert.title} by ${cert.issuer} (${cert.year})\n`;
      });
      text += '\n';
    }
    if (data.languages) text += `Languages:\n${data.languages}\n\n`;
    if (data.interests) text += `Interests:\n${data.interests}\n\n`;

    data.customSections.forEach(section => {
      if (section.title && section.content) {
        text += `${section.title}:\n${section.content}\n\n`;
      }
    });
    return text;
  };

  // Function to fetch all resume metadata for the user from your server
  const fetchResumesMetadata = async (currentUserId) => {
    if (!currentUserId || !isLoggedIn) { // Only fetch for logged-in users
      console.log("User not logged in. Cannot fetch resumes metadata.");
      return;
    }
    setLoadingSave(true); // Using loadingSave for this fetch as well
    try {
      const token = localStorage.getItem('token'); // Get JWT token
      const response = await fetch(`${API_BASE_URL}/api/resumes?userId=${currentUserId}`, {
        headers: {
          'Authorization': `Bearer ${token}` // Include JWT token
        }
      });

      if (response.ok) {
        const data = await response.json();
        const sortedResumes = data.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        setResumes(sortedResumes);

        // If there are resumes, load the most recent one by default
        if (sortedResumes.length > 0) {
          await loadResume(sortedResumes[0].id, currentUserId); // Load the full data of the most recent resume
        } else {
          // If no resumes, reset to initial form data and no current resume
          setFormData(initialFormData);
          setCurrentResumeId(null);
          setCurrentResumeName('New Resume');
          setSaveMessage('No resumes found. Starting with a blank form.');
        }
      } else if (response.status === 404) {
        console.log("No existing resumes found for this user. Starting fresh.");
        setFormData(initialFormData);
        setCurrentResumeId(null);
        setCurrentResumeName('New Resume');
        setSaveMessage('No existing resumes found. Starting fresh.');
      } else {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error fetching resumes metadata:', error);
      setSaveMessage('Failed to load resumes from server.');
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Handle form field changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle nested array changes (education, experience, projects, customSections)
  const handleArrayChange = (e, index, section, field) => {
    const { value } = e.target;
    const updatedSection = formData[section].map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setFormData({ ...formData, [section]: updatedSection });
  };

  // Add new item to an array section
  const addArrayItem = (section) => {
    if (section === 'education') {
      setFormData({ ...formData, education: [...formData.education, { degree: '', university: '', year: '', description: '' }] });
    } else if (section === 'experience') {
      setFormData({ ...formData, experience: [...formData.experience, { title: '', company: '', duration: '', description: '' }] });
    } else if (section === 'projects') {
      setFormData({ ...formData, projects: [...formData.projects, { name: '', description: '', link: '' }] });
    } else if (section === 'awards') {
      setFormData({ ...formData, awards: [...formData.awards, { title: '', description: '' }] });
    } else if (section === 'certifications') {
      setFormData({ ...formData, certifications: [...formData.certifications, { title: '', issuer: '', year: '' }] });
    } else if (section === 'languages') { // Assuming languages is an array of objects if you want to track proficiency
        setFormData({ ...formData, languages: [...formData.languages, { name: '', proficiency: '' }] });
    } else if (section === 'customSections') {
      setFormData({ ...formData, customSections: [...formData.customSections, { title: '', content: '' }] });
    }
  };

  // Remove item from an array section
  const removeArrayItem = (section, index) => {
    const updatedSection = formData[section].filter((_, i) => i !== index);
    setFormData({ ...formData, [section]: updatedSection });
  };

  // Handle resume save/save-as-new logic to your Node.js Server
  const handleSaveResume = async () => {
    if (!isLoggedIn) { // If not logged in, show modal
      onShowAuthModal();
      setSaveMessage('Please log in to save your resume.');
      return;
    }
    if (!userId) {
      setSaveMessage('User ID not available. Cannot save resume.');
      return;
    }
    if (!newResumeName.trim()) {
      setSaveMessage('Please enter a name for your resume.');
      return;
    }

    setLoadingSave(true);
    setSaveMessage('');
    setShowSaveModal(false); // Close modal immediately

    try {
      let response;
      let resumeIdToSet = null;
      const token = localStorage.getItem('token'); // Get JWT token

      if (saveActionType === 'save' && currentResumeId) {
        // Update existing resume
        response = await fetch(`${API_BASE_URL}/api/resumes/${currentResumeId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Include JWT token
          },
          body: JSON.stringify({ userId: userId, versionName: newResumeName, resumeData: formData }),
        });
        resumeIdToSet = currentResumeId;
      } else {
        // Save as new or initial save
        response = await fetch(`${API_BASE_URL}/api/resumes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Include JWT token
          },
          body: JSON.stringify({ userId: userId, versionName: newResumeName, resumeData: formData }),
        });
        const result = await response.json();
        resumeIdToSet = result.resumeId; // Server should return the new resume's ID
      }

      if (response.ok) {
        setSaveMessage('Resume saved successfully!');
        setCurrentResumeId(resumeIdToSet);
        setCurrentResumeName(newResumeName);
        fetchResumesMetadata(userId); // Refresh the list of resumes
      } else {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error saving resume to server:', error);
      setSaveMessage('An error occurred while saving the resume to server.');
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 3000); // Clear message after 3 seconds
    }
  };

  // Function to open the save modal
  const openSaveModal = (actionType) => {
    if (!isLoggedIn) { // If not logged in, show modal
      onShowAuthModal();
      setSaveMessage('Please log in to save your resume.');
      return;
    }
    setSaveActionType(actionType);
    // Only set newResumeName if modal is not already open (prevents reset on every render)
    if (!showSaveModal) {
      setNewResumeName(actionType === 'save' && currentResumeName !== 'New Resume' ? currentResumeName : '');
    }
    setShowSaveModal(true);
  };

  // Function to load a selected resume from your Node.js Server
  const loadResume = async (resumeId, currentUserId) => {
    if (!isLoggedIn) { // If not logged in, show modal
      onShowAuthModal();
      setSaveMessage('Please log in to load a resume.');
      return;
    }
    if (!currentUserId) {
      setSaveMessage('User ID not available. Cannot load resume.');
      return;
    }
    setLoadingSave(true); // Using loadingSave for this fetch as well
    setShowLoadModal(false); // Close modal
    setIsPublished(false); // *** NEW CODE ADDED HERE ***
    try {
      const token = localStorage.getItem('token'); // Get JWT token
      const response = await fetch(`${API_BASE_URL}/api/resumes/${resumeId}?userId=${currentUserId}`, {
        headers: {
          'Authorization': `Bearer ${token}` // Include JWT token
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Find the resume metadata to get its name
        const loadedResumeMetadata = resumes.find(r => r.id === resumeId);

        // Ensure all nested arrays are initialized if they are null/undefined from DB
        setFormData({
          ...initialFormData, // Start with all default fields
          ...data.resumeData, // Overlay with loaded data (access resumeData property)
          education: data.resumeData.education || initialFormData.education,
          experience: data.resumeData.experience || initialFormData.experience,
          projects: data.resumeData.projects || initialFormData.projects,
          awards: data.resumeData.awards || initialFormData.awards,
          certifications: data.resumeData.certifications || initialFormData.certifications,
          customSections: data.resumeData.customSections || initialFormData.customSections,
        });
        setCurrentResumeId(resumeId);
        setCurrentResumeName(loadedResumeMetadata ? loadedResumeMetadata.versionName : 'Loaded Resume');
        setSaveMessage('Resume loaded successfully!');
        setShowPreview(false); // Hide preview when loading new resume
        setShowATSResults(false); // Hide ATS results
        setShowJobMatchResults(false); // Hide Job Match results
        setAtsScore(null);
        setAtsFeedback('');
        setAtsSuggestions([]);
        setJobMatchScore(null);
        setJobMatchKeywords([]);
        setJobMatchSuggestions([]);
        setJobDescription('');
      } else {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error loading resume from server:', error);
      setSaveMessage('An error occurred while loading the resume from server.');
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Function to delete a resume from your Node.js Server
  const deleteResume = async () => {
    if (!isLoggedIn) { // If not logged in, show modal
      onShowAuthModal();
      setSaveMessage('Please log in to delete a resume.');
      return;
    }
    if (!userId || !resumeToDelete) {
      setSaveMessage('User ID not available or no resume selected for deletion.');
      return;
    }

    setLoadingSave(true);
    setSaveMessage('');
    setShowDeleteConfirm(false); // Close confirmation modal

    try {
      const token = localStorage.getItem('token'); // Get JWT token
      const response = await fetch(`${API_BASE_URL}/api/resumes/${resumeToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Include JWT token
        },
        body: JSON.stringify({ userId: userId }), // userId in body for DELETE
      });

      if (response.ok) {
        setSaveMessage('Resume deleted successfully!');
        fetchResumesMetadata(userId); // Refresh the list of resumes

        // If the deleted resume was the currently loaded one, reset to a new resume
        if (currentResumeId === resumeToDelete.id) {
          createNewResume(); // Use the existing function to reset form
        }
      } else {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting resume from server:', error);
      setSaveMessage('An error occurred while deleting the resume from server.');
    } finally {
      setLoadingSave(false);
      setResumeToDelete(null); // Clear resume to delete
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Function to create a new blank resume (resets form and current resume info)
  const createNewResume = () => {
    setFormData(initialFormData);
    setCurrentResumeId(null);
    setCurrentResumeName('New Resume');
    setIsPublished(false); // *** NEW CODE ADDED HERE ***
    setSaveMessage('A new blank resume has been created.');
    setShowPreview(false); // Hide preview when starting new
    setShowATSResults(false); // Hide ATS results
    setShowJobMatchResults(false); // Hide Job Match results
    setAtsScore(null);
    setAtsFeedback('');
    setAtsSuggestions([]);
    setJobMatchScore(null);
    setJobMatchKeywords([]);
    setJobMatchSuggestions([]);
    setJobDescription('');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  // --- Existing Functionalities (unchanged logic, just using formData) ---

  // Alias for consistency
  const handleChange = handleInputChange;

  // AI Suggestion for Professional Summary
  const generateSummarySuggestion = async () => {
    setLoadingAI(true);
    try {
      const prompt = `Based on the following education, experience, and skills, generate a concise (3-4 sentences) professional summary for a resume. Focus on strengths and career aspirations.
      Education: ${formData.education.map(edu => `${edu.degree} from ${edu.university}`).join(', ')}
      Experience: ${formData.experience.map(exp => `${exp.title} at ${exp.company}`).join(', ')}
      Skills: ${formData.skills}
      `;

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
        throw new Error(`API error: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
      }

      const result = await response.json();
      if (result.candidates && result.candidates.length > 0 && result.candidates[0].content && result.candidates[0].content.parts && result.candidates[0].content.parts.length > 0) {
        setFormData(prev => ({ ...prev, summary: result.candidates[0].content.parts[0].text }));
      } else {
        console.error("Failed to generate AI summary: Unexpected API response structure.");
        setSaveMessage('Failed to generate AI summary. Please try again.');
      }
    } catch (error) {
      console.error("Error generating summary:", error);
      setSaveMessage(`Error generating AI summary: ${error.message}`);
    } finally {
      setLoadingAI(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // AI Suggestion for Experience Description (bullet points)
  const generateExperienceSuggestion = async (index) => {
    setLoadingAI(true);
    try {
      const currentExperience = formData.experience[index];
      const prompt = `Generate 3-4 impactful bullet points for a resume experience section based on the following details. Focus on achievements and quantifiable results.
      Job Title: ${currentExperience.title}
      Company: ${currentExperience.company}
      Duration: ${currentExperience.duration}
      `;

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
        throw new Error(`API error: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
      }

      const result = await response.json();
      if (result.candidates && result.candidates.length > 0 && result.candidates[0].content && result.candidates[0].content.parts && result.candidates[0].content.parts.length > 0) {
        const newDescription = result.candidates[0].content.parts[0].text;
        const newExperience = [...formData.experience];
        newExperience[index] = { ...newExperience[index], description: newDescription };
        setFormData(prev => ({ ...prev, experience: newExperience }));
      } else {
        console.error("Failed to generate AI bullet points: Unexpected API response structure.");
        setSaveMessage('Failed to generate AI bullet points. Please try again.');
      }
    } catch (error) {
      console.error("Error generating experience bullet points:", error);
      setSaveMessage(`Error generating AI bullet points: ${error.message}`);
    } finally {
      setLoadingAI(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Function to run ATS Check
  const runATSCheck = async () => {
    setLoadingATS(true);
    setShowATSResults(true); // Show results section while loading
    setAtsScore(null);
    setAtsSuggestions([]);
    setAtsFeedback('');

    const resumeText = getResumePlainText(formData); // Use the helper function here

    try {
      const prompt = `You are an Applicant Tracking System (ATS) expert. Analyze the following resume text.
      Provide a score out of 100 based on ATS best practices (keyword optimization, formatting, clarity, impact, action verbs, quantifiable results).
      Also, provide specific, actionable suggestions for improvement to increase its ATS compatibility and overall effectiveness.
      Return the response in a JSON format with 'atsScore' (number), 'atsSuggestions' (array of strings), and 'atsFeedback' (overall textual feedback).
      Please provide the response in English.

      Resume Text:
      ${resumeText}
      `;

      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });
      const payload = {
        contents: chatHistory,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              "atsScore": { "type": "NUMBER" },
              "atsSuggestions": {
                "type": "ARRAY",
                "items": { "type": "STRING" }
              },
              "atsFeedback": { "type": "STRING" }
            },
            "propertyOrdering": ["atsScore", "atsSuggestions", "atsFeedback"]
          }
        }
      };

      const apiKey = GEMINI_API_KEY;
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
      }

      const result = await response.json();
      if (result.candidates && result.candidates.length > 0 && result.candidates[0].content && result.candidates[0].content.parts && result.candidates[0].content.parts.length > 0) {
        const jsonResponse = JSON.parse(result.candidates[0].content.parts[0].text);
        setAtsScore(jsonResponse.atsScore);
        setAtsSuggestions(jsonResponse.atsSuggestions);
        setAtsFeedback(jsonResponse.atsFeedback);
      } else {
        console.error("Failed to generate ATS analysis: Unexpected API response structure.");
        setSaveMessage('Failed to generate ATS analysis. Please try again.');
      }
    } catch (error) {
      console.error("Error running ATS check:", error);
      setSaveMessage(`Error running ATS check: ${error.message}`);
      setAtsScore(null);
      setAtsSuggestions([]);
      setAtsFeedback('ATS analysis failed due to an error.');
    } finally {
      setLoadingATS(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Function to analyze Job Match
  const analyzeJobMatch = async () => {
    setLoadingJobMatch(true);
    setShowJobMatchResults(true); // Show results section while loading
    setJobMatchScore(null);
    setJobMatchKeywords([]);
    setJobMatchSuggestions([]);

    if (!jobDescription.trim()) {
      setSaveMessage('Please paste a job description to analyze.');
      setLoadingJobMatch(false);
      setShowJobMatchResults(false);
      return;
    }

    const resumeText = getResumePlainText(formData); // Use the helper function here

    try {
      const prompt = `You are an expert resume and job description matcher. Analyze the provided resume against the given job description.
      Provide a match score out of 100.
      Identify key skills/keywords from the job description that are present in the resume.
      Identify key skills/keywords from the job description that are missing or could be strengthened in the resume.
      Provide specific, actionable suggestions on how to tailor the resume to better match this specific job description, focusing on adding relevant keywords and rephrasing existing content.
      Return the response in a JSON format with 'matchScore' (number), 'matchedKeywords' (array of strings), 'missingKeywords' (array of strings), and 'suggestions' (array of strings).
      Please provide the response in English.

      Resume Text:
      ${resumeText}

      Job Description:
      ${jobDescription}
      `;

      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });
      const payload = {
        contents: chatHistory,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              "matchScore": { "type": "NUMBER" },
              "matchedKeywords": {
                "type": "ARRAY",
                "items": { "type": "STRING" }
              },
              "missingKeywords": {
                "type": "ARRAY",
                "items": { "type": "STRING" }
              },
              "suggestions": {
                "type": "ARRAY",
                "items": { "type": "STRING" }
              }
            },
            "propertyOrdering": ["matchScore", "matchedKeywords", "missingKeywords", "suggestions"]
          }
        }
      };

      const apiKey = GEMINI_API_KEY;
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API error: ${response.status} - ${errorData.error.message || 'Unknown error'}`);
      }

      const result = await response.json();
      if (result.candidates && result.candidates.length > 0 && result.candidates[0].content && result.candidates[0].content.parts && result.candidates[0].content.parts.length > 0) {
        const jsonResponse = JSON.parse(result.candidates[0].content.parts[0].text);
        setJobMatchScore(jsonResponse.matchScore);
        setJobMatchKeywords(jsonResponse.matchedKeywords);
        setJobMatchSuggestions(jsonResponse.suggestions);
        // Optionally, you might want to show missing keywords as well
        // setJobMatchMissingKeywords(jsonResponse.missingKeywords || []);
      } else {
        console.error("Failed to generate job match analysis: Unexpected API response structure.");
        setSaveMessage('Failed to generate job match analysis. Please try again.');
      }
    } catch (error) {
      console.error("Error analyzing job match:", error);
      setSaveMessage(`Error analyzing job match: ${error.message}`);
      setJobMatchScore(null);
      setJobMatchKeywords([]);
      setJobMatchSuggestions([]);
      setShowJobMatchResults(false);
    } finally {
      setLoadingJobMatch(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Generate resume HTML based on selected format (moved into helper function)
  const generateResumeHTML = (data, format) => {
    const commonStyles = `
      font-family: 'Inter', sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0 auto;
      padding: 20px;
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
      background-color: #fff;
    `;

    // Base styles for sections, can be overridden by format-specific styles
    const baseSectionTitleStyles = `
      font-size: 1.5rem;
      font-weight: bold;
      padding-bottom: 5px;
      margin-top: 20px;
      margin-bottom: 10px;
    `;

    const listItemStyles = `
      margin-bottom: 5px;
    `;

    const headerStyles = `
      text-align: center;
      margin-bottom: 20px;
      padding: 15px;
      border-radius: 8px;
    `;

    const contactInfoStyles = `
      font-size: 0.9rem;
      color: #4b5563; /* Gray-700 */
    `;

    const summaryStyles = `
      font-style: italic;
      color: #4b5563; /* Gray-700 */
      margin-bottom: 15px;
    `;

    // Helper to render array sections
    const renderArraySection = (items, title, fields, descriptions) => {
      if (!items || items.length === 0 || (items.length === 1 && Object.values(items[0]).every(val => val === ''))) return '';
      return `
        <div style="margin-bottom: 15px;">
          <h3 class="section-title">${title}</h3>
          ${items.map(item => `
            <div style="margin-bottom: 10px;">
              <p style="font-weight: bold; margin-bottom: 2px;">
                ${fields.map(field => item[field]).filter(Boolean).join(', ')}
              </p>
              ${descriptions.map(descField => item[descField] ? `<p style="${listItemStyles}">${item[descField]}</p>` : '').join('')}
            </div>
          `).join('')}
        </div>
      `;
    };

    // Helper to render custom sections
    const renderCustomSections = (sections) => {
      if (!sections || sections.length === 0 || (sections.length === 1 && sections[0].title === '' && sections[0].content === '')) return '';
      return sections.map(section => `
        <div style="margin-bottom: 15px;">
          <h3 class="section-title">${section.title}</h3>
          <p>${section.content}</p>
        </div>
      `).join('');
    };

    let htmlContent = '';
    let formatSpecificStyles = '';

    switch (format) {
      case 'modern':
        formatSpecificStyles = `
          .section-title {
            ${baseSectionTitleStyles}
            color: #312e81; /* Indigo-800 */
            border-bottom: 2px solid #a5b4fc; /* Indigo-300 */
          }
          .header-bg {
            background-color: #e0e7ff; /* Indigo-100 */
          }
        `;
        htmlContent = `
          <div style="${commonStyles} max-width: 800px;">
            <div class="header-bg" style="${headerStyles}">
              <h1 style="font-size: 2.5rem; color: #312e81; margin-bottom: 5px;">${data.name || 'Your Name'}</h1>
              <p style="${contactInfoStyles}">
                ${data.email ? `Email: ${data.email}` : ''}
                ${data.phone ? ` | Phone: ${data.phone}` : ''}
                ${data.linkedin ? ` | LinkedIn: <a href="${data.linkedin}" target="_blank" style="color: #4b5563;">${data.linkedin}</a>` : ''}
                ${data.github ? ` | GitHub: <a href="${data.github}" target="_blank" style="color: #4b5563;">${data.github}</a>` : ''}
                ${data.portfolio ? ` | Portfolio: <a href="${data.portfolio}" target="_blank" style="color: #4b5563;">${data.portfolio}</a>` : ''}
                ${data.address ? ` | Address: ${data.address}` : ''}
                ${data.dob ? ` | Date of Birth: ${data.dob}` : ''}
              </p>
            </div>

            ${data.summary ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Summary</h3><p style="${summaryStyles}">${data.summary}</p></div>` : ''}

            ${renderArraySection(data.education, 'Education', ['degree', 'university', 'year'], ['description'])}
            ${renderArraySection(data.experience, 'Experience', ['title', 'company', 'duration'], ['description'])}

            ${data.skills ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Skills</h3><p>${data.skills}</p></div>` : ''}

            ${renderArraySection(data.projects, 'Projects', ['name', 'link'], ['description'])}

            ${renderArraySection(data.awards, 'Awards', ['title'], ['description'])}
            ${renderArraySection(data.certifications, 'Certifications', ['title', 'issuer', 'year'], [])}
            ${data.languages ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Languages</h3><p>${data.languages}</p></div>` : ''}
            ${data.interests ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Interests</h3><p>${data.interests}</p></div>` : ''}

            ${renderCustomSections(data.customSections)}
          </div>
        `;
        break;

      case 'professional':
        formatSpecificStyles = `
          .section-title {
            ${baseSectionTitleStyles}
            color: #1e40af; /* Blue-800 */
            border-bottom: 2px solid #93c5fd; /* Blue-300 */
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .professional-border {
            border-left: 5px solid #1e40af; /* Blue-800 */
            padding-left: 25px;
          }
        `;
        htmlContent = `
          <div style="${commonStyles} max-width: 750px;" class="professional-border">
            <div style="margin-bottom: 20px;">
              <h1 style="font-size: 2.2rem; color: #1e40af; margin-bottom: 5px; border-bottom: 1px solid #93c5fd; padding-bottom: 5px;">${data.name || 'Your Name'}</h1>
              <p style="${contactInfoStyles}">
                ${data.email ? `Email: ${data.email}` : ''}
                ${data.phone ? ` | Phone: ${data.phone}` : ''}
                ${data.linkedin ? ` | LinkedIn: <a href="${data.linkedin}" target="_blank" style="color: #4b5563;">${data.linkedin}</a>` : ''}
                ${data.github ? ` | GitHub: <a href="${data.github}" target="_blank" style="color: #4b5563;">${data.github}</a>` : ''}
                ${data.portfolio ? ` | Portfolio: <a href="${data.portfolio}" target="_blank" style="color: #4b5563;">${data.portfolio}</a>` : ''}
                ${data.address ? ` | Address: ${data.address}` : ''}
                ${data.dob ? ` | Date of Birth: ${data.dob}` : ''}
              </p>
            </div>

            ${data.summary ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Profile Summary</h3><p style="${summaryStyles}">${data.summary}</p></div>` : ''}

            ${renderArraySection(data.experience, 'Work Experience', ['title', 'company', 'duration'], ['description'])}
            ${renderArraySection(data.education, 'Education', ['degree', 'university', 'year'], ['description'])}

            ${data.skills ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Skills</h3><p>${data.skills}</p></div>` : ''}

            ${renderArraySection(data.projects, 'Projects', ['name', 'link'], ['description'])}

            ${renderArraySection(data.awards, 'Awards', ['title'], ['description'])}
            ${renderArraySection(data.certifications, 'Certifications', ['title', 'issuer', 'year'], [])}
            ${data.languages ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Languages</h3><p>${data.languages}</p></div>` : ''}
            ${data.interests ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Interests</h3><p>${data.interests}</p></div>` : ''}

            ${renderCustomSections(data.customSections)}
          </div>
        `;
        break;
      case 'creative':
        formatSpecificStyles = `
          .section-title {
            ${baseSectionTitleStyles}
            color: #6d28d9; /* Purple-700 */
            border-bottom: 3px solid #a78bfa; /* Purple-400 */
            text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
          }
          .creative-header {
            background: linear-gradient(to right, #e9d5ff, #c4b5fd); /* Purple-100 to Purple-200 */
            color: #4c1d95; /* Purple-900 */
          }
          .creative-text {
            color: #5b21b6; /* Purple-800 */
          }
        `;
        htmlContent = `
          <div style="${commonStyles} max-width: 850px;">
            <div class="creative-header" style="${headerStyles}">
              <h1 style="font-size: 3rem; font-weight: bold; margin-bottom: 5px; color: #4c1d95;">${data.name || 'Your Name'}</h1>
              <p style="${contactInfoStyles} color: #6d28d9;">
                ${data.email ? `Email: ${data.email}` : ''}
                ${data.phone ? ` | Phone: ${data.phone}` : ''}
                ${data.linkedin ? ` | LinkedIn: <a href="${data.linkedin}" target="_blank" style="color: #6d28d9;">${data.linkedin}</a>` : ''}
                ${data.github ? ` | GitHub: <a href="${data.github}" target="_blank" style="color: #6d28d9;">${data.github}</a>` : ''}
                ${data.portfolio ? ` | Portfolio: <a href="${data.portfolio}" target="_blank" style="color: #6d28d9;">${data.portfolio}</a>` : ''}
                ${data.address ? ` | Address: ${data.address}` : ''}
                ${data.dob ? ` | Date of Birth: ${data.dob}` : ''}
              </p>
            </div>

            ${data.summary ? `<div style="margin-bottom: 15px;"><h3 class="section-title">A Little About Me</h3><p class="creative-text" style="${summaryStyles}">${data.summary}</p></div>` : ''}

            ${renderArraySection(data.experience, 'My Journey', ['title', 'company', 'duration'], ['description'])}
            ${renderArraySection(data.education, 'My Learning Path', ['degree', 'university', 'year'], ['description'])}

            ${data.skills ? `<div style="margin-bottom: 15px;"><h3 class="section-title">My Skillset</h3><p class="creative-text">${data.skills}</p></div>` : ''}

            ${renderArraySection(data.projects, 'Cool Projects', ['name', 'link'], ['description'])}

            ${renderArraySection(data.awards, 'My Achievements', ['title'], ['description'])}
            ${renderArraySection(data.certifications, 'Certifications', ['title', 'issuer', 'year'], [])}
            ${data.languages ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Languages I Speak</h3><p class="creative-text">${data.languages}</p></div>` : ''}
            ${data.interests ? `<div style="margin-bottom: 15px;"><h3 class="section-title">My Interests</h3><p class="creative-text">${data.interests}</p></div>` : ''}

            ${renderCustomSections(data.customSections)}
          </div>
        `;
        break;
      default: // Fallback to modern
        formatSpecificStyles = `
          .section-title {
            ${baseSectionTitleStyles}
            color: #312e81; /* Indigo-800 */
            border-bottom: 2px solid #a5b4fc; /* Indigo-300 */
          }
          .header-bg {
            background-color: #e0e7ff; /* Indigo-100 */
          }
        `;
        htmlContent = `
          <div style="${commonStyles} max-width: 800px;">
            <div class="header-bg" style="${headerStyles}">
              <h1 style="font-size: 2.5rem; color: #312e81; margin-bottom: 5px;">${data.name || 'Your Name'}</h1>
              <p style="${contactInfoStyles}">
                ${data.email ? `Email: ${data.email}` : ''}
                ${data.phone ? ` | Phone: ${data.phone}` : ''}
                ${data.linkedin ? ` | LinkedIn: <a href="${data.linkedin}" target="_blank" style="color: #4b5563;">${data.linkedin}</a>` : ''}
                ${data.github ? ` | GitHub: <a href="${data.github}" target="_blank" style="color: #4b5563;">${data.github}</a>` : ''}
                ${data.portfolio ? ` | Portfolio: <a href="${data.portfolio}" target="_blank" style="color: #4b5563;">${data.portfolio}</a>` : ''}
                ${data.address ? ` | Address: ${data.address}` : ''}
                ${data.dob ? ` | Date of Birth: ${data.dob}` : ''}
              </p>
            </div>

            ${data.summary ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Summary</h3><p style="${summaryStyles}">${data.summary}</p></div>` : ''}

            ${renderArraySection(data.education, 'Education', ['degree', 'university', 'year'], ['description'])}
            ${renderArraySection(data.experience, 'Experience', ['title', 'company', 'duration'], ['description'])}

            ${data.skills ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Skills</h3><p>${data.skills}</p></div>` : ''}

            ${renderArraySection(data.projects, 'Projects', ['name', 'link'], ['description'])}

            ${renderArraySection(data.awards, 'Awards', ['title'], ['description'])}
            ${renderArraySection(data.certifications, 'Certifications', ['title', 'issuer', 'year'], [])}
            ${data.languages ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Languages</h3><p>${data.languages}</p></div>` : ''}
            ${data.interests ? `<div style="margin-bottom: 15px;"><h3 class="section-title">Interests</h3><p>${data.interests}</p></div>` : ''}

            ${renderCustomSections(data.customSections)}
          </div>
        `;
        break;
    }

    return `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; }
        ${formatSpecificStyles}
      </style>
      ${htmlContent}
    `;
  };

  // Generate PDF (actual implementation)
  const handleDownloadPDF = async () => {
    setLoadingSave(true); // Use loadingSave for PDF download as well
    setSaveMessage('');
    try {
      // Use the internal generateResumeHTML function to get the content
      const htmlContent = generateResumeHTML(formData, selectedFormat);

      // Construct the full HTML document including Tailwind CSS CDN
      const fullHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Resume</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
            <style>
                body {
                    font-family: 'Inter', sans-serif;
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    -webkit-print-color-adjust: exact; /* For printing backgrounds */
                    color-adjust: exact; /* For printing backgrounds */
                }
                /* Custom styles to ensure Tailwind classes are applied correctly in PDF */
                .page-break {
                    page-break-before: always;
                }
                /* Add any specific print styles if needed */
            </style>
        </head>
        <body>
            ${htmlContent}
        </body>
        </html>
      `;

      const token = localStorage.getItem('token'); // Get JWT token
      if (!token) {
        setSaveMessage('Please log in to download your resume as PDF.');
        setLoadingSave(false);
        onShowAuthModal(); // Prompt user to log in
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/generate-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Include JWT token
        },
        body: JSON.stringify({ html: fullHtml, filename: `${currentResumeName.replace(/\s+/g, '_') || 'resume'}_${selectedFormat}.pdf` }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`PDF generation failed: ${response.status} - ${errorText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentResumeName.replace(/\s+/g, '_') || 'resume'}_${selectedFormat}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setSaveMessage('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setSaveMessage(`Failed to download PDF: ${error.message}`);
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 3000); // Clear message after 3 seconds
    }
  };

// --- NEW FUNCTION TO PUBLISH RESUME ---
const handlePublishResume = async () => {
    if (!isLoggedIn) {
      onShowAuthModal();
      setSaveMessage('Please log in to publish your resume.');
      return;
    }

    setLoadingSave(true);
    setSaveMessage('Publishing resume...');
    try {
      const htmlContent = generateResumeHTML(formData, selectedFormat);
      const token = localStorage.getItem('token');

      const response = await fetch(`http://localhost:4000/api/resumes/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ html: htmlContent })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to publish resume.');
      }

      setSaveMessage('Resume published successfully! Employers can now see it.');

    } catch (error) {
      console.error('Error publishing resume:', error);
      setSaveMessage(`Error: ${error.message}`);
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 4000);
    }
  };

  // Function to copy resume preview to clipboard
  const copyResumeToClipboard = () => {
    if (previewRef.current) {
      const range = document.createRange();
      range.selectNode(previewRef.current);
      window.getSelection().removeAllRanges(); // Clear current selection
      window.getSelection().addRange(range); // Select the resume content
      try {
        document.execCommand('copy');
        setSaveMessage('Resume content copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy resume: ', err);
        setSaveMessage('Failed to copy resume. Please copy manually.');
      }
      window.getSelection().removeAllRanges(); // Deselect
      setTimeout(() => setSaveMessage(''), 3000);
    } else {
      setSaveMessage('Please view preview first, then copy.');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Function to import skills from Skill Tracker
  const handleImportSkillsFromTracker = async () => {
    if (!isLoggedIn) {
      onShowAuthModal();
      setSaveMessage('Please log in to import skills from your tracker.');
      return;
    }
    if (!userId) {
      setSaveMessage('User ID not available. Cannot import skills.');
      return;
    }

    setLoadingSave(true); // Use loadingSave for this operation
    setSaveMessage('');

    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/skills/user-skills`);
      const userSkills = response.skills || [];

      // Filter for skills with level 'Intermediate' or 'Advanced'
      const relevantSkills = userSkills.filter(
        (skill) => skill.level === 'Intermediate' || skill.level === 'Advanced'
      );

      // Extract skill names and join them into a comma-separated string
      const importedSkillsString = relevantSkills.map(skill => skill.skillName).join(', ');

      setFormData(prev => ({ ...prev, skills: importedSkillsString }));
      setSaveMessage('Skills imported successfully from your tracker!');

    } catch (error) {
      console.error('Error importing skills from tracker:', error);
      setSaveMessage(`Failed to import skills: ${error.message}`);
    } finally {
      setLoadingSave(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8 font-inter">
      <div className="max-w-6xl mx-auto bg-white p-6 sm:p-8 lg:p-10 rounded-3xl shadow-2xl border border-gray-200 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-40 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>

        {/* Hero Section */}
        <div className="text-center mb-10 bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 rounded-2xl shadow-lg animate-fade-in-down">
          <DocumentTextIcon className="h-16 w-16 mx-auto mb-4 text-white drop-shadow-md animate-float" />
          <h2 className="text-4xl font-extrabold mb-3 leading-tight">
            Build Your Professional Resume
          </h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Create impactful resumes that stand out to recruiters and land you your dream job.
          </p>
        </div>

        {/* Why Choose Our Resume Builder Section */}
        <div className="mb-12 p-8 bg-green-50 rounded-2xl shadow-md border border-green-100 animate-fade-in">
          <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Why Choose Our Resume Builder?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in">
                <SparklesIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">AI-Powered Suggestions</h4>
              <p className="text-gray-600 text-sm">Get smart recommendations for summaries and experience bullet points.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-100">
                <ChartBarIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">ATS & Job Match Analysis</h4>
              <p className="text-gray-600 text-sm">Optimize your resume for Applicant Tracking Systems and specific job descriptions.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-200 p-4 rounded-full mb-4 shadow-md animate-scale-in delay-200">
                <FolderOpenIcon className="h-10 w-10 text-green-700" />
              </div>
              <h4 className="font-semibold text-lg text-gray-800 mb-2">Multiple Versions & Formats</h4>
              <p className="text-gray-600 text-sm">Save multiple resume versions and choose from various professional formats.</p>
            </div>
          </div>
        </div>

        {/* Current Resume Info and Actions */}
        <div className="bg-indigo-50 p-4 rounded-lg shadow-md mb-6 flex flex-wrap items-center justify-between gap-4 animate-fade-in-up">
          <div className="flex items-center gap-2 text-indigo-800 text-lg font-semibold">
            <DocumentTextIcon className="h-6 w-6" />
            <span>Current Resume: {currentResumeName}</span>
            {currentResumeId && (
              <button
                onClick={() => openSaveModal('save')}
                className="p-1 rounded-full hover:bg-indigo-100 transition duration-200"
                title="Rename current resume"
              >
                <PencilIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={createNewResume}
              className="flex items-center px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition duration-200 shadow-sm"
            >
              <DocumentPlusIcon className="h-5 w-5 mr-2" />
              New
            </button>
            <button
              onClick={() => isLoggedIn ? setShowLoadModal(true) : onShowAuthModal()}
              className={`flex items-center px-4 py-2 rounded-md transition duration-200 shadow-sm
                ${isLoggedIn ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-400 text-gray-700 cursor-not-allowed'}`}
              disabled={!isLoggedIn}
            >
              <FolderOpenIcon className="h-5 w-5 mr-2" />
              Load
            </button>
            <button
              onClick={() => openSaveModal('save')}
              className={`flex items-center px-4 py-2 rounded-md transition duration-200 shadow-sm
                ${isLoggedIn ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-400 text-gray-700 cursor-not-allowed'}`}
              disabled={!isLoggedIn}
            >
              <BookmarkIcon className="h-5 w-5 mr-2" />
              Save
            </button>
            <button
              onClick={() => openSaveModal('saveAsNew')}
              className={`flex items-center px-4 py-2 rounded-md transition duration-200 shadow-sm
                ${isLoggedIn ? 'bg-purple-600 text-white hover:bg-purple-700' : 'bg-gray-400 text-gray-700 cursor-not-allowed'}`}
              disabled={!isLoggedIn}
            >
              <ClipboardDocumentListIcon className="h-5 w-5 mr-2" />
              Save As
            </button>
          </div>
        </div>

        <SaveResumeModal
          showSaveModal={showSaveModal}
          setShowSaveModal={setShowSaveModal}
          saveActionType={saveActionType}
          currentResumeId={currentResumeId}
          currentResumeName={currentResumeName}
          newResumeName={newResumeName}
          setNewResumeName={setNewResumeName}
          saveMessage={saveMessage}
          loadingSave={loadingSave}
          handleSaveResume={handleSaveResume}
        />
        <LoadResumeModal
          showLoadModal={showLoadModal}
          setShowLoadModal={setShowLoadModal}
          loadingLoad={loadingSave}
          resumes={resumes}
          loadResume={loadResume}
          userId={userId}
          setResumeToDelete={setResumeToDelete}
          setShowDeleteConfirm={setShowDeleteConfirm}
        />
        <DeleteConfirmModal
          showDeleteConfirm={showDeleteConfirm}
          setShowDeleteConfirm={setShowDeleteConfirm}
          resumeToDelete={resumeToDelete}
          loadingSave={loadingSave}
          deleteResume={deleteResume}
        />


        {/* Save Message */}
        {saveMessage && (
          <div className={`mb-4 p-3 rounded-md text-center animate-fade-in ${saveMessage.includes('successful') || saveMessage.includes('loaded') || saveMessage.includes('created') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {saveMessage}
          </div>
        )}

        {/* Loading Indicator for general operations */}
        {loadingSave && (
          <div className="text-center text-indigo-600 font-semibold mb-4 animate-pulse">
            Loading...
          </div>
        )}

        {/* Resume Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 mb-10">
          {/* Personal Information */}
          <div className="md:col-span-2 bg-blue-50 p-6 rounded-xl shadow-inner border border-blue-200 animate-fade-in-up">
            <h3 className="text-2xl font-semibold text-blue-700 mb-5 border-b-2 border-blue-300 pb-3 flex items-center gap-2">
              <UserIcon className="h-6 w-6" /> Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="text"
                name="linkedin"
                placeholder="LinkedIn Profile URL"
                value={formData.linkedin}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="text"
                name="github"
                placeholder="GitHub Profile URL"
                value={formData.github}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="text"
                name="portfolio"
                placeholder="Portfolio URL"
                value={formData.portfolio}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="text"
                name="address"
                placeholder="Address (City, State, Country)"
                value={formData.address}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <input
                type="date"
                name="dob"
                placeholder="Date of Birth"
                value={formData.dob}
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
              />
              <div className="md:col-span-2 relative">
                <textarea
                  name="summary"
                  placeholder="Professional Summary (3-4 sentences)"
                  value={formData.summary}
                  onChange={handleChange}
                  rows="4"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200"
                ></textarea>
                <button
                  onClick={generateSummarySuggestion}
                  disabled={loadingAI}
                  className="absolute bottom-3 right-3 px-4 py-2 bg-yellow-400 text-blue-900 text-sm font-semibold rounded-full hover:bg-yellow-500 transition-colors duration-200 flex items-center shadow-md"
                  title="Generate summary with AI"
                >
                  {loadingAI ? (
                    <svg className="animate-spin h-4 w-4 mr-2 text-blue-900" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <SparklesIcon className="h-4 w-4 mr-2" />
                  )}
                  AI Suggestion
                </button>
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="md:col-span-2 bg-green-50 p-6 rounded-xl shadow-inner border border-green-200 animate-fade-in-up delay-100">
            <h3 className="text-2xl font-semibold text-green-700 mb-5 border-b-2 border-green-300 pb-3 flex items-center gap-2">
              <AcademicCapIcon className="h-6 w-6" /> Education
            </h3>
            {formData.education.map((edu, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 border border-green-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="degree"
                  placeholder="Degree/Course"
                  value={edu.degree}
                  onChange={(e) => handleArrayChange(e, index, 'education', 'degree')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="university"
                  placeholder="University/Board"
                  value={edu.university}
                  onChange={(e) => handleArrayChange(e, index, 'education', 'university')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="year"
                  placeholder="Year (e.g., 2023)"
                  value={edu.year}
                  onChange={(e) => handleArrayChange(e, index, 'education', 'year')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                />
                <textarea
                  name="description"
                  placeholder="Description (e.g., GPA, honors, relevant coursework)"
                  value={edu.description}
                  onChange={(e) => handleArrayChange(e, index, 'education', 'description')}
                  rows="2"
                  className="md:col-span-3 p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 shadow-sm transition-all duration-200"
                ></textarea>
                {formData.education.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('education', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Education"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('education')}
              className="px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Education
            </button>
          </div>

          {/* Experience */}
          <div className="md:col-span-2 bg-purple-50 p-6 rounded-xl shadow-inner border border-purple-200 animate-fade-in-up delay-200">
            <h3 className="text-2xl font-semibold text-purple-700 mb-5 border-b-2 border-purple-300 pb-3 flex items-center gap-2">
              <BriefcaseIcon className="h-6 w-6" /> Work Experience
            </h3>
            {formData.experience.map((exp, index) => (
              <div key={index} className="grid grid-cols-1 gap-4 mb-4 p-4 border border-purple-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="title"
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => handleArrayChange(e, index, 'experience', 'title')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="company"
                  placeholder="Company Name"
                  value={exp.company}
                  onChange={(e) => handleArrayChange(e, index, 'experience', 'company')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="duration"
                  placeholder="Duration (e.g., Jan 2022 - Present)"
                  value={exp.duration}
                  onChange={(e) => handleArrayChange(e, index, 'experience', 'duration')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                />
                <div className="md:col-span-3 relative">
                  <textarea
                    name="description"
                    placeholder="Responsibilities/Achievements (bullet points)"
                    value={exp.description}
                    onChange={(e) => handleArrayChange(e, index, 'experience', 'description')}
                    rows="3"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 shadow-sm transition-all duration-200"
                  ></textarea>
                  <button
                    onClick={() => generateExperienceSuggestion(index)}
                    disabled={loadingAI}
                    className="absolute bottom-3 right-3 px-4 py-2 bg-yellow-400 text-blue-900 text-sm font-semibold rounded-full hover:bg-yellow-500 transition-colors duration-200 flex items-center shadow-md"
                    title="Generate bullet points with AI"
                  >
                    {loadingAI ? (
                      <svg className="animate-spin h-4 w-4 mr-2 text-blue-900" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    ) : (
                      <SparklesIcon className="h-4 w-4 mr-2" />
                    )}
                    AI Suggestion
                  </button>
                </div>
                {formData.experience.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('experience', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Experience"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('experience')}
              className="px-5 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Experience
            </button>
          </div>

          {/* Skills */}
          <div className="md:col-span-2 bg-red-50 p-6 rounded-xl shadow-inner border border-red-200 animate-fade-in-up delay-300">
            <h3 className="text-2xl font-semibold text-red-700 mb-5 border-b-2 border-red-300 pb-3 flex items-center gap-2">
              <CodeBracketIcon className="h-6 w-6" /> Skills
            </h3>
            <textarea
              name="skills"
              placeholder="List your skills, comma-separated (e.g., JavaScript, React, Python)"
              value={formData.skills}
              onChange={handleChange}
              rows="3"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-red-500 focus:border-red-500 shadow-sm transition-all duration-200"
            ></textarea>
            {/* New button for importing skills from Skill Tracker */}
            <button
              onClick={handleImportSkillsFromTracker}
              disabled={loadingSave || !isLoggedIn}
              className={`px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 mt-4 shadow-md flex items-center
                ${!isLoggedIn ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Import from Skill Tracker
            </button>
          </div>

          {/* Projects */}
          <div className="md:col-span-2 bg-yellow-50 p-6 rounded-xl shadow-inner border border-yellow-200 animate-fade-in-up delay-400">
            <h3 className="text-2xl font-semibold text-yellow-700 mb-5 border-b-2 border-yellow-300 pb-3 flex items-center gap-2">
              <LightBulbIcon className="h-6 w-6" /> Projects (Optional)
            </h3>
            {formData.projects.map((proj, index) => (
              <div key={index} className="grid grid-cols-1 gap-4 mb-4 p-4 border border-yellow-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="name"
                  placeholder="Project Name"
                  value={proj.name}
                  onChange={(e) => handleArrayChange(e, index, 'projects', 'name')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200"
                />
                <textarea
                  name="description"
                  placeholder="Project Description (briefly explain your role and achievements)"
                  value={proj.description}
                  onChange={(e) => handleArrayChange(e, index, 'projects', 'description')}
                  rows="3"
                  className="p-3 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 shadow-sm transition-all duration-200"
                ></textarea>
                <input
                  type="text"
                  name="link"
                  placeholder="Project Link (Optional)"
                  value={proj.link}
                  onChange={(e) => handleArrayChange(e, index, 'projects', 'link')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200"
                />
                {formData.projects.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('projects', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Project"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('projects')}
              className="px-5 py-2 bg-yellow-600 text-white font-semibold rounded-lg hover:bg-yellow-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Project
            </button>
          </div>

          {/* Awards */}
          <div className="md:col-span-2 bg-orange-50 p-6 rounded-xl shadow-inner border border-orange-200 animate-fade-in-up delay-500">
            <h3 className="text-2xl font-semibold text-orange-700 mb-5 border-b-2 border-orange-300 pb-3 flex items-center gap-2">
              <TrophyIcon className="h-6 w-6" /> Awards (Optional)
            </h3>
            {formData.awards.map((award, index) => (
              <div key={index} className="grid grid-cols-1 gap-4 mb-4 p-4 border border-orange-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="title"
                  placeholder="Award Title"
                  value={award.title}
                  onChange={(e) => handleArrayChange(e, index, 'awards', 'title')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                />
                <textarea
                  name="description"
                  placeholder="Description (e.g., why you received it, significance)"
                  value={award.description}
                  onChange={(e) => handleArrayChange(e, index, 'awards', 'description')}
                  rows="2"
                  className="p-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 shadow-sm transition-all duration-200"
                ></textarea>
                {formData.awards.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('awards', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Award"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('awards')}
              className="px-5 py-2 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Award
            </button>
          </div>

          {/* Certifications */}
          <div className="md:col-span-2 bg-cyan-50 p-6 rounded-xl shadow-inner border border-cyan-200 animate-fade-in-up delay-600">
            <h3 className="text-2xl font-semibold text-cyan-700 mb-5 border-b-2 border-cyan-300 pb-3 flex items-center gap-2">
              <IdentificationIcon className="h-6 w-6" /> Certifications (Optional)
            </h3>
            {formData.certifications.map((cert, index) => (
              <div key={index} className="grid grid-cols-1 gap-4 mb-4 p-4 border border-cyan-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="title"
                  placeholder="Certification Title"
                  value={cert.title}
                  onChange={(e) => handleArrayChange(e, index, 'certifications', 'title')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="issuer"
                  placeholder="Issuing Organization"
                  value={cert.issuer}
                  onChange={(e) => handleArrayChange(e, index, 'certifications', 'issuer')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
                />
                <input
                  type="text"
                  name="year"
                  placeholder="Year of Issuance"
                  value={cert.year}
                  onChange={(e) => handleArrayChange(e, index, 'certifications', 'year')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
                />
                {formData.certifications.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('certifications', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Certification"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('certifications')}
              className="px-5 py-2 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Certification
            </button>
          </div>

          {/* Languages */}
          <div className="md:col-span-2 bg-fuchsia-50 p-6 rounded-xl shadow-inner border border-fuchsia-200 animate-fade-in-up delay-700">
            <h3 className="text-2xl font-semibold text-fuchsia-700 mb-5 border-b-2 border-fuchsia-300 pb-3 flex items-center gap-2">
              <LanguageIcon className="h-6 w-6" /> Languages (Optional)
            </h3>
            <textarea
              name="languages"
              placeholder="List languages you know, comma-separated (e.g., English, Hindi, Spanish)"
              value={formData.languages}
              onChange={handleChange}
              rows="2"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-fuchsia-500 focus:border-fuchsia-500 shadow-sm transition-all duration-200"
            ></textarea>
          </div>

          {/* Interests */}
          <div className="md:col-span-2 bg-lime-50 p-6 rounded-xl shadow-inner border border-lime-200 animate-fade-in-up delay-800">
            <h3 className="text-2xl font-semibold text-lime-700 mb-5 border-b-2 border-lime-300 pb-3 flex items-center gap-2">
              <StarIcon className="h-6 w-6" /> Interests (Optional)
            </h3>
            <textarea
              name="interests"
              placeholder="List your interests, comma-separated (e.g., Photography, Hiking, Reading)"
              value={formData.interests}
              onChange={handleChange}
              rows="2"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-lime-500 focus:border-lime-500 shadow-sm transition-all duration-200"
            ></textarea>
          </div>

          {/* Custom Sections */}
          <div className="md:col-span-2 bg-teal-50 p-6 rounded-xl shadow-inner border border-teal-200 animate-fade-in-up delay-900">
            <h3 className="text-2xl font-semibold text-teal-700 mb-5 border-b-2 border-teal-300 pb-3 flex items-center gap-2">
              <DocumentTextIcon className="h-6 w-6" /> Custom Sections (Optional)
            </h3>
            {formData.customSections.map((section, index) => (
              <div key={index} className="grid grid-cols-1 gap-4 mb-4 p-4 border border-teal-300 rounded-lg relative bg-white shadow-sm">
                <input
                  type="text"
                  name="title"
                  placeholder="Section Title (e.g., Awards, Publications)"
                  value={section.title}
                  onChange={(e) => handleArrayChange(e, index, 'customSections', 'title')}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 transition-all duration-200"
                />
                <textarea
                  name="content"
                  placeholder="Section Content (e.g., list of awards, publication details)"
                  value={section.content}
                  onChange={(e) => handleArrayChange(e, index, 'customSections', 'content')}
                  rows="3"
                  className="p-3 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 shadow-sm transition-all duration-200"
                ></textarea>
                {formData.customSections.length > 1 && (
                  <button
                    onClick={() => removeArrayItem('customSections', index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm p-1 rounded-full hover:bg-red-100 transition-colors duration-200"
                    title="Remove Custom Section"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => addArrayItem('customSections')}
              className="px-5 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-colors duration-200 mt-4 shadow-md flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 inline-block mr-2" /> Add Custom Section
            </button>
          </div>
        </div>

        {/* Action Buttons (bottom) */}
        <div className="flex flex-wrap justify-center gap-4 mt-8 animate-fade-in-up delay-1000">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg shadow-lg hover:bg-gray-800 transition-all duration-300 flex items-center transform hover:scale-105"
          >
            <EyeIcon className="h-5 w-5 mr-2" /> {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={loadingSave}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center"
          >
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" /> {loadingSave ? 'Downloading...' : 'Download PDF'}
          </button>
          
          <button
            onClick={handlePublishResume}
            disabled={loadingSave || !isLoggedIn || isPublished}
            className={`px-6 py-3 font-semibold rounded-lg shadow-lg transition-all duration-300 flex items-center transform hover:scale-105 ${isPublished ? 'bg-green-600 text-white hover:bg-green-700 cursor-not-allowed' : 'bg-teal-600 text-white hover:bg-teal-700'} ${!isLoggedIn ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <BriefcaseIcon className="h-5 w-5 mr-2" />
            {isPublished ? 'Published' : (loadingSave && !isPublished) ? 'Publishing...' : 'Publish for Employers'}
          </button>
          <button
            onClick={copyResumeToClipboard}
            className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-lg hover:bg-green-700 transition-all duration-300 flex items-center transform hover:scale-105"
            title="Copy to Clipboard"
          >
            <ClipboardDocumentListIcon className="h-5 w-5 mr-2" /> Copy Resume
          </button>
          <button
            onClick={runATSCheck}
            disabled={loadingATS}
            className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-lg hover:bg-purple-700 transition-all duration-300 flex items-center transform hover:scale-105"
          >
            {loadingATS ? (
              <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <ChartBarIcon className="h-5 w-5 mr-2" />
            )}
            Run ATS Check
          </button>
        </div>
        {saveMessage && (
          <p className={`text-center mt-4 text-base font-medium animate-fade-in ${saveMessage.includes('successful') || saveMessage.includes('loaded') || saveMessage.includes('created') ? 'text-green-600' : 'text-red-600'}`}>
            {saveMessage}
          </p>
        )}

        {/* Resume Preview */}
        {showPreview && (
          <div className="mt-12 p-6 sm:p-8 bg-gray-50 border border-gray-200 rounded-xl shadow-inner animate-fade-in-up">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
              <h3 className="text-3xl font-bold text-gray-800">Resume Preview</h3>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg bg-white focus:ring-blue-500 focus:border-blue-500 shadow-sm text-lg"
              >
                <option value="modern">Modern Format</option>
                <option value="professional">Professional Format</option>
                <option value="creative">Creative Format</option>
              </select>
            </div>

            <div ref={previewRef} className="resume-preview-container p-6 bg-gray-50 rounded-lg shadow-inner overflow-auto h-full">
              {/* Render the HTML content directly */}
              <div dangerouslySetInnerHTML={{ __html: generateResumeHTML(formData, selectedFormat) }} />
            </div>
          </div>
        )}

        {/* ATS Results Section */}
        <div className="mt-12 p-6 sm:p-8 bg-indigo-50 border border-indigo-200 rounded-xl shadow-lg animate-fade-in-up">
          <h3 className="text-3xl font-bold text-indigo-800 mb-5 flex items-center">
            <ChartBarIcon className="h-7 w-7 mr-3 text-indigo-600" /> ATS Analysis Results
          </h3>
          {showATSResults && (
            <>
              {loadingATS ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
                  <p className="ml-4 text-xl text-gray-700">Analyzing your resume...</p>
                </div>
              ) : (
                atsScore !== null && (
                  <>
                    <div className="mb-6 bg-white p-5 rounded-lg shadow-md border border-indigo-100">
                      <p className="text-2xl font-semibold text-gray-700 mb-3">
                        ATS Score: <span className="text-indigo-600 text-4xl font-extrabold">{atsScore}/100</span>
                      </p>
                      <p className="text-gray-600 leading-relaxed text-base">{atsFeedback}</p>
                    </div>
                    {atsSuggestions.length > 0 && (
                      <div className="mb-4 bg-white p-5 rounded-lg shadow-md border border-indigo-100">
                        <h4 className="text-xl font-semibold text-gray-800 mb-4">Suggestions for Improvement:</h4>
                        <ul className="list-disc list-inside text-gray-700 space-y-3">
                          {atsSuggestions.map((suggestion, index) => (
                            <li key={index} className="flex items-start">
                              <span className="mr-2 text-indigo-500 mt-1">•</span>
                              <span className="text-base">{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )
              )}
              {!loadingATS && atsScore === null && (
                  <p className="text-center text-gray-600 text-lg py-4">Click 'Run ATS Check' button to analyze your resume.</p>
              )}
            </>
          )}
        </div>

        {/* Job Description Analysis Section */}
        <div className="mt-12 p-6 sm:p-8 bg-blue-50 border border-blue-200 rounded-xl shadow-lg animate-fade-in-up">
          <h3 className="text-3xl font-bold text-blue-800 mb-5 flex items-center">
            <BriefcaseIcon className="h-7 w-7 mr-3 text-blue-600" /> Job Description Analysis
          </h3>
          <div className="mb-4">
            <label htmlFor="jobDescription" className="block text-gray-700 text-lg font-semibold mb-2">
              Paste Job Description Here:
            </label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows="8"
              placeholder="Paste the job description, including required skills, responsibilities, and qualifications."
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200 text-base"
            ></textarea>
          </div>
          <button
            onClick={analyzeJobMatch}
            disabled={loadingJobMatch || !jobDescription.trim()}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all duration-300 flex items-center transform hover:scale-105"
          >
            {loadingJobMatch ? (
              <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <BriefcaseIcon className="h-5 w-5 mr-2" />
            )}
            Analyze Job Match
          </button>

          {showJobMatchResults && (
            <div className="mt-8 p-5 bg-white rounded-lg shadow-md border border-blue-100">
              {loadingJobMatch ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
                  <p className="ml-4 text-xl text-gray-700">Analyzing job description...</p>
                </div>
              ) : (
                jobMatchScore !== null && (
                  <>
                    <p className="text-2xl font-semibold text-gray-700 mb-3">
                      Match Score: <span className="text-blue-600 text-4xl font-extrabold">{jobMatchScore}/100</span>
                    </p>
                    {jobMatchKeywords.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xl font-semibold text-gray-800 mb-2">Matched Keywords:</h4>
                        <p className="text-gray-700">{jobMatchKeywords.join(', ')}</p>
                      </div>
                    )}
                    {jobMatchSuggestions.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-xl font-semibold text-gray-800 mb-2">Suggestions for Improvement:</h4>
                        <ul className="list-disc list-inside text-gray-700 space-y-2">
                          {jobMatchSuggestions.map((suggestion, index) => (
                            <li key={index} className="flex items-start">
                              <span className="mr-2 text-blue-500 mt-1">•</span>
                              <span className="text-base">{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {(jobMatchKeywords.length === 0 && jobMatchSuggestions.length === 0 && jobMatchScore === null) && (
                      <p className="text-center text-gray-600 text-lg py-4">Click 'Analyze Job Match' button to analyze your resume against the job description.</p>
                    )}
                  </>
                )
              )}
              {!loadingJobMatch && jobMatchScore === null && jobDescription.trim() && (
                <p className="text-center text-gray-600 text-lg py-4">Click 'Analyze Job Match' button to analyze your resume against the job description.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResumeGenerator;