import React, { useEffect, useState, useCallback } from 'react';
// Updated Heroicons import to v2 style and changed MailIcon to EnvelopeIcon
// Changed DocumentDownloadIcon to ArrowDownTrayIcon for Heroicons v2 compatibility
// Changed ExternalLinkIcon to ArrowTopRightOnSquareIcon for Heroicons v2 compatibility
import { AcademicCapIcon, ArrowDownTrayIcon, ArrowTopRightOnSquareIcon, EnvelopeIcon, LightBulbIcon, ChartBarIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://localhost:4000'; // Define API base URL here

// ResultsPage component
// Now explicitly expects quizResults and currentUser props.
function ResultsPage({ navigateTo, quizResults: propQuizResults, currentUser, refreshCurrentUserProfile }) {
  console.log('ResultsPage: Rendered with propQuizResults:', propQuizResults);
  console.log('ResultsPage: Rendered with currentUser:', currentUser);

  const [recommendedCareers, setRecommendedCareers] = useState([]);
  const [personalityInsights, setPersonalityInsights] = useState([]);
  const [skillsToFocus, setSkillsToFocus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false); // New state for PDF download loading
  const [sendingEmail, setSendingEmail] = useState(false); // New state for email sending loading
  const [successMessage, setSuccessMessage] = useState(null); // New state for success messages


  // quizData will now directly come from propQuizResults.
  // We no longer attempt to load from localStorage here.
  const [quizData, setQuizData] = useState(propQuizResults);

  // Effect to update quizData if propQuizResults changes
  useEffect(() => {
    console.log('ResultsPage useEffect: propQuizResults changed to:', propQuizResults);
    setQuizData(propQuizResults);
  }, [propQuizResults]);


  // Destructure userInfo, quizAnswers, and quizLanguage from the determined quizData
  // Provide sensible defaults if quizData is null (e.g., if no quiz taken)
  const userInfo = quizData?.userInfo || {};
  const quizAnswers = quizData?.quizAnswers;
  const quizLanguage = quizData?.quizLanguage || 'english'; // Default to English if not found

  const userName = userInfo?.name || (currentUser ? currentUser.name : 'User'); // Use currentUser name if available
  const userEmail = userInfo?.email || (currentUser ? currentUser.email : ''); // Use currentUser email if available

  // Function to save/update quiz results to the backend
  const saveQuizResultsToBackend = useCallback(async (resultsToSave) => {
    console.log('ResultsPage: Attempting to save quiz results to backend:', resultsToSave);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('ResultsPage: No token found, cannot save quiz results to backend.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/quiz-results`, {
        method: 'POST', // Use POST as it handles upsert based on unique userId
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(resultsToSave),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('ResultsPage: Quiz results saved/updated successfully in backend. QuizResult ID:', data.quizResultId);
        // After successful save, refresh the currentUser profile in App.jsx
        if (refreshCurrentUserProfile) {
          await refreshCurrentUserProfile();
        }
      } else {
        const errorData = await response.json();
        console.error('ResultsPage: Failed to save/update quiz results in backend:', errorData.message || response.statusText);
      }
    } catch (error) {
      console.error('ResultsPage: Network error saving quiz results to backend:', error);
    }
  }, [refreshCurrentUserProfile]); // Added refreshCurrentUserProfile to dependencies


  // Function to fetch all insights concurrently
  useEffect(() => {
    const fetchAllInsights = async () => {
      setLoading(true);
      setError(null);
      setSuccessMessage(null); // Clear success message on new fetch

      console.log('ResultsPage fetchAllInsights: quizAnswers at start:', quizAnswers);

      // If no quiz answers are available (either from props or after a reset)
      if (!quizAnswers || Object.keys(quizAnswers).length === 0) { // Added check for empty object
        setError("Quiz answers not found for this user. Please complete the quiz first to see your personalized results.");
        setLoading(false);
        setRecommendedCareers([]); // Clear previous recommendations
        setPersonalityInsights([]); // Clear previous insights
        setSkillsToFocus([]); // Clear previous skills
        console.log('ResultsPage: No quiz answers found, setting error.');
        return;
      }

      // Check if AI insights are already present in quizData
      // This handles cases where data is fetched from backend (which should include insights)
      // or if propQuizResults already contained them (e.g., if AI was run on QuizPage, though current design doesn't do that)
      const hasAIGeneratedData = quizData?.recommendedCareers?.length > 0 &&
                                 quizData?.personalityInsights?.length > 0 &&
                                 quizData?.skillsToFocus?.length > 0;

      if (hasAIGeneratedData) {
        console.log('ResultsPage: AI generated data already present in quizData. Skipping AI calls.');
        setRecommendedCareers(quizData.recommendedCareers);
        setPersonalityInsights(quizData.personalityInsights);
        setSkillsToFocus(quizData.skillsToFocus);
        setLoading(false);
        return; // Exit early if data is already there
      }

      console.log('ResultsPage: AI generated data NOT present. Proceeding with AI calls.');

      // Set your actual Gemini API key here
      const apiKey = "AIzaSyBGvH29sSIakeC_ayetHLSy_PgM49kPm3Q"; // <--- YOUR GEMINI API KEY HERE
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const fetchCareers = async () => {
        let prompt = `Based on the following quiz answers, suggest 3-5 career recommendations. For each career, provide a unique 'id' (slug-like), 'name', 'hindiName', a short 'summary' (in English), 'hindiSummary', 'salaryRange' (e.g., '₹X - ₹Y per annum'), and an appropriate 'icon' (emoji). Focus on careers relevant to computer science, arts, or commerce based on the answers. The response should be a JSON array of objects.
        
        User's Preferred Language: ${quizLanguage === 'hindi' ? 'Hindi' : 'English'}
        
        Quiz Answers:\n`;
        for (const questionId in quizAnswers) {
          prompt += `- Question ${questionId}: ${quizAnswers[questionId]}\n`;
        }
        prompt += "\nExample JSON format: [{ \"id\": \"software-developer\", \"name\": \"Software Developer\", \"hindiName\": \"सॉफ्टवेयर डेवलपर\", \"summary\": \"Builds software applications.\", \"hindiSummary\": \"सॉफ्टवेयर एप्लिकेशन बनाता है।\", \"salaryRange\": \"₹8L - ₹15L per annum\", \"icon\": \"💻\" }]";

        const payload = {
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "ARRAY",
                    items: {
                        type: "OBJECT",
                        properties: {
                            "id": { "type": "STRING" },
                            "name": { "type": "STRING" },
                            "hindiName": { "type": "STRING" },
                            "summary": { "type": "STRING" },
                            "hindiSummary": { "type": "STRING" },
                            "salaryRange": { "type": "STRING" },
                            "icon": { "type": "STRING" }
                        },
                        "propertyOrdering": ["id", "name", "hindiName", "summary", "hindiSummary", "salaryRange", "icon"]
                    }
                }
            }
        };

        try {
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
          if (result.candidates && result.candidates.length > 0 &&
              result.candidates[0].content && result.candidates[0].content.parts &&
              result.candidates[0].content.parts.length > 0) {
            const jsonString = result.candidates[0].content.parts[0].text;
            const cleanedJsonString = jsonString.replace(/```json\n|```/g, '').trim();
            console.log('ResultsPage: Raw careers AI response:', cleanedJsonString);
            return JSON.parse(cleanedJsonString);
          } else {
            throw new Error("No valid recommendations received from AI.");
          }
        } catch (err) {
          console.error("Error fetching AI recommendations:", err);
          // Fallback to mock data if AI fails
          return [
            {
              id: 'software-developer',
              name: 'Software Developer',
              hindiName: 'Software Developer', // English fallback
              summary: 'Builds software applications.',
              hindiSummary: 'Builds software applications.', // English fallback
              salaryRange: '₹8L - ₹15L per annum',
              icon: '💻',
            },
            {
              id: 'data-scientist',
              name: 'Data Scientist',
              hindiName: 'Data Scientist', // English fallback
              summary: 'Analyzes data to extract insights.',
              hindiSummary: 'Analyzes data to extract insights.', // English fallback
              salaryRange: '₹10L - ₹20L per annum',
              icon: '🧠',
            },
          ];
        }
      };

      const fetchPersonality = async () => {
        let personalityPrompt = `Based on the following quiz answers, identify 3-4 key personality traits that stand out. For each trait, provide a 'trait' (e.g., 'Analytical'), and a 'description' (a short sentence explaining it). Respond in JSON array format.
        User's Preferred Language: ${quizLanguage === 'hindi' ? 'Hindi' : 'English'}
        Quiz Answers: ${JSON.stringify(quizAnswers)}`;

        const personalityPayload = {
          contents: [{ role: "user", parts: [{ text: personalityPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        "trait": { "type": "STRING" },
                        "description": { "type": "STRING" }
                    },
                    "propertyOrdering": ["trait", "description"]
                }
            }
          }
        };

        try {
          const personalityResponse = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(personalityPayload)
          });
          const personalityResult = await personalityResponse.json();
          if (personalityResult.candidates && personalityResult.candidates.length > 0 &&
              personalityResult.candidates[0].content && personalityResult.candidates[0].content.parts &&
              personalityResult.candidates[0].content.parts.length > 0) {
            const jsonString = personalityResult.candidates[0].content.parts[0].text;
            const cleanedJsonString = jsonString.replace(/```json\n|```/g, '').trim();
            console.log('ResultsPage: Raw personality AI response:', cleanedJsonString);
            return JSON.parse(cleanedJsonString);
          }
          return []; // Return empty array on no valid result
        } catch (err) {
          console.error("Error fetching Personality Insights:", err);
          return []; // Return empty array on error
        }
      };

      const fetchSkills = async (careers) => { // Pass careers to ensure they are available
        if (careers.length === 0) return []; // Don't fetch skills if no careers
        const careerNames = careers.map(c => quizLanguage === 'hindi' ? c.hindiName : c.name).join(', ');
        let skillsPrompt = `Based on the following recommended careers: ${careerNames}, and these quiz answers: ${JSON.stringify(quizAnswers)}, suggest 3-5 high-demand skills that an individual should focus on developing to excel in these fields. For each skill, provide a 'skill' (e.g., 'Data Analysis'), and a 'reason' (a short sentence explaining why it's important). Respond in JSON array format.
        User's Preferred Language: ${quizLanguage === 'hindi' ? 'Hindi' : 'English'}`;

        const skillsPayload = {
          contents: [{ role: "user", parts: [{ text: skillsPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "ARRAY",
                items: {
                    type: "OBJECT",
                    properties: {
                        "skill": { "type": "STRING" },
                        "reason": { "type": "STRING" }
                    },
                    "propertyOrdering": ["skill", "reason"]
                }
            }
          }
        };

        try {
          const skillsResponse = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(skillsPayload)
          });
          const skillsResult = await skillsResponse.json();
          if (skillsResult.candidates && skillsResult.candidates.length > 0 &&
              skillsResult.candidates[0].content && skillsResult.candidates[0].content.parts &&
              skillsResult.candidates[0].content.parts.length > 0) {
            const jsonString = skillsResult.candidates[0].content.parts[0].text;
            const cleanedJsonString = jsonString.replace(/```json\n|```/g, '').trim();
            console.log('ResultsPage: Raw skills AI response:', cleanedJsonString);
            return JSON.parse(cleanedJsonString);
          }
          return []; // Return empty array on no valid result
        } catch (err) {
          console.error("Error fetching Skills to Focus On insights:", err);
          return []; // Return empty array on error
        }
      };

      try {
        // Execute career fetching first, then use its result for skills fetching
        const careers = await fetchCareers();
        setRecommendedCareers(careers);
        console.log('ResultsPage: Recommended Careers set:', careers);

        // Fetch personality and skills concurrently after careers are loaded
        const [personality, skills] = await Promise.all([
          fetchPersonality(),
          fetchSkills(careers) // Pass the fetched careers to fetchSkills
        ]);

        setPersonalityInsights(personality);
        setSkillsToFocus(skills);
        console.log('ResultsPage: Personality Insights set:', personality);
        console.log('ResultsPage: Skills to Focus set:', skills);

        console.log('ResultsPage: Successfully fetched all AI insights.');

        // Now save the complete quiz results (with AI insights) to the backend
        if (currentUser && quizData) {
          const completeQuizData = {
            ...quizData,
            recommendedCareers: careers,
            personalityInsights: personality,
            skillsToFocus: skills,
          };
          await saveQuizResultsToBackend(completeQuizData);
        }

      } catch (err) {
        console.error("ResultsPage: Error in fetching all insights:", err);
        setError(`Failed to load results: ${err.message}. Please try the quiz again.`);
      } finally {
        setLoading(false);
        console.log('ResultsPage: Loading set to false.');
      }
    };

    // Only fetch if quizData (from propQuizResults) is available and has answers
    // and if the AI-generated data is not already present.
    if (quizData && quizData.quizAnswers && Object.keys(quizData.quizAnswers).length > 0) {
      console.log('ResultsPage useEffect: Calling fetchAllInsights because quizData has answers.');
      fetchAllInsights();
    } else {
      // If no answers, set error and stop loading
      console.log('ResultsPage useEffect: No quizData or answers found, setting error state.');
      setError("Quiz answers not found for this user. Please complete the quiz first to see your personalized results.");
      setLoading(false);
      setRecommendedCareers([]);
      setPersonalityInsights([]);
      setSkillsToFocus([]);
    }
  }, [quizData, quizLanguage, currentUser, saveQuizResultsToBackend]);


  // Helper function to generate HTML for the PDF report
  const generateReportHTML = useCallback(() => {
    const headerContent = quizLanguage === 'hindi' ?
      `<h1>आपके करियर के परिणाम</h1><p>आपके क्विज़ के आधार पर, यहाँ आपकी शीर्ष करियर सिफ़ारिशें हैं:</p>` :
      `<h1>Your Career Results</h1><p>Based on your quiz, here are your top career recommendations:</p>`;

    const careerSectionTitle = quizLanguage === 'hindi' ? 'करियर सिफ़ारिशें' : 'Career Recommendations';
    const personalitySectionTitle = quizLanguage === 'hindi' ? 'आपके व्यक्तित्व की अंतर्दृष्टि' : 'Your Personality Insights';
    const skillsSectionTitle = quizLanguage === 'hindi' ? 'ध्यान केंद्रित करने के लिए कौशल' : 'Skills to Focus On';
    const nextStepsSectionTitle = quizLanguage === 'hindi' ? 'आपके अगले कदम' : 'Your Next Steps';

    const renderCareers = recommendedCareers.map(career => `
      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #e0e7ff; border-radius: 8px; background-color: #f0f4ff;">
        <h3 style="font-size: 1.25rem; font-weight: bold; color: #312e81; margin-bottom: 5px;">${quizLanguage === 'hindi' ? career.hindiName : career.name}</h3>
        <p style="color: #4b5563; font-size: 0.9rem; margin-bottom: 10px;">${quizLanguage === 'hindi' ? career.hindiSummary : career.summary}</p>
        <p style="color: #1e40af; font-weight: 500;">${career.salaryRange}</p>
      </div>
    `).join('');

    const renderPersonality = personalityInsights.map(insight => `
      <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #e9d5ff; border-radius: 8px; background-color: #f3e8ff;">
        <p style="font-weight: bold; color: #5b21b6;">${insight.trait}</p>
        <p style="font-size: 0.9rem; color: #4c1d95;">${insight.description}</p>
      </div>
    `).join('');

    const renderSkills = skillsToFocus.map(skill => `
      <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #dcfce7; border-radius: 8px; background-color: #f0fdf4;">
        <p style="font-weight: bold; color: #16a34a;">${skill.skill}</p>
        <p style="font-size: 0.9rem; color: #15803d;">${skill.reason}</p>
      </div>
    `).join('');

    const renderNextSteps = quizLanguage === 'hindi' ? `
      <ul style="list-style-type: disc; margin-left: 20px;">
        <li>"करियर एक्सप्लोर करें" बटन पर क्लिक करके अपनी अनुशंसित करियर के बारे में विस्तृत जानकारी प्राप्त करें।</li>
        <li>अपने चुने हुए करियर पथ में उत्कृष्टता प्राप्त करने के लिए आवश्यक कौशल विकसित करने पर ध्यान दें।</li>
        <li>हमारे अन्य टूल जैसे रेज़्यूमे बिल्डर और एसओपी जनरेटर का उपयोग करें।</li>
        <li>नवीनतम अपडेट और अवसरों के लिए हमारे व्हाट्सएप अलर्ट के लिए साइन अप करें।</li>
      </ul>
    ` : `
      <ul style="list-style-type: disc; margin-left: 20px;">
        <li>Click on "Explore Career" button for detailed information on your recommended careers.</li>
        <li>Focus on developing the necessary skills for your chosen career path.</li>
        <li>Utilize our other tools like Resume Builder and SOP Generator.</li>
        <li>Sign up for our WhatsApp Alerts for the latest updates and opportunities.</li>
      </ul>
    `;


    return `
      <!DOCTYPE html>
      <html lang="${quizLanguage === 'hindi' ? 'hi' : 'en'}">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${quizLanguage === 'hindi' ? 'करियर रिपोर्ट' : 'Career Report'}</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
          <style>
              body {
                  font-family: 'Inter', sans-serif;
                  line-height: 1.6;
                  color: #333;
                  margin: 0;
                  padding: 30px;
                  background-color: #f8fafc;
              }
              .container {
                  max-width: 800px;
                  margin: 0 auto;
                  background-color: #fff;
                  padding: 40px;
                  border-radius: 12px;
                  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
              }
              h1 {
                  font-size: 2.5rem;
                  color: #1e3a8a; /* Darker blue */
                  text-align: center;
                  margin-bottom: 15px;
              }
              h2 {
                  font-size: 2rem;
                  color: #1e3a8a;
                  text-align: center;
                  margin-bottom: 25px;
              }
              h3 {
                  font-size: 1.75rem;
                  color: #3b82f6; /* Blue-500 */
                  border-bottom: 2px solid #bfdbfe; /* Blue-200 */
                  padding-bottom: 8px;
                  margin-top: 30px;
                  margin-bottom: 20px;
              }
              p {
                  margin-bottom: 10px;
              }
              .section {
                  margin-bottom: 30px;
                  padding: 20px;
                  border-radius: 10px;
                  background-color: #f0f9ff; /* Blue-50 */
                  border: 1px solid #dbeafe; /* Blue-100 */
              }
              .career-item, .insight-item, .skill-item {
                  margin-bottom: 15px;
                  padding: 15px;
                  border-radius: 8px;
                  background-color: #ffffff;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
              }
              .career-item h4 {
                  font-size: 1.1rem;
                  font-weight: 600;
                  color: #1e3a8a;
                  margin-bottom: 5px;
              }
              .career-item p {
                  font-size: 0.95rem;
                  color: #4b5563;
              }
              .footer {
                  text-align: center;
                  margin-top: 40px;
                  font-size: 0.85rem;
                  color: #6b7280;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div style="text-align: center; margin-bottom: 30px;">
                  <img src="https://placehold.co/150x50/3b82f6/ffffff?text=CareerMarg" alt="CareerMarg Logo" style="max-width: 150px; margin-bottom: 20px;">
                  <h1>${quizLanguage === 'hindi' ? 'आपकी करियर क्विज़ रिपोर्ट' : 'Your Career Quiz Report'}</h1>
                  <p style="font-size: 1.1rem; color: #4b5563;">${quizLanguage === 'hindi' ? 'दिनांक:' : 'Date:'} ${new Date().toLocaleDateString()}</p>
                  <p style="font-size: 1.1rem; color: #4b5563;">${quizLanguage === 'hindi' ? 'नाम:' : 'Name:'} ${userName}</p>
                  <p style="font-size: 1.1rem; color: #4b5563;">${quizLanguage === 'hindi' ? 'ईमेल:' : 'Email:'} ${userEmail}</p>
              </div>

              <div class="section">
                  <h3>${careerSectionTitle}</h3>
                  ${renderCareers}
              </div>

              ${personalityInsights.length > 0 ? `
              <div class="section" style="background-color: #fbf5ff; border-color: #e9d5ff;">
                  <h3>${personalitySectionTitle}</h3>
                  ${renderPersonality}
              </div>` : ''}

              ${skillsToFocus.length > 0 ? `
              <div class="section" style="background-color: #f0fdf4; border-color: #dcfce7;">
                  <h3>${skillsSectionTitle}</h3>
                  ${renderSkills}
              </div>` : ''}

              <div class="section" style="background-color: #eff6ff; border-color: #dbeafe;">
                  <h3>${nextStepsSectionTitle}</h3>
                  ${renderNextSteps}
              </div>

              <div class="footer">
                  <p>&copy; ${new Date().getFullYear()} CareerMarg. All rights reserved.</p>
                  <p>${quizLanguage === 'hindi' ? 'यह रिपोर्ट करियरमार्गा क्विज़ के आधार पर जेनरेट की गई है।' : 'This report is generated based on the CareerMarg quiz.'}</p>
              </div>
          </div>
      </body>
      </html>
    `;
  }, [recommendedCareers, personalityInsights, skillsToFocus, quizLanguage, userName, userEmail]);

  // Function to handle PDF download
  const handleDownloadReport = async () => {
    setDownloadingPdf(true);
    setError(null);
    setSuccessMessage(null); // Clear previous success message

    if (!currentUser || !currentUser.userId) {
      setError(quizLanguage === 'hindi' ? 'पीडीएफ डाउनलोड करने के लिए कृपया लॉग इन करें।' : 'Please log in to download the PDF.');
      setDownloadingPdf(false);
      return;
    }

    try {
      const htmlContent = generateReportHTML();
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/api/generate-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ html: htmlContent, filename: `${userName.replace(/\s+/g, '_') || 'career_report'}_${new Date().toISOString().slice(0,10)}.pdf` }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate PDF.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${userName.replace(/\s+/g, '_') || 'career_report'}_${new Date().toISOString().slice(0,10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setSuccessMessage(quizLanguage === 'hindi' ? 'पीडीएफ रिपोर्ट सफलतापूर्वक डाउनलोड की गई!' : 'PDF report downloaded successfully!');

    } catch (err) {
      console.error('Error downloading PDF:', err);
      setError(quizLanguage === 'hindi' ? `पीडीएफ डाउनलोड करने में विफल: ${err.message}` : `Failed to download PDF: ${err.message}`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Function to handle sending results to email
  const handleSendEmail = async () => {
    setSendingEmail(true);
    setError(null);
    setSuccessMessage(null); // Clear previous success message

    if (!userEmail) {
      setError(quizLanguage === 'hindi' ? 'ईमेल आईडी उपलब्ध नहीं है। कृपया अपनी प्रोफ़ाइल में एक ईमेल आईडी सुनिश्चित करें।' : 'Email ID not available. Please ensure your profile has an email ID.');
      setSendingEmail(false);
      return;
    }

    if (!currentUser || !currentUser.userId) {
      setError(quizLanguage === 'hindi' ? 'ईमेल भेजने के लिए कृपया लॉग इन करें।' : 'Please log in to send the email.');
      setSendingEmail(false);
      return;
    }

    try {
      const emailContent = {
        userName: userName,
        userEmail: userEmail,
        quizLanguage: quizLanguage,
        recommendedCareers: recommendedCareers,
        personalityInsights: personalityInsights,
        skillsToFocus: skillsToFocus,
        // You can include raw quizAnswers if needed for backend processing
        // quizAnswers: quizAnswers
      };
      const token = localStorage.getItem('token');

      const response = await fetch(`${API_BASE_URL}/api/send-results-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(emailContent),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send email.');
      }

      setSuccessMessage(quizLanguage === 'hindi' ? `आपकी करियर रिपोर्ट ${userEmail} पर सफलतापूर्वक भेज दी गई है!` : `Your career report has been successfully sent to ${userEmail}!`);

    } catch (err) {
      console.error('Error sending email:', err);
      setError(quizLanguage === 'hindi' ? `ईमेल भेजने में विफल: ${err.message}` : `Failed to send email: ${err.message}`);
    } finally {
      setSendingEmail(false);
    }
  };


  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-96">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-xl text-gray-700 mt-4">Analyzing your answers and generating recommendations...</p>
        <p className="text-gray-500 text-sm mt-2">This may take a few moments.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-red-600 mb-4">{error}</p>
        <button
          onClick={() => navigateTo('quiz')}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Take Quiz Again
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-4">
          Hello {userName}, Your Career Results!
        </h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Based on your quiz, here are your top career recommendations:
        </p>

        {/* Career Recommendations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {recommendedCareers.map((career) => (
            <div
              key={career.id}
              className="bg-blue-50 p-6 rounded-xl shadow-md border border-blue-200 flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1"
            >
              <span className="text-5xl mb-4">{career.icon}</span>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {quizLanguage === 'hindi' ? career.hindiName : career.name}
              </h3>
              <p className="text-gray-600 text-sm mb-3">
                {quizLanguage === 'hindi' ? career.hindiSummary : career.summary}
              </p>
              <p className="text-blue-700 font-medium text-base mb-4">{career.salaryRange}</p>
              <button
                onClick={() => navigateTo('careerDetail', career.id)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
              >
                Explore Career <ArrowTopRightOnSquareIcon className="ml-2 h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* New: Your Personality Insights Section */}
        {personalityInsights.length > 0 && (
          <div className="mt-12 p-8 bg-gradient-to-br from-purple-50 to-indigo-100 rounded-2xl shadow-xl border border-purple-200 animate-fade-in">
            <h3 className="text-2xl font-bold text-center text-purple-800 mb-6 flex items-center justify-center">
              <LightBulbIcon className="h-7 w-7 mr-3 text-purple-600" /> Your Personality Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {personalityInsights.map((insight, index) => (
                <div key={index} className="bg-white p-5 rounded-xl shadow-md border border-purple-100">
                  <p className="text-lg font-semibold text-gray-800 mb-1">{insight.trait}</p>
                  <p className="text-gray-600 text-sm">{insight.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New: Skills to Focus On Section */}
        {skillsToFocus.length > 0 && (
          <div className="mt-12 p-8 bg-gradient-to-br from-green-50 to-teal-100 rounded-2xl shadow-xl border border-green-200 animate-fade-in">
            <h3 className="text-2xl font-bold text-center text-green-800 mb-6 flex items-center justify-center">
              <ChartBarIcon className="h-7 w-7 mr-3 text-green-600" /> Skills to Focus On
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {skillsToFocus.map((skill, index) => (
                <div key={index} className="bg-white p-5 rounded-xl shadow-md border border-green-100">
                  <p className="text-lg font-semibold text-gray-800 mb-1">{skill.skill}</p>
                  <p className="text-gray-600 text-sm">{skill.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New: Next Steps / Action Plan Section */}
        <div className="mt-12 p-8 bg-gradient-to-br from-blue-50 to-cyan-100 rounded-2xl shadow-xl border border-blue-200 animate-fade-in">
          <h3 className="text-2xl font-bold text-center text-blue-800 mb-6 flex items-center justify-center">
            <CheckCircleIcon className="h-7 w-7 mr-3 text-blue-600" /> Your Next Steps
          </h3>
          <ul className="list-disc list-inside space-y-3 text-gray-700 text-lg">
            <li>Click on "Explore Career" button for detailed information on your recommended careers.</li>
            <li>Focus on developing the necessary skills for your chosen career path.</li>
            <li>Utilize our other tools like Resume Builder and SOP Generator.</li>
            <li>Sign up for our WhatsApp Alerts for the latest updates and opportunities.</li>
          </ul>
        </div>


        {/* Download/Email Buttons */}
        <div className="text-center mt-12 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <button
            onClick={handleDownloadReport}
            disabled={downloadingPdf}
            className="px-8 py-4 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            <ArrowDownTrayIcon className="h-6 w-6 mr-3" /> {downloadingPdf ? (quizLanguage === 'hindi' ? 'डाउनलोड हो रहा है...' : 'Downloading...') : (quizLanguage === 'hindi' ? 'करियर रिपोर्ट डाउनलोड करें (PDF)' : 'Download Career Report (PDF)')}
          </button>
          <button
            onClick={handleSendEmail}
            disabled={sendingEmail}
            className="px-8 py-4 bg-purple-600 text-white font-bold rounded-full shadow-lg hover:bg-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            <EnvelopeIcon className="h-6 w-6 mr-3" /> {sendingEmail ? (quizLanguage === 'hindi' ? 'भेजा जा रहा है...' : 'Sending...') : (quizLanguage === 'hindi' ? 'परिणाम ईमेल पर भेजें' : 'Send Results to Email')}
          </button>
        </div>
        {error && (
          <p className="text-red-600 text-sm mt-4 text-center">{error}</p>
        )}
        {successMessage && (
          <p className="text-green-600 text-sm mt-4 text-center">{successMessage}</p>
        )}
        <p className="text-gray-500 text-sm mt-4 text-center">
          (Detailed PDF report and email functionality will be available soon)
        </p>
      </div>
    </div>
  );
}

export default ResultsPage;
