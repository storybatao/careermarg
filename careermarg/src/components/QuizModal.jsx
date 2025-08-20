// src/components/QuizModal.jsx

import React, { useState, useEffect, useRef } from 'react';
import { XMarkIcon, CheckCircleIcon, XCircleIcon, LightBulbIcon } from '@heroicons/react/24/solid'; // Using solid icons for better visibility

// This is a placeholder. In a real Canvas environment, the key would be injected.
// If you are running this locally, replace the placeholder with your actual Gemini API key.
const GEMINI_API_KEY = "AIzaSyBGvH29sSIakeC_ayetHLSy_PgM49kPm3Q"; 

function QuizModal({ skillName, onClose, onSubmitQuiz, quizData: skillData }) {
  const [generatedQuizQuestions, setGeneratedQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [quizError, setQuizError] = useState(null);

  const hasFetchedQuiz = useRef(false);
  const skillLevel = skillData?.level || 'Beginner';

  // Function to fetch quiz questions from Gemini LLM
  const fetchQuizQuestionsFromLLM = async () => {
    if (hasFetchedQuiz.current) return;
    
    console.log("QuizModal: Initiating quiz fetch.");
    setLoadingQuiz(true);
    setQuizError(null);
    hasFetchedQuiz.current = true;

    const numberOfQuestions = 20;
    // -- MODIFICATION: Added a dynamic seed to the prompt to ensure unique questions each time --
    const prompt = `Generate ${numberOfQuestions} multiple-choice questions (MCQs) about "${skillName}" at a "${skillLevel}" difficulty level.
    Each question must have a "questionText", an "options" array (with 4 options), and a "correctAnswer" (the text of the correct option).
    Also, provide a concise "explanation" for why the correct answer is correct.
    To ensure the questions are unique for each quiz attempt, use this random seed in your generation process: ${Date.now()}.
    Return the response as a valid JSON array of question objects.

    Example JSON structure:
    [
      {
        "questionText": "What is the capital of France?",
        "options": ["Berlin", "Madrid", "Paris", "Rome"],
        "correctAnswer": "Paris",
        "explanation": "Paris is the capital and most populous city of France."
      }
    ]`;

    try {
      const payload = {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                "questionText": { "type": "STRING" },
                "options": { "type": "ARRAY", "items": { "type": "STRING" } },
                "correctAnswer": { "type": "STRING" },
                "explanation": { "type": "STRING" }
              },
              required: ["questionText", "options", "correctAnswer", "explanation"]
            }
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
        throw new Error(`API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const result = await response.json();
      if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
        const jsonResponseText = result.candidates[0].content.parts[0].text;
        const parsedQuestions = JSON.parse(jsonResponseText);
        const questionsWithIds = parsedQuestions.map((q, index) => ({
          ...q,
          _id: `llm_q_${index}_${Date.now()}`
        }));
        setGeneratedQuizQuestions(questionsWithIds);
      } else {
        throw new Error('Unexpected API response structure.');
      }
    } catch (error) {
      console.error("QuizModal: Error fetching quiz from LLM:", error);
      setQuizError(`Error generating quiz: ${error.message}`);
    } finally {
      setLoadingQuiz(false);
    }
  };

  useEffect(() => {
    if (skillName && !hasFetchedQuiz.current) {
      fetchQuizQuestionsFromLLM();
    }
  }, [skillName, skillLevel]);

  const currentQuestion = generatedQuizQuestions[currentQuestionIndex];

  const handleAnswerSelect = (questionId, answer) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < generatedQuizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handleSubmit = () => {
    let finalScore = 0;
    generatedQuizQuestions.forEach(q => {
      if (selectedAnswers[q._id] === q.correctAnswer) {
        finalScore++;
      }
    });
    setScore(finalScore);
    setShowResult(true);

    if (onSubmitQuiz) {
      onSubmitQuiz(finalScore, generatedQuizQuestions.length);
    }
  };

  const CircularProgressBar = ({ score, total }) => {
    const percentage = total > 0 ? (score / total) * 100 : 0;
    const radius = 50;
    const stroke = 8;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          <circle
            stroke="#e5e7eb"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke="#3b82f6"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-1000 ease-in-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-800">{score}</span>
          <span className="text-base text-gray-500">/ {total}</span>
        </div>
      </div>
    );
  };

  const renderLoading = () => (
    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8">
      <h2 className="text-2xl font-bold text-gray-800 text-center">Generating Quiz...</h2>
      <p className="text-center text-gray-600 mt-2">Please wait while we prepare questions for you.</p>
      <div className="flex justify-center items-center mt-8">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    </div>
  );

  const renderError = () => (
    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-red-600">Quiz Error</h2>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
          <XMarkIcon className="h-6 w-6 text-gray-600" />
        </button>
      </div>
      <p className="text-center text-red-600">{quizError}</p>
    </div>
  );

  const renderNoQuestions = () => (
     <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">No Quiz Available</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
            <XMarkIcon className="h-6 w-6 text-gray-600" />
          </button>
        </div>
        <p className="text-center text-gray-600">Could not generate quiz questions for this skill.</p>
      </div>
  );

  const renderQuiz = () => (
    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 flex flex-col" style={{minHeight: '450px'}}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">{skillName} Quiz <span className="text-base font-medium text-gray-500">({skillLevel})</span></h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
            <XMarkIcon className="h-6 w-6 text-gray-600" />
          </button>
        </div>
        <div className="flex-grow">
            <div className="mb-4 text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {generatedQuizQuestions.length}
            </div>
            <p className="text-lg font-semibold text-gray-800 mb-6">{currentQuestion.questionText}</p>

            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(currentQuestion._id, option)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 text-base font-medium
                    ${selectedAnswers[currentQuestion._id] === option
                      ? 'bg-blue-500 border-blue-500 text-white shadow-md scale-105'
                      : 'bg-gray-50 border-gray-200 hover:bg-blue-100 hover:border-blue-300'}`
                  }
                >
                  {option}
                </button>
              ))}
            </div>
        </div>

        <div className="mt-8 flex justify-end">
          {currentQuestionIndex < generatedQuizQuestions.length - 1 ? (
            <button
              onClick={handleNextQuestion}
              disabled={!selectedAnswers[currentQuestion._id]}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswers[currentQuestion._id]}
              className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Submit Quiz
            </button>
          )}
        </div>
    </div>
  );

  const renderResults = () => (
    <div className="bg-gray-50 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col" style={{maxHeight: '90vh'}}>
        {/* Header */}
        <div className="p-6 text-center bg-white rounded-t-2xl border-b border-gray-200">
            <h3 className="text-2xl font-bold text-gray-800">Quiz Results</h3>
            <p className="text-sm text-gray-500">Skill: {skillName}</p>
        </div>
        
        {/* Score Section - Reduced padding */}
        <div className="p-6 text-center bg-white">
            <CircularProgressBar score={score} total={generatedQuizQuestions.length} />
            <p className="text-lg font-semibold text-gray-700 mt-3">You answered {score} out of {generatedQuizQuestions.length} questions correctly.</p>
        </div>

        {/* Review Answers Section (Scrollable) - Increased padding and spacing */}
        <div className="flex-grow p-6 overflow-y-auto">
            <h4 className="font-bold text-gray-800 mb-4 text-lg">Review Your Answers</h4>
            <div className="space-y-5">
                {generatedQuizQuestions.map((q, qIndex) => {
                    const userAnswer = selectedAnswers[q._id];
                    const isCorrect = userAnswer === q.correctAnswer;
                    return (
                        <div key={q._id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                            <p className="font-semibold text-gray-800">{qIndex + 1}. {q.questionText}</p>
                            <div className="mt-3 flex items-start space-x-3">
                                {isCorrect ? (
                                    <CheckCircleIcon className="h-6 w-6 text-green-500 flex-shrink-0 mt-1" />
                                ) : (
                                    <XCircleIcon className="h-6 w-6 text-red-500 flex-shrink-0 mt-1" />
                                )}
                                <div>
                                    <p className={`text-sm font-medium ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                        Your Answer: {userAnswer || 'Not Answered'}
                                    </p>
                                    {!isCorrect && (
                                        <p className="text-sm font-medium text-green-600">
                                            Correct Answer: {q.correctAnswer}
                                        </p>
                                    )}
                                </div>
                            </div>
                             {q.explanation && (
                                <div className="mt-2 p-3 bg-blue-50 border-l-4 border-blue-300 rounded-r-lg">
                                    <p className="text-sm text-gray-600"><span className="font-bold">Explanation:</span> {q.explanation}</p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-white rounded-b-2xl border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 flex items-center justify-center"
            >
              Done
            </button>
        </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
        {loadingQuiz ? renderLoading() : 
         quizError ? renderError() : 
         !generatedQuizQuestions || generatedQuizQuestions.length === 0 ? renderNoQuestions() :
         showResult ? renderResults() : renderQuiz()}
    </div>
  );
}

export default QuizModal;
