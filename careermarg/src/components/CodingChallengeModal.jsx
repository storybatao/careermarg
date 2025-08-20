// src/components/CodingChallengeModal.jsx

import React, { useState, useEffect } from 'react';
import { XMarkIcon, CheckIcon, LightBulbIcon, CodeBracketIcon } from '@heroicons/react/24/outline';
// Code editor ke liye hum ek simple library ka istemal karenge
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css'; // Editor ke liye theme

// challengeData will now be passed as a prop from SkillTracker.jsx
function CodingChallengeModal({ skillName, onClose, onSubmitChallenge, challengeData }) {
  // Use challengeData from props, and its initialCode for the editor's starting value
  const [code, setCode] = useState(challengeData ? challengeData.initialCode : `function solution() {\n  // Write your code here\n}`);
  const [showResult, setShowResult] = useState(false);
  const [testResult, setTestResult] = useState({ passed: false, message: '' });

  // --- DEBUGGING LOG: Log challengeData on initial render ---
  useEffect(() => {
    console.log("CodingChallengeModal: Initial challengeData received:", challengeData);
    if (challengeData && challengeData.testCases && challengeData.testCases.length > 0) {
      console.log("CodingChallengeModal: First test case input:", challengeData.testCases[0].input);
      console.log("CodingChallengeModal: First test case expected output:", challengeData.testCases[0].output);
    }
  }, [challengeData]);
  // --- END DEBUGGING LOG ---

  // Ensure challengeData is available before rendering
  if (!challengeData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
        <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-8 transform transition-all duration-300">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Challenge Loading...</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
              <XMarkIcon className="h-6 w-6 text-gray-600" />
            </button>
          </div>
          <p className="text-center text-gray-600">Loading coding challenge or no challenge available for this skill.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    let currentErrorMessage = ''; // Use a local variable to ensure it's captured
    let allPassed = true;

    // Dynamically create the function from user's code
    const functionName = challengeData.initialCode.match(/function\s+(\w+)\s*\(/)?.[1] || 'solution';
    let userFunction;

    try {
      userFunction = new Function('input', `${code}; return ${functionName}(input);`);
    } catch (e) {
      currentErrorMessage = `Syntax Error in your code: ${e.message}`;
      allPassed = false;
    }

    if (allPassed) { // Only run test cases if no syntax errors
      for (let i = 0; i < challengeData.testCases.length; i++) {
        const test = challengeData.testCases[i];
        let actualOutput;
        try {
          actualOutput = userFunction(test.input);
        } catch (e) {
          currentErrorMessage = `Runtime Error on Test Case ${i + 1}: ${e.message}`;
          allPassed = false;
          break; // Stop further testing if a runtime error occurs
        }

        if (JSON.stringify(actualOutput) !== JSON.stringify(test.output)) {
          allPassed = false;
          currentErrorMessage = `Test Case ${i + 1} Failed: Input '${JSON.stringify(test.input)}', Expected '${JSON.stringify(test.output)}', Got '${JSON.stringify(actualOutput)}'`;
          break; // Stop further testing if a test case fails
        }
      }
    }

    // --- DEBUGGING LOG: Log currentErrorMessage before setting state ---
    console.log("CodingChallengeModal: currentErrorMessage before setting state:", currentErrorMessage);
    // --- END DEBUGGING LOG ---

    if (allPassed) {
      setTestResult({ passed: true, message: 'Sabhi test cases pass ho gaye! Bahut badhiya!' });
      if (onSubmitChallenge) {
        onSubmitChallenge(true); // true matlab success
      }
    } else {
      setTestResult({ passed: false, message: currentErrorMessage || 'Kuch test cases fail ho gaye. Phir se try karein.' });
      if (onSubmitChallenge) {
        onSubmitChallenge(false); // false matlab failure
      }
    }
    setShowResult(true);
    // --- DEBUGGING LOG: Log final test result after setting state ---
    console.log("CodingChallengeModal: Final Test Result after setting state:", { passed: allPassed, message: currentErrorMessage || 'Kuch test cases fail ho gaye. Phir se try karein.' });
    // --- END DEBUGGING LOG ---
  };

  // Removed useEffect with setTimeout for automatic closing.
  // The modal will now only close when the 'Close' button is clicked.


  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-8 transform transition-all duration-300 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <CodeBracketIcon className="h-7 w-7 mr-3 text-blue-600"/>
            {challengeData.title}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200">
            <XMarkIcon className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {!showResult ? (
          <div className="flex-grow">
            <p className="text-md text-gray-700 mb-6 bg-gray-50 p-4 rounded-lg">{challengeData.problemStatement}</p>
            
            <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
              <Editor
                value={code}
                onValueChange={c => setCode(c)}
                highlight={c => highlight(c, languages.js)}
                padding={16}
                style={{
                  fontFamily: '"Fira code", "Fira Mono", monospace',
                  fontSize: 16,
                  backgroundColor: '#2d2d2d', // Dark background for code editor
                  color: '#f8f8f2', // Light text color for better visibility
                  minHeight: '200px',
                }}
              />
            </div>

            <div className="mt-8 flex justify-end">
              <button 
                onClick={handleSubmit}
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300"
              >
                Submit Code
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <h3 className={`text-3xl font-bold mb-4 ${testResult.passed ? 'text-green-600' : 'text-red-600'}`}>
              {testResult.passed ? 'Challenge Passed!' : 'Challenge Failed'}
            </h3>
            <p className="text-lg text-gray-700 mb-8">{testResult.message}</p>
            
            {testResult.passed && (
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-lg mb-8">
                    <div className="flex">
                        <div className="py-1"><LightBulbIcon className="h-6 w-6 text-yellow-500 mr-4"/></div>
                        <div>
                            <p className="font-bold">Excellent Work!</p>
                            <p className="text-sm">Your progress for the '{skillName}' skill has been updated.</p>
                        </div>
                    </div>
                </div>
            )}

            <button 
              onClick={onClose}
              className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300"
            >
              <CheckIcon className="h-5 w-5 inline-block mr-2" />
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CodingChallengeModal;
