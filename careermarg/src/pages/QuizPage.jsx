import React, { useState } from 'react';
import { ChevronRightIcon, ChevronLeftIcon, CheckCircleIcon, GlobeAltIcon, UserIcon, PhoneIcon, EnvelopeIcon, PuzzlePieceIcon, LightBulbIcon, ChartBarIcon, DocumentTextIcon, SparklesIcon, AcademicCapIcon, ChatBubbleOvalLeftIcon } from '@heroicons/react/24/outline'; // Changed ChatBubbleLeftRightIcon to ChatBubbleOvalLeftIcon

// Mock quiz questions data with both English and Hindi versions
const quizQuestions = [
  {
    id: 1,
    questionEnglish: "Which type of subjects are you most interested in?",
    questionHindi: "आपको किस तरह के विषयों में सबसे ज़्यादा रुचि आती है?",
    options: [
      { textEnglish: "Science and Math (e.g., Physics, Chemistry, Biology, Advanced Math)", textHindi: "विज्ञान और गणित (जैसे Physics, Chemistry, Biology, Advanced Math)", value: "science_math" },
      { textEnglish: "Arts and Humanities (e.g., History, Literature, Psychology, Sociology)", textHindi: "कला और मनोविज्ञान (जैसे Itihaas, Sahitya, Manovigyan, Samajshastra)", value: "arts_humanities" },
      { textEnglish: "Commerce and Business (e.g., Accounts, Economics, Management, Finance)", textHindi: "वाणिज्य और व्यापार (जैसे Accounts, Economics, Management, Finance)", value: "commerce_business" },
      { textEnglish: "Computer and Technology (e.g., Coding, AI, Data, Networking)", textHindi: "कंप्यूटर और टेक्नोलॉजी (जैसे Coding, AI, Data, Networking)", value: "computer_tech" },
    ],
  },
  {
    id: 2,
    questionEnglish: "When faced with a difficult problem, how do you prefer to solve it?",
    questionHindi: "जब कोई मुश्किल समस्या सामने आती है, तो आप उसे कैसे हल करना पसंद करते हैं?",
    options: [
      { textEnglish: "Thinking logically and analyzing step-by-step.", textHindi: "तार्किक रूप से सोचना और step-by-step analysis करना।", value: "logical_analytical" },
      { textEnglish: "Coming up with new and creative ideas, even if they seem unconventional.", textHindi: "नए और creative tareeke sochna, out-of-the-box solutions.", value: "creative_innovative" },
      { textEnglish: "Brainstorming with others and working as a team.", textHindi: "दूसरों के साथ मिलकर brainstorm करना और team work करना।", value: "collaborative" },
      { textEnglish: "Taking quick action and applying practical solutions immediately.", textHindi: "जल्दी से action लेना और practical solutions apply करना।", value: "action_practical" },
    ],
  },
  {
    id: 3,
    questionEnglish: "In which kind of work do you feel most satisfied?",
    questionHindi: "आप किस तरह के काम में सबसे ज़्यादा संतुष्टि महसूस करते हैं?",
    options: [
      { textEnglish: "Creating or designing new things.", textHindi: "नयी चीज़ें बनाना या design करना।", value: "creation_design" },
      { textEnglish: "Helping people or bringing positive change to society.", textHindi: "लोगों की मदद करना या समाज में सुधार लाना।", value: "social_impact_help" },
      { textEnglish: "Working with data or numbers and finding patterns.", textHindi: "Data या numbers के साथ काम करना और patterns ढूँढना।", value: "data_analysis" },
      { textEnglish: "Improving systems or optimizing processes.", textHindi: "Systems को बेहतर बनाना या processes को optimize करना।", value: "optimization_efficiency" },
    ],
  },
  {
    id: 4,
    questionEnglish: "What kind of work environment do you prefer?",
    questionHindi: "आपको किस तरह के काम के माहौल में काम करना पसंद है?",
    options: [
      { textEnglish: "A structured and regulated environment where everything is clear.", textHindi: "एक structured और niyamit माहौल, जहाँ सब कुछ clear हो।", value: "structured_organized" },
      { textEnglish: "A flexible and dynamic environment where changes are common.", textHindi: "एक flexible और dynamic माहौल, जहाँ badlav आते रहते हैं।", value: "flexible_dynamic" },
      { textEnglish: "A team-oriented environment where everyone works together.", textHindi: "एक team-oriented माहौल, जहाँ सब मिलकर काम करते हैं।", value: "team_oriented" },
      { textEnglish: "An independent environment where you can work at your own pace.", textHindi: "एक independent माहौल, जहाँ आप अपने हिसाब से काम कर सकें।", value: "independent_focused" },
    ],
  },
  {
    id: 5,
    questionEnglish: "What is your preferred method for learning a new skill?",
    questionHindi: "नयी skill सीखने के लिए आपका पसंदीदा तरीका क्या है?",
    options: [
      { textEnglish: "Reading books, articles, or taking online courses (theoretical).", textHindi: "Books, articles पढ़ना या online courses लेना (theoretical)。", value: "theoretical_learning" },
      { textEnglish: "Hands-on practice and learning by doing (practical).", textHindi: "Hands-on practice करना और karke sikhna (practical)。", value: "practical_learning" },
      { textEnglish: "Seeking guidance from experts and learning from their experience (mentorship).", textHindi: "Experts से guidance लेना और उनके experience से sikhna (mentorship)。", value: "mentorship_learning" },
      { textEnglish: "Experimenting and learning from your mistakes (experimental).", textHindi: "Experiment करना और अपनी galtiyon से sikhna (experimental)。", value: "experimental_learning" },
    ],
  },
  {
    id: 6,
    questionEnglish: "What is your long-term career goal?",
    hindiName: "आपका long-term career goal क्या है?",
    options: [
      { textEnglish: "Reaching a leadership position in a large organization.", textHindi: "किसी बड़े organization में leadership position तक पहुँचना।", value: "leadership_corporate" },
      { textEnglish: "Starting your own business or becoming an entrepreneur.", textHindi: "अपना खुद का business शुरू करना या entrepreneur बनना।", value: "entrepreneurship" },
      { textEnglish: "Conducting research and contributing to new discoveries.", textHindi: "Research करना और naye discoveries में contribute करना।", value: "research_discovery" },
      { textEnglish: "Becoming an expert in a specific field and delving deep into it.", textHindi: "किसी specific field में expert बनना और उसकी gehrai में जाना।", value: "specialized_expertise" },
    ],
  },
  {
    id: 7,
    questionEnglish: "Which type of technology are you particularly interested in?",
    questionHindi: "आपको किस तरह की technology में विशेष रुचि है?",
    options: [
      { textEnglish: "Artificial Intelligence and Machine Learning (AI/ML).", textHindi: "Artificial Intelligence और Machine Learning (AI/ML).", value: "ai_ml" },
      { textEnglish: "Cybersecurity and Network Security.", textHindi: "Cybersecurity और Network Security.", value: "cybersecurity_network" },
      { textEnglish: "Cloud Computing and Infrastructure Management.", textHindi: "Cloud Computing और Infrastructure Management.", value: "cloud_infra" },
      { textEnglish: "Web Development and Mobile App Development.", textHindi: "Web Development और Mobile App Development.", value: "web_mobile_dev" },
      { textEnglish: "Data Analytics and Big Data.", textHindi: "Data Analytics और Big Data.", value: "data_bigdata" },
      { textEnglish: "None of the above / No particular interest.", textHindi: "None of the above / कोई ख़ास रुचि नहीं।", value: "none_tech" },
    ],
  },
  {
    id: 8,
    questionEnglish: "What kind of problems do you enjoy solving?",
    questionHindi: "आपको किस तरह की समस्याओं को हल करना पसंद है?",
    options: [
      { textEnglish: "Fixing technical glitches and system failures.", textHindi: "Technical glitches और system failures को ठीक करना।", value: "technical_troubleshooting" },
      { textEnglish: "Bridging communication gaps between people.", textHindi: "लोगों के बीच communication gaps को fill करना।", value: "communication_bridging" },
      { textEnglish: "Extracting meaningful insights from complex data.", textHindi: "Complex data से meaningful insights निकालना।", value: "complex_data_analysis" },
      { textEnglish: "Creating innovative solutions for new products or services.", textHindi: "Naye products या services के लिए innovative solutions बनाना।", value: "product_innovation" },
    ],
  },
  {
    id: 9,
    questionEnglish: "What type of information do you prefer to work with?",
    questionHindi: "आपको किस तरह की जानकारी पर काम करना पसंद है?",
    options: [
      { textEnglish: "Structured data (numbers, tables, databases).", textHindi: "Structured data (numbers, tables, databases).", value: "structured_data" },
      { textEnglish: "Unstructured data (text, images, audio, video).", textHindi: "Unstructured data (text, images, audio, video).", value: "unstructured_data" },
      { textEnglish: "Legal documents and regulations.", textHindi: "Legal documents और regulations.", value: "legal_documents" },
      { textEnglish: "Creative briefs and visual concepts.", textHindi: "Creative briefs और visual concepts.", value: "creative_concepts" },
    ],
  },
  {
    id: 10,
    questionEnglish: "What type of education or training do you prefer?",
    questionHindi: "आपको किस तरह की पढ़ाई या training पसंद है?",
    options: [
      { textEnglish: "University degree and academic research.", textHindi: "University degree और academic research.", value: "academic_research" },
      { textEnglish: "Vocational training and skill-based courses.", textHindi: "Vocational training और skill-based courses.", value: "vocational_skills" },
      { textEnglish: "On-the-job training and practical experience.", textHindi: "On-the-job training और practical experience.", value: "on_job_training" },
      { textEnglish: "Certifications and short-term specialized courses.", textHindi: "Certifications और short-term specialized courses.", value: "certifications_specialized" },
    ],
  },
];

// QuizPage component
function QuizPage({ navigateTo, currentUser, refreshCurrentUserProfile }) {
  const [currentStep, setCurrentStep] = useState('info'); // 'info' or 'quiz'
  const [userInfo, setUserInfo] = useState({
    name: '',
    mobile: '',
    email: '',
  });
  const [language, setLanguage] = useState('english'); // Default language changed to English
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // Stores answers as { questionId: value }
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [isSavingResults, setIsSavingResults] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const totalQuestions = quizQuestions.length;
  const currentQuestion = quizQuestions[currentQuestionIndex];

  // Handle user info input changes
  const handleUserInfoChange = (e) => {
    const { name, value } = e.target;
    setUserInfo({ ...userInfo, [name]: value });
  };

  // Handle language selection
  const handleLanguageSelect = (lang) => {
    setLanguage(lang);
  };

  // Handle submitting user info and starting quiz
  const handleStartQuiz = (e) => {
    e.preventDefault();
    if (!userInfo.name || !userInfo.mobile || !userInfo.email) {
      alert(language === 'hindi' ? 'कृपया सभी जानकारी भरें।' : 'Please fill in all required information.');
      return;
    }
    // You would typically send this userInfo to a backend here
    console.log("User Info Submitted:", userInfo, "Selected Language:", language);
    setCurrentStep('quiz'); // Move to the quiz step
  };

  // Handle quiz option selection
  const handleOptionSelect = (value) => {
    setAnswers({ ...answers, [currentQuestion.id]: value });
  };

  // Function to save quiz results to backend
  const saveQuizResults = async (resultsData) => {
    if (!currentUser || !currentUser.userId) {
      console.log("User not logged in, skipping saving quiz results.");
      return;
    }
    setIsSavingResults(true);
    setSaveError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:4000/api/quiz-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resultsData)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save quiz results to backend.');
      }
      console.log("Quiz results saved successfully to backend!");
      // Refresh user profile to update dashboard with quiz result summary
      if (refreshCurrentUserProfile) {
        await refreshCurrentUserProfile();
      }
    } catch (error) {
      console.error("Error saving quiz results:", error);
      setSaveError(`Failed to save quiz results: ${error.message}`);
    } finally {
      setIsSavingResults(false);
    }
  };

  // Navigate to the next question
  const handleNext = async () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz completed
      setQuizCompleted(true);
      const quizResultsData = { quizAnswers: answers, quizLanguage: language, userInfo: userInfo };
      localStorage.setItem('lastQuizResults', JSON.stringify(quizResultsData));

      // Save results to backend if user is logged in
      if (currentUser && currentUser.userId) {
        await saveQuizResults(quizResultsData);
      }
      
      navigateTo('results', quizResultsData);
    }
  };

  // Navigate to the previous question
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else {
      // If on first question, go back to info step
      setCurrentStep('info');
    }
  };

  // Calculate progress for the progress bar
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  // Get question text based on selected language
  const getQuestionText = (question) => {
    return language === 'hindi' ? question.questionHindi : question.questionEnglish;
  };

  // Get option text based on selected language
  const getOptionText = (option) => {
    return language === 'hindi' ? option.textHindi : option.textEnglish;
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen font-inter py-12">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 md:py-24 rounded-b-[4rem] shadow-lg overflow-hidden mb-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in-down">
          <PuzzlePieceIcon className="h-20 w-20 mx-auto mb-4 text-white drop-shadow-md animate-float" />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-3">
            Discover Your Ideal Career
          </h1>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            Take our insightful quiz to understand your strengths and find the perfect career path.
          </p>
        </div>
      </section>

      {/* Main Quiz Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-gray-200 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Career Quiz</h2>

          {currentStep === 'info' ? (
            // User Information and Language Selection Form
            <form onSubmit={handleStartQuiz} className="space-y-6">
              <h3 className="text-2xl font-semibold text-gray-800 text-center mb-6">
                Fill Your Details and Select Language
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-gray-700 text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      id="name"
                      placeholder="Your Full Name"
                      value={userInfo.name}
                      onChange={handleUserInfoChange}
                      className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mobile" className="block text-gray-700 text-sm font-medium mb-2">
                    Mobile Number (WhatsApp)
                  </label>
                  <div className="relative">
                    <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      name="mobile"
                      id="mobile"
                      placeholder="e.g., 9876543210"
                      value={userInfo.mobile}
                      onChange={handleUserInfoChange}
                      pattern="[0-9]{10}" // Basic 10-digit number pattern
                      className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Please enter a 10-digit Indian mobile number.
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-2">
                    Email ID
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      id="email"
                      placeholder="Your Email ID"
                      value={userInfo.email}
                      onChange={handleUserInfoChange}
                      className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                      required
                    />
                  </div>
                </div>
              </div> {/* End of grid */}

              <div className="mt-8">
                <label className="block text-gray-700 text-sm font-medium mb-2 text-center">
                  Select Quiz Language
                </label>
                <div className="flex justify-center">
                  <div className="relative inline-flex items-center rounded-full bg-gray-100 p-1 shadow-md">
                    <GlobeAltIcon className="h-5 w-5 text-gray-500 mr-2" />
                    <button
                      type="button"
                      onClick={() => handleLanguageSelect('hindi')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200
                        ${language === 'hindi' ? 'bg-blue-600 text-white shadow' : 'text-gray-700 hover:bg-gray-200'}`}
                    >
                      हिन्दी
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLanguageSelect('english')}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200
                        ${language === 'english' ? 'bg-blue-600 text-white shadow' : 'text-gray-700 hover:bg-gray-200'}`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-center mt-8">
                <button
                  type="submit"
                  className="px-8 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center group"
                >
                  Start Quiz <ChevronRightIcon className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </form>
          ) : (
            // Actual Quiz Questions
            <>
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-right text-sm text-gray-600 mt-2">
                  Question {currentQuestionIndex + 1} of {totalQuestions}
                </p>
              </div>

              {/* Quiz Question */}
              <div className="mb-10 text-center animate-fade-in-up">
                <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                  {getQuestionText(currentQuestion)}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleOptionSelect(option.value)}
                      className={`flex items-center justify-center p-5 border-2 rounded-xl text-lg font-medium text-left transition-all duration-300 ease-in-out transform hover:scale-102
                        ${answers[currentQuestion.id] === option.value
                          ? 'bg-blue-100 border-blue-600 text-blue-800 shadow-lg'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-blue-300 shadow-md'
                        }`}
                    >
                      {answers[currentQuestion.id] === option.value && (
                        <CheckCircleIcon className="h-6 w-6 text-blue-600 mr-2" />
                      )}
                      {getOptionText(option)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0 && currentStep === 'quiz'}
                  className={`px-6 py-3 rounded-lg font-semibold flex items-center transition-all duration-300 shadow-md
                    ${currentQuestionIndex === 0 && currentStep === 'quiz'
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                >
                  <ChevronLeftIcon className="h-5 w-5 mr-2" /> Previous
                </button>
                <button
                  onClick={handleNext}
                  disabled={!answers[currentQuestion.id] || isSavingResults}
                  className={`px-6 py-3 rounded-lg font-semibold flex items-center transition-all duration-300 shadow-md transform hover:scale-105
                    ${!answers[currentQuestion.id] || isSavingResults
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                  {isSavingResults ? 'Saving...' : (currentQuestionIndex === totalQuestions - 1 ? 'Finish Quiz' : 'Next Question')}
                  <ChevronRightIcon className="h-5 w-5 ml-2" />
                </button>
              </div>
              {saveError && (
                <div className="mt-4 text-center text-red-600 text-sm">
                  {saveError}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Why Take This Quiz Section */}
      <section className="py-16 md:py-24 bg-gray-50 mt-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 animate-fade-in">Why Take This Quiz?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up">
              <div className="flex justify-center mb-6">
                <div className="bg-purple-100 rounded-full p-4 shadow-md">
                  <LightBulbIcon className="h-12 w-12 text-purple-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Personalized Insights</h3>
              <p className="text-gray-600">Get a deep understanding of your personality and aptitude.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-100">
              <div className="flex justify-center mb-6">
                <div className="bg-teal-100 rounded-full p-4 shadow-md">
                  <ChartBarIcon className="h-12 w-12 text-teal-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">Clear Career Roadmap</h3>
              <p className="text-gray-600">Receive a tailored roadmap with recommended careers and skills.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-200">
              <div className="flex justify-center mb-6">
                <div className="bg-orange-100 rounded-full p-4 shadow-md">
                  <SparklesIcon className="h-12 w-12 text-orange-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">AI-Powered Accuracy</h3>
              <p className="text-gray-600">Our advanced AI ensures highly accurate and relevant career suggestions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* What Happens Next Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-t-[4rem] shadow-inner overflow-hidden mt-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">What Happens After The Quiz?</h2>
          <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto mb-8">
            Once you complete the quiz, you'll unlock a world of personalized career guidance.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white text-green-700 p-6 rounded-xl shadow-lg flex flex-col items-center animate-fade-in-up">
              <DocumentTextIcon className="h-16 w-16 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Detailed Career Report</h3>
              <p className="text-gray-600 text-sm">Get a comprehensive PDF report with your top career matches.</p>
            </div>
            <div className="bg-white text-teal-700 p-6 rounded-xl shadow-lg flex flex-col items-center animate-fade-in-up delay-100">
              <AcademicCapIcon className="h-16 w-16 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Access to Smart Tools</h3>
              <p className="text-gray-600 text-sm">Utilize our Resume Builder, College Finder, and Scholarship Finder.</p>
            </div>
            <div className="bg-white text-orange-700 p-6 rounded-xl shadow-lg flex flex-col items-center animate-fade-in-up delay-200">
              <ChatBubbleOvalLeftIcon className="h-16 w-16 mb-4" /> {/* Changed to ChatBubbleOvalLeftIcon */}
              <h3 className="text-xl font-semibold mb-2">AI Counsellor Support</h3>
              <p className="text-gray-600 text-sm">Continue your journey with personalized advice from our AI Genie.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Basic CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down {
          animation: fadeInDown 1s ease-out forwards;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        .animate-fade-in-up.delay-100 { animation-delay: 0.1s; }
        .animate-fade-in-up.delay-200 { animation-delay: 0.2s; }
        .animate-fade-in-up.delay-300 { animation-delay: 0.3s; }
        .animate-fade-in-up.delay-400 { animation-delay: 0.4s; }
        .animate-fade-in-up.delay-500 { animation-delay: 0.5s; }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-scale-in {
          animation: scaleIn 0.6s ease-out forwards;
        }
        .animate-scale-in.delay-100 { animation-delay: 0.1s; }
        .animate-scale-in.delay-200 { animation-delay: 0.2s; }
      `}</style>
    </div>
  );
}

export default QuizPage;
