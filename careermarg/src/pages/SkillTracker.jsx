// src/components/SkillTracker.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { PlusCircleIcon, CheckCircleIcon, TrashIcon, BookOpenIcon, BeakerIcon, CodeBracketIcon, TrophyIcon, SparklesIcon } from '@heroicons/react/24/outline';

import QuizModal from '../components/QuizModal';
import CodingChallengeModal from '../components/CodingChallengeModal';
import LearningResourceCard from '../components/LearningResourceCard';

const API_BASE_URL = 'http://localhost:4000/api';

const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('token');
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


function SkillTracker() {
  const [skills, setSkills] = useState([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userSkillPoints, setUserSkillPoints] = useState(0);
  const [userBadges, setUserBadges] = useState([]);

  const [selectedSkill, setSelectedSkill] = useState(null);
  const [isQuizModalOpen, setQuizModalOpen] = useState(false);
  const [isChallengeModalOpen, setChallengeModalOpen] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const [challengeData, setChallengeData] = useState(null);
  const [learningResources, setLearningResources] = useState({});


  // --- FIX START: Modified fetchUserSkills to handle background refreshes ---
  const fetchUserSkills = useCallback(async (options = { background: false }) => {
    try {
      // Only set the main loading state on initial page load, not on background refreshes.
      if (!options.background) {
        setLoading(true);
      }
      setError(null);
      const data = await fetchWithAuth(`${API_BASE_URL}/skills/user-skills`);
      setSkills(data.skills);
      setUserSkillPoints(data.skillPoints || 0);
      setUserBadges(data.badges || []);
    } catch (err) {
      console.error('Failed to fetch user skills:', err);
      setError(err.message || 'Failed to load skills. Please try again.');
    } finally {
      // Only turn off the main loading state on initial page load.
      if (!options.background) {
        setLoading(false);
      }
    }
  }, []);
  // --- FIX END ---


  useEffect(() => {
    fetchUserSkills(); // Initial fetch will show the loader
  }, [fetchUserSkills]);


  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (newSkillName.trim() === '') return;

    try {
      await fetchWithAuth(`${API_BASE_URL}/skills/add-skill`, {
        method: 'POST',
        body: JSON.stringify({ skillName: newSkillName.trim() }),
      });
      await fetchUserSkills({ background: true }); // --- FIX: Refresh in background
      setNewSkillName('');
      setShowAddForm(false);
    } catch (err) {
      console.error('Failed to add skill:', err);
      setError(err.message || 'Failed to add skill. It might already exist or there was a server error.');
    }
  };

  const handleDeleteSkill = async (skillId) => {
    console.log("Frontend: Attempting to delete skill with ID:", skillId);
    if (!skillId) {
      console.error("Frontend: skillId is undefined or null. Cannot delete.");
      setError("Cannot delete skill: ID is missing.");
      return;
    }

    try {
      await fetchWithAuth(`${API_BASE_URL}/skills/${skillId}`, {
        method: 'DELETE',
      });
      await fetchUserSkills({ background: true }); // --- FIX: Refresh in background
    } catch (err) {
      console.error('Failed to delete skill:', err);
      setError(err.message || 'Failed to delete skill. Please try again.');
    }
  };
  
  const handleStartQuiz = async (skill) => {
    setSelectedSkill(skill);
    setQuizData(skill); 
    setQuizModalOpen(true);
    console.log("SkillTracker: After handleStartQuiz - isQuizModalOpen:", true, "selectedSkill:", skill, "quizData:", skill);
  };

  const handleStartChallenge = async (skill) => {
    setSelectedSkill(skill);
    try {
      const data = await fetchWithAuth(`${API_BASE_URL}/skills/${skill.skillName}/challenges`);
      setChallengeData(data[0]);
      setChallengeModalOpen(true);
      console.log("SkillTracker: After handleStartChallenge - isChallengeModalOpen:", true, "selectedSkill:", skill, "challengeData:", data[0]);
    } catch (err) {
      console.error('Failed to fetch challenge:', err);
      setError(err.message || 'Failed to load coding challenge. No challenge available for this skill.');
    }
  };

  const handleSubmitQuiz = async (score, totalQuestions) => {
    console.log("SkillTracker: handleSubmitQuiz called. Before API call. isQuizModalOpen:", isQuizModalOpen, "selectedSkill:", selectedSkill, "quizData:", quizData);
    try {
      await fetchWithAuth(`${API_BASE_URL}/skills/submit-activity`, {
        method: 'POST',
        body: JSON.stringify({
          skillName: selectedSkill.skillName,
          activityType: 'quiz',
          score,
          totalQuestions,
        }),
      });
      await fetchUserSkills({ background: true }); // --- FIX: Refresh in background
      console.log("SkillTracker: handleSubmitQuiz completed API call. After fetchUserSkills. isQuizModalOpen:", isQuizModalOpen, "selectedSkill:", selectedSkill, "quizData:", quizData);
    } catch (err) {
      console.error('Failed to submit quiz:', err);
      setError(err.message || 'Failed to submit quiz. Please try again.');
    }
  };

  const handleSubmitChallenge = async (passed) => {
    console.log("SkillTracker: handleSubmitChallenge called. Before API call. isChallengeModalOpen:", isChallengeModalOpen, "selectedSkill:", selectedSkill, "challengeData:", challengeData);
    try {
      await fetchWithAuth(`${API_BASE_URL}/skills/submit-activity`, {
        method: 'POST',
        body: JSON.stringify({
          skillName: selectedSkill.skillName,
          activityType: 'challenge',
          passed,
        }),
      });
      await fetchUserSkills({ background: true }); // --- FIX: Refresh in background
    } catch (err) {
      console.error('Failed to submit challenge:', err);
      setError(err.message || 'Failed to submit challenge. Please try again.');
    }
  };

  const fetchLearningResources = async (skillName) => {
    if (learningResources[skillName]) {
      return;
    }
    try {
      const data = await fetchWithAuth(`${API_BASE_URL}/skills/${skillName}/resources`);
      setLearningResources(prevResources => ({
        ...prevResources,
        [skillName]: data,
      }));
    } catch (err) {
      console.error(`Failed to fetch resources for ${skillName}:`, err);
      setLearningResources(prevResources => ({
        ...prevResources,
        [skillName]: [],
      }));
      setError(err.message || `Failed to load resources for ${skillName}.`);
    }
  };

  const handleModalClose = useCallback(() => {
    console.log("SkillTracker: handleModalClose called. Closing modal.");
    setQuizModalOpen(false);
    setChallengeModalOpen(false);
    setSelectedSkill(null);
    setQuizData(null);
    setChallengeData(null);
  }, []);


  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center text-blue-600">
        Loading your skills...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center text-red-600">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Skill Tracker 2.0</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Apni skills ko track karein, goals set karein, aur quizzes/challenges se improve karein.
        </p>

        {/* Gamification Section */}
        <div className="bg-blue-50 p-6 rounded-xl shadow-inner mb-10 flex flex-col sm:flex-row justify-around items-center text-center">
            <div className="mb-4 sm:mb-0">
                <TrophyIcon className="h-10 w-10 text-yellow-500 mx-auto mb-2"/>
                <p className="text-xl font-bold text-gray-800">{userSkillPoints} Points</p>
                <p className="text-sm text-gray-600">Total Skill Points</p>
            </div>
            <div className="w-px bg-blue-200 h-16 hidden sm:block"></div>
            <div className="mt-4 sm:mt-0">
                <SparklesIcon className="h-10 w-10 text-purple-500 mx-auto mb-2"/>
                <p className="text-xl font-bold text-gray-800">{userBadges.length} Badges</p>
                <p className="text-sm text-gray-600">Earned Achievements</p>
                {userBadges.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 mt-2">
                        {userBadges.map((badge, index) => (
                            <span key={index} className="bg-purple-200 text-purple-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                {badge}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>


        <div className="text-center mb-8">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
          >
            <PlusCircleIcon className="h-5 w-5 mr-2" /> {showAddForm ? 'Cancel' : 'Add New Skill'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddSkill} className="mb-12 p-6 bg-gray-50 rounded-xl shadow-inner flex flex-col sm:flex-row items-center gap-4">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="e.g., Python Programming"
                className="w-full sm:flex-grow p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300 flex items-center justify-center"
              >
                <CheckCircleIcon className="h-5 w-5 mr-2" /> Add Skill
              </button>
          </form>
        )}

        {/* Skills List */}
        <div className="space-y-8">
            {skills.length === 0 ? (
                <p className="text-center text-gray-500 text-lg">No skills tracked yet. Add one to get started!</p>
            ) : (
                skills.map((skill, index) => (
                <div key={skill._id || skill.skillName || index} className="bg-white p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800">{skill.skillName}</h3>
                            <p className="text-gray-600 text-sm">Current: <span className="font-medium text-blue-600">{skill.level}</span> | Goal: <span className="font-medium text-purple-600">{skill.goal}</span></p>
                        </div>
                        <button onClick={() => handleDeleteSkill(skill._id)} className="p-2 rounded-full hover:bg-red-100">
                            <TrashIcon className="h-5 w-5 text-gray-500 hover:text-red-600" />
                        </button>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                        <div className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-500 ease-out" style={{ width: `${skill.progress}%` }}></div>
                    </div>
                    <p className="text-sm text-right text-gray-600 mb-6">{skill.progress}% Complete</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-bold text-gray-700 mb-3 text-center">Improve Now</h4>
                            <div className="space-y-3">
                                {['Python', 'ReactJS', 'Java', 'SQL'].includes(skill.skillName) ? (
                                    <button onClick={() => handleStartChallenge(skill)} className="w-full flex items-center justify-center px-4 py-2 bg-indigo-100 text-indigo-700 font-semibold rounded-lg hover:bg-indigo-200 transition-colors">
                                        <CodeBracketIcon className="h-5 w-5 mr-2"/> Solve Coding Challenge
                                    </button>
                                ) : (
                                    <button onClick={() => handleStartQuiz(skill)} className="w-full flex items-center justify-center px-4 py-2 bg-teal-100 text-teal-700 font-semibold rounded-lg hover:bg-teal-200 transition-colors">
                                        <BeakerIcon className="h-5 w-5 mr-2"/> Take a Quiz
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-bold text-gray-700 mb-3 text-center">Learning Resources</h4>
                            <div>
                                <button
                                    onClick={() => fetchLearningResources(skill.skillName)}
                                    className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200 transition-colors mb-3"
                                >
                                    <BookOpenIcon className="h-5 w-5 mr-2"/> Load Resources
                                </button>
                                {learningResources[skill.skillName] && learningResources[skill.skillName].length > 0 ? (
                                    learningResources[skill.skillName].map(resource => (
                                        <LearningResourceCard key={resource._id} resource={resource} />
                                    ))
                                ) : (
                                    <p className="text-center text-sm text-gray-500">No resources available or loaded.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                ))
            )}
        </div>
      </div>

      {/* Modals */}
      {isQuizModalOpen && selectedSkill && quizData && (
        <QuizModal
            skillName={selectedSkill.skillName}
            quizData={quizData}
            onClose={handleModalClose}
            onSubmitQuiz={handleSubmitQuiz}
        />
      )}
      {isChallengeModalOpen && selectedSkill && challengeData && (
        <CodingChallengeModal
            skillName={selectedSkill.skillName}
            challengeData={challengeData}
            onClose={handleModalClose}
            onSubmitChallenge={handleSubmitChallenge}
        />
      )}

    </div>
  );
}

export default SkillTracker;