import React, { useState, useEffect, useRef } from 'react';
import { ChevronRightIcon, ChevronLeftIcon, CheckCircleIcon, LightBulbIcon, DocumentArrowDownIcon, EnvelopeIcon, AcademicCapIcon, SparklesIcon, BriefcaseIcon, ChartBarIcon, UserIcon, PuzzlePieceIcon, BuildingOffice2Icon, HandRaisedIcon, HeartIcon, StarIcon } from '@heroicons/react/24/outline';
import { jsPDF } from "jspdf";
import 'jspdf-autotable'; // This import is crucial for adding the autoTable method to jsPDF instances.

// API Key has been integrated as requested.
const GEMINI_API_KEY = "AIzaSyBGvH29sSIakeC_ayetHLSy_PgM49kPm3Q";
const API_BASE_URL = 'http://localhost:4000'; // Define API base URL for backend calls

// --- TEST CONFIGURATION ---
const testSections = [
  {
    id: 'personality',
    title: 'Personality Insights',
    icon: UserIcon,
    description: 'Understand your core personality traits.',
    prompt: `Generate 2 psychometric questions to assess a student's core personality traits based on the Big Five model (Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism). For each question, provide 4 distinct options. Each option should have a 'text' for the user to read and a 'value' representing a specific trait (e.g., 'open-to-experience', 'conscientious', 'extraverted', 'agreeable', 'emotionally-stable'). Return as a valid JSON array.`
  },
  {
    id: 'reasoning',
    title: 'Logical Reasoning',
    icon: PuzzlePieceIcon,
    description: 'Assess your problem-solving and critical thinking skills.',
    prompt: `Generate 2 logical reasoning questions suitable for a psychometric test. These should be short, scenario-based problems. For each question, provide 4 distinct options. Each option should have a 'text' and a 'value' indicating the reasoning style (e.g., 'deductive-reasoning', 'inductive-reasoning', 'analytical-thinking', 'lateral-thinking'). Return as a valid JSON array.`
  },
    {
    id: 'situational',
    title: 'Situational Judgement',
    icon: HandRaisedIcon,
    description: 'How you react in common workplace scenarios.',
    prompt: `Generate 2 situational judgement questions for a professional environment. Each question should describe a common workplace scenario and offer 4 possible actions as options. Each option should have a 'text' and a 'value' reflecting a behavioral competency (e.g., 'proactive-problem-solving', 'conflict-resolution', 'team-collaboration', 'ethical-integrity'). Return as a valid JSON array.`
  },
  {
    id: 'emotional_intelligence',
    title: 'Emotional Intelligence',
    icon: HeartIcon,
    description: 'Gauge your self-awareness and interpersonal skills.',
    prompt: `Generate 2 questions to assess emotional intelligence (EQ). Focus on self-awareness, empathy, and social skills. For each question, provide 4 options with 'text' and a 'value' representing an EQ competency (e.g., 'empathetic-response', 'self-regulation', 'social-awareness', 'relationship-management'). Return as a valid JSON array.`
  },
  {
    id: 'work_style',
    title: 'Work Style & Preference',
    icon: BuildingOffice2Icon,
    description: 'Identify your preferred work environment and style.',
    prompt: `Generate 2 psychometric questions to determine a student's preferred work style and environment. Questions should cover collaboration vs. independence, structure vs. flexibility, and leadership preference. For each question, provide 4 distinct options with 'text' and a 'value' representing the preference (e.g., 'collaborative', 'independent', 'structured-environment', 'flexible-environment', 'leadership-role'). Return as a valid JSON array.`
  },
  {
    id: 'motivators',
    title: 'Values & Motivators',
    icon: StarIcon,
    description: 'Discover what truly drives and motivates you.',
    prompt: `Generate 2 questions to identify a person's core values and motivators in a career. Questions should help differentiate between intrinsic (e.g., personal growth, making an impact) and extrinsic (e.g., salary, status) motivators. Provide 4 options for each, with 'text' and a 'value' (e.g., 'impact-driven', 'growth-oriented', 'security-focused', 'recognition-motivated'). Return as a valid JSON array.`
  }
];

// Added refreshCurrentUserProfile prop
function PsychometricTest({ refreshCurrentUserProfile }) {
  const [testStarted, setTestStarted] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [questions, setQuestions] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [testCompleted, setTestCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true); // New state for initial report loading

  // --- AI-POWERED API CALLS ---
  const callGeminiAPI = async (prompt, schema) => {
    const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: schema
        }
    };
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const errorBody = await response.text();
      console.error("API Error Response:", errorBody);
      throw new Error(`API error: ${response.status}`);
    }
    const result = await response.json();
    return JSON.parse(result.candidates[0].content.parts[0].text);
  };

  const fetchTestQuestions = async (sectionId, prompt) => {
    setLoading(true);
    setLoadingMessage(`Loading ${testSections.find(s=>s.id === sectionId).title} questions...`);
    setError(null);
    try {
      const questionSchema = {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            question: { "type": "STRING" },
            options: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: { text: { "type": "STRING" }, value: { "type": "STRING" } },
                required: ["text", "value"]
              }
            }
          },
          required: ["question", "options"]
        }
      };
      const fetchedQuestions = await callGeminiAPI(prompt, questionSchema);
      setQuestions(prev => ({ ...prev, [sectionId]: fetchedQuestions.map((q, i) => ({...q, id: `${sectionId}_q${i}`})) }));
    } catch (err) {
      console.error("Error fetching questions:", err);
      setError(`Failed to load questions for ${testSections.find(s=>s.id === sectionId).title}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const analyzeAnswers = async () => {
    setLoading(true);
    setLoadingMessage('Analyzing your profile...');
    setError(null);
    const allTraits = Object.values(answers).flat();

    const prompt = `A student has completed a psychometric test. Their answers correspond to these traits: ${allTraits.join(', ')}. 
    Provide a detailed, encouraging, and actionable analysis as a JSON object. The analysis should include:
    - "summary": A brief, positive summary of the user's overall profile.
    - "keyTraits": An array of the top 5 most prominent personality traits.
    - "strengths": A detailed paragraph describing the student's primary strengths, giving examples of how they might manifest.
    - "weaknesses": A constructive paragraph on potential areas for development, framed as opportunities for growth.
    - "interests": A paragraph identifying likely career interests based on their combined traits.
    - "careerSuggestions": An array of 6-8 specific career titles that align with the profile.
    - "nextSteps": An array of 3-4 concrete, actionable next steps the user can take within our app to leverage their results. Each step should be an object with a "title" (e.g., "Build Your Skills") and a "description" (e.g., "Based on your interest in problem-solving, start the 'Python for Data Science' skill track in the SkillTracker."). This is the most important section.`;
    
    try {
        const analysisSchema = {
            type: "OBJECT",
            properties: {
                summary: { type: "STRING" },
                keyTraits: { type: "ARRAY", items: { type: "STRING" } },
                strengths: { type: "STRING" },
                weaknesses: { type: "STRING" },
                interests: { type: "STRING" },
                careerSuggestions: { type: "ARRAY", items: { type: "STRING" } },
                nextSteps: { 
                    type: "ARRAY", 
                    items: { 
                        type: "OBJECT",
                        properties: {
                            title: { type: "STRING" },
                            description: { "type": "STRING" }
                        },
                        required: ["title", "description"]
                    }
                }
            },
            required: ["summary", "keyTraits", "strengths", "weaknesses", "interests", "careerSuggestions", "nextSteps"]
        };
      const analysis = await callGeminiAPI(prompt, analysisSchema);
      setResults(analysis);
      await saveReportToDashboard(analysis); // Call the implemented save function
    } catch (err) {
      console.error("Error analyzing results:", err);
      setError("We encountered an issue analyzing your results.");
    } finally {
      setLoading(false);
      setTestCompleted(true);
    }
  };
  
  const saveReportToDashboard = async (reportData) => {
      console.log("Attempting to save report to dashboard:", reportData);
      const token = localStorage.getItem('token'); // Get the authentication token

      if (!token) {
          console.error("No authentication token found. Cannot save report.");
          setError("You must be logged in to save your report.");
          return;
      }

      try {
          const response = await fetch(`${API_BASE_URL}/api/psychometric-results`, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}` // Attach the JWT token
              },
              body: JSON.stringify(reportData)
          });

          if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.message || 'Failed to save report.');
          }

          console.log('Report saved successfully!');
          // IMPORTANT: Refresh the user's profile data on the dashboard
          // so the psychometricResultSummary updates.
          if (refreshCurrentUserProfile && typeof refreshCurrentUserProfile === 'function') {
              await refreshCurrentUserProfile();
              console.log('Dashboard profile refreshed after psychometric report save.');
          }

      } catch (error) {
          console.error('Could not save report to dashboard:', error);
          setError(`Failed to save your report: ${error.message}. You can still download it.`);
      }
  };

  // New useEffect to fetch existing report on component mount
  useEffect(() => {
    const fetchExistingReport = async () => {
      setInitialLoading(true);
      setError(null);
      const token = localStorage.getItem('token');

      if (!token) {
        setInitialLoading(false);
        return; // No token, so no report to fetch
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/psychometric-results/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setResults(data.reportData);
          setTestCompleted(true); // Mark test as completed if a report is found
          setTestStarted(true); // Also set testStarted to true to show the report view
        } else if (response.status === 404) {
          console.log('No existing psychometric report found for this user.');
          // Do nothing, let the introduction screen show
        } else {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch existing report.');
        }
      } catch (err) {
        console.error('Error fetching existing report:', err);
        setError(`Failed to load your existing report: ${err.message}`);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchExistingReport();
  }, [refreshCurrentUserProfile]); // Added refreshCurrentUserProfile to dependency array

  useEffect(() => {
    if (testStarted && !questions[testSections[currentSectionIndex].id]) {
      fetchTestQuestions(testSections[currentSectionIndex].id, testSections[currentSectionIndex].prompt);
    }
  }, [testStarted, currentSectionIndex, questions]); // Added questions to dependency array

  // --- HANDLERS ---
  const handleStartTest = () => setTestStarted(true);
  const handleOptionSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    const currentSection = testSections[currentSectionIndex];
    const sectionQuestions = questions[currentSection.id] || [];

    if (currentQuestionIndex < sectionQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (currentSectionIndex < testSections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
      setCurrentQuestionIndex(0);
    } else {
      analyzeAnswers();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else if (currentSectionIndex > 0) {
      const prevSectionIndex = currentSectionIndex - 1;
      const prevSection = testSections[prevSectionIndex];
      const prevSectionQuestions = questions[prevSection.id] || [];
      setCurrentSectionIndex(prevSectionIndex);
      setCurrentQuestionIndex(prevSectionQuestions.length - 1);
    }
  };
  
  const handleDownloadReport = () => {
    if (!results) return;

    // --- DIAGNOSTIC: Check if autoTable function exists on jsPDF prototype ---
    // This will log 'function' if jspdf-autotable has successfully extended jsPDF,
    // or 'undefined' if it hasn't. This helps pinpoint the issue.
    console.log("jsPDF.prototype.autoTable:", typeof jsPDF.prototype.autoTable);
    // --- END DIAGNOSTIC ---

    const doc = new jsPDF();
    
    // Explicitly add autoTable to the doc instance if it's not on the prototype
    // This is a common workaround for bundling issues where side-effects don't apply globally
    // We check if it's undefined on doc, but available on jsPDF.API (where autotable registers itself)
    if (typeof doc.autoTable === 'undefined' && typeof jsPDF.API.autoTable !== 'undefined') {
        // This line explicitly binds the autoTable function from jsPDF.API to the doc instance.
        // It's a common pattern to ensure the plugin's methods are available.
        doc.autoTable = jsPDF.API.autoTable; 
    }


    const addWrappedText = (text, x, y, maxWidth) => {
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y);
        return doc.getTextDimensions(lines).h;
    };

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Psychometric Test Report", 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    addWrappedText(results.summary, 14, 35, 180);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Key Personality Traits", 14, 60);
    doc.autoTable({ startY: 65, body: results.keyTraits.map(t => [t]), theme: 'grid' });

    let lastY = doc.autoTable.previous.finalY;

    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text("Your Strengths", 14, lastY + 15);
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); lastY += 22 + addWrappedText(results.strengths, 14, lastY + 22, 180);
    
    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text("Areas for Growth", 14, lastY + 15);
    doc.setFont("helvetica", "normal"); doc.setFontSize(12); lastY += 22 + addWrappedText(results.weaknesses, 14, lastY + 22, 180);

    doc.addPage();
    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text("Career Suggestions", 14, 20);
    doc.autoTable({ startY: 25, head: [['Career Paths']], body: results.careerSuggestions.map(c => [c]), theme: 'striped', headStyles: { fillColor: [22, 160, 133] } });
    lastY = doc.autoTable.previous.finalY;

    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text("Actionable Next Steps", 14, lastY + 15);
    doc.autoTable({
        startY: lastY + 20,
        head: [['Recommendation', 'Description']],
        body: results.nextSteps.map(step => [step.title, step.description]),
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { cellPadding: 3 },
        columnStyles: { 1: { cellWidth: 120 } }
    });

    doc.save("My_Psychometric_Report.pdf");
  };

  const handleEmailReport = () => alert("Email functionality would be implemented via a backend service.");

  // --- RENDER FUNCTIONS ---
  const renderIntroduction = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white p-8 md:p-12 rounded-2xl shadow-xl text-center">
        <AcademicCapIcon className="h-20 w-20 text-blue-600 mx-auto mb-6" />
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Discover Your Future Self</h1>
        <p className="text-lg text-gray-600 mb-8">This comprehensive assessment will help you understand your personality, reasoning, and work style to reveal personalized career paths.</p>
        <div className="text-left bg-gray-50 p-6 rounded-lg mb-8 space-y-4 border border-gray-200">
            <h3 className="font-bold text-xl text-gray-800">Test Sections</h3>
            {testSections.map(section => {
                const Icon = section.icon;
                return (
                    <div key={section.id} className="flex items-start gap-4">
                        <Icon className="h-8 w-8 text-blue-500 mt-1 flex-shrink-0" />
                        <div>
                            <h4 className="font-semibold text-gray-700">{section.title}</h4>
                            <p className="text-sm text-gray-500">{section.description}</p>
                        </div>
                    </div>
                )
            })}
        </div>
        <button onClick={handleStartTest} className="w-full px-6 py-4 bg-blue-600 text-white font-bold text-lg rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105">
          Begin Assessment
        </button>
      </div>
    </div>
  );

  const renderTest = () => {
    const currentSection = testSections[currentSectionIndex];
    const sectionQuestions = questions[currentSection.id] || [];
    const currentQuestion = sectionQuestions[currentQuestionIndex];
    const overallProgress = ((currentSectionIndex) / testSections.length) * 100;

    if (loading && !testCompleted) {
      return (
        <div className="flex flex-col justify-center items-center min-h-screen">
          <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-xl text-gray-700 mt-4">{loadingMessage}</p>
        </div>
      );
    }
    if (error) return <div className="text-center text-red-500 p-8">{error}</div>;
    if (!currentQuestion) return null;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-3xl w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
          <h2 className="text-2xl font-bold text-center text-blue-700 mb-2">{currentSection.title}</h2>
          <p className="text-center text-gray-500 mb-6">Question {currentQuestionIndex + 1} of {sectionQuestions.length}</p>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
            <div className="bg-gradient-to-r from-blue-400 to-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${overallProgress + ((currentQuestionIndex + 1) / sectionQuestions.length) * (100 / testSections.length)}%` }}></div>
          </div>

          <div className="mb-10 text-center min-h-[150px] flex items-center justify-center">
            <h3 className="text-2xl font-semibold text-gray-800">{currentQuestion.question}</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option) => (
              <button key={option.value} onClick={() => handleOptionSelect(currentQuestion.id, option.value)}
                className={`text-center p-5 border-2 rounded-xl text-base font-medium transition-all duration-200 ${answers[currentQuestion.id] === option.value ? 'bg-blue-600 border-blue-600 text-white shadow-lg transform scale-105' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-blue-400'}`}>
                {option.text}
              </button>
            ))}
          </div>
          <div className="flex justify-between mt-10">
            <button onClick={handlePrevious} disabled={currentSectionIndex === 0 && currentQuestionIndex === 0} className="px-6 py-3 rounded-lg font-semibold flex items-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gray-200 text-gray-800 hover:bg-gray-300">
              <ChevronLeftIcon className="h-5 w-5 mr-2" /> Previous
            </button>
            <button onClick={handleNext} disabled={!answers[currentQuestion.id]} className="px-6 py-3 rounded-lg font-semibold flex items-center transition-all duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed bg-blue-600 text-white hover:bg-blue-700">
              {currentSectionIndex === testSections.length - 1 && currentQuestionIndex === sectionQuestions.length - 1 ? 'Finish & Analyze' : 'Next'}
              <ChevronRightIcon className="h-5 w-5 ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  const renderReport = () => (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
        <div className="max-w-4xl mx-auto bg-white p-6 md:p-10 rounded-2xl shadow-2xl">
            <h2 className="text-4xl font-bold text-center text-blue-800 mb-4">Your Personalized Report</h2>
            <p className="text-center text-gray-600 mb-8">An in-depth look at your profile to guide your career decisions.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <button onClick={handleDownloadReport} className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all">
                    <DocumentArrowDownIcon className="h-6 w-6" /> Download Report
                </button>
                <button onClick={handleEmailReport} className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-all">
                    <EnvelopeIcon className="h-6 w-6" /> Email Report
                </button>
            </div>
            <div className="space-y-6">
                <div className="p-6 bg-blue-50 rounded-xl border border-blue-200">
                    <h3 className="font-bold text-xl text-blue-800 flex items-center gap-3 mb-3"><SparklesIcon className="h-6 w-6 text-yellow-500" />Key Traits</h3>
                    <div className="flex flex-wrap gap-3">{results.keyTraits.map(trait => <span key={trait} className="bg-blue-200 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">{trait}</span>)}</div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="p-6 bg-green-50 rounded-xl border border-green-200"><h3 className="font-bold text-xl text-green-800 flex items-center gap-3 mb-3"><CheckCircleIcon className="h-6 w-6" />Strengths</h3><p className="text-gray-700">{results.strengths}</p></div>
                    <div className="p-6 bg-red-50 rounded-xl border border-red-200"><h3 className="font-bold text-xl text-red-800 flex items-center gap-3 mb-3"><ChartBarIcon className="h-6 w-6" />Areas for Development</h3><p className="text-gray-700">{results.weaknesses}</p></div>
                </div>
                <div className="p-6 bg-purple-50 rounded-xl border border-purple-200"><h3 className="font-bold text-xl text-purple-800 flex items-center gap-3 mb-3"><LightBulbIcon className="h-6 w-6" />Core Interests</h3><p className="text-gray-700">{results.interests}</p></div>
                <div className="p-6 bg-indigo-50 rounded-xl border border-indigo-200"><h3 className="font-bold text-xl text-indigo-800 flex items-center gap-3 mb-3"><BriefcaseIcon className="h-6 w-6" />Career Suggestions</h3><ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-gray-700">{results.careerSuggestions.map(career => <li key={career} className="flex items-center gap-2"><ChevronRightIcon className="h-4 w-4 text-indigo-400"/>{career}</li>)}</ul></div>
                <div className="p-6 bg-teal-50 rounded-xl border border-teal-200">
                    <h3 className="font-bold text-xl text-teal-800 flex items-center gap-3 mb-3"><StarIcon className="h-6 w-6" />Actionable Next Steps</h3>
                    <div className="space-y-4">
                        {results.nextSteps.map(step => (
                            <div key={step.title}>
                                <h4 className="font-semibold text-gray-800">{step.title}</h4>
                                <p className="text-gray-600 text-sm">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );

  // Main render logic based on initial loading and test state
  if (initialLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-xl text-gray-700 mt-4">Loading your psychometric profile...</p>
      </div>
    );
  }

  if (testCompleted && results) return renderReport();
  if (!testStarted) return renderIntroduction();
  return renderTest();
}

export default PsychometricTest;
