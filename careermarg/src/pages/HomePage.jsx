import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ArrowRightIcon, AcademicCapIcon, DocumentTextIcon, BellIcon, ChartBarIcon, UsersIcon, LightBulbIcon, TrophyIcon, ChatBubbleLeftRightIcon, CheckCircleIcon, RocketLaunchIcon, StarIcon, BookOpenIcon, CurrencyRupeeIcon, BuildingLibraryIcon, SparklesIcon, PuzzlePieceIcon, UserGroupIcon } from '@heroicons/react/24/outline';

// *** NEW CODE ADDED HERE: API Base URL ***
const API_BASE_URL = 'http://localhost:4000';

// *** NEW CODE ADDED HERE: Marketing Banner Component ***
const MarketingBanner = ({ banner, navigateTo }) => {
    if (!banner) return null;

    // A small helper to decide if the link is internal (needs navigateTo) or external
    const handleNavigation = (link) => {
        if (link.startsWith('http')) {
            window.open(link, '_blank', 'noopener,noreferrer');
        } else {
            // Remove leading slash if it exists, as navigateTo doesn't need it
            navigateTo(link.startsWith('/') ? link.substring(1) : link);
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8">
            <div
                onClick={() => handleNavigation(banner.ctaLink)}
                className="relative bg-gray-800 rounded-2xl shadow-lg overflow-hidden cursor-pointer group"
            >
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-48 object-cover opacity-50 group-hover:opacity-75 transition-opacity duration-300"/>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <h2 className="text-3xl font-bold text-white drop-shadow-md">{banner.title}</h2>
                    {banner.subtitle && <p className="text-lg text-gray-200 mt-2 drop-shadow-md">{banner.subtitle}</p>}
                    <div className="mt-4 px-5 py-2 bg-yellow-400 text-blue-900 font-semibold rounded-full shadow-md group-hover:bg-yellow-500 transition-colors duration-300 flex items-center">
                        Learn More <ArrowRightIcon className="ml-2 h-4 w-4" />
                    </div>
                </div>
            </div>
        </div>
    );
};


// Custom Hook for animating numbers
const useAnimateNumber = (endValue, duration = 2000, startOnEnter = true) => {
  const [count, setCount] = useState(0);
  const element = useRef(null);
  const hasStarted = useRef(false);

  const setRef = useCallback(node => {
    if (node) {
      element.current = node;
    }
  }, []);

  useEffect(() => {
    if (!element.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted.current) {
          let startTimestamp = null;
          const animate = (currentTime) => {
            if (!startTimestamp) startTimestamp = currentTime;
            const progress = (currentTime - startTimestamp) / duration;
            const currentCount = Math.min(progress * endValue, endValue);
            setCount(Math.floor(currentCount));
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCount(endValue);
              hasStarted.current = true;
            }
          };
          if (startOnEnter) {
            requestAnimationFrame(animate);
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(element.current);

    return () => {
      observer.disconnect();
    };
  }, [endValue, duration, startOnEnter]);

  return [count, setRef];
};

function HomePage({ navigateTo }) {
  const [studentsCount, setStudentsRef] = useAnimateNumber(1000);
  const [achievementRate, setAchievementRef] = useAnimateNumber(95);
  const [counselorsCount, setCounselorsRef] = useAnimateNumber(50);
  const [citiesCount, setCitiesRef] = useAnimateNumber(50);
  const [careersGuidedCount, setCareersGuidedRef] = useAnimateNumber(100);
  const [resumesGeneratedCount, setResumesGeneratedRef] = useAnimateNumber(5000);
  const [scholarshipsAwardedCount, setScholarshipsAwardedRef] = useAnimateNumber(200);

  // *** NEW CODE ADDED HERE: State and Effect for fetching banners ***
  const [banners, setBanners] = useState([]);
  useEffect(() => {
    const fetchBanners = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/banners/public?location=Homepage Top`);
            if (response.ok) {
                const data = await response.json();
                setBanners(data);
            }
        } catch (error) {
            console.error("Failed to fetch banners:", error);
        }
    };
    fetchBanners();
  }, []);

  return (
    <div className="bg-white font-inter">
        
      {/* *** NEW CODE ADDED HERE: Render the banner if it exists *** */}
      {banners.length > 0 && <MarketingBanner banner={banners[0]} navigateTo={navigateTo} />}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-700 to-indigo-900 text-white py-24 md:py-36 rounded-b-[4rem] shadow-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-20 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
          <div className="md:w-1/2 text-center md:text-left mb-10 md:mb-0 animate-fade-in-down">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
              Discover Your Perfect <span className="text-yellow-300 drop-shadow-lg">Career Path</span>
            </h1>
            <p className="text-lg md:text-xl mb-8 opacity-90">
              Take a short quiz and find a clear roadmap for your career – all in Hinglish.
            </p>
            <button
              onClick={() => navigateTo('quiz')}
              className="px-8 py-4 bg-yellow-400 text-blue-900 font-bold rounded-full shadow-lg hover:bg-yellow-500 transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto md:mx-0 group"
            >
              Start Career Quiz <ArrowRightIcon className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
          <div className="md:w-1/2 relative w-full h-80 flex items-center justify-center mt-12 md:mt-0 animate-fade-in-right">
            <div ref={setStudentsRef} className="absolute bg-white p-6 rounded-2xl shadow-2xl text-blue-900 w-64 h-40 flex flex-col items-center justify-center transform -rotate-6 translate-x-16 -translate-y-10 hover:rotate-0 hover:scale-105 transition-all duration-500 ease-in-out card-float-1">
              <UsersIcon className="h-12 w-12 text-blue-600 mb-2" />
              <p className="text-4xl font-bold">{studentsCount}+</p>
              <p className="text-lg text-gray-600">Happy Students</p>
            </div>
            <div ref={setAchievementRef} className="absolute bg-white p-6 rounded-2xl shadow-2xl text-blue-900 w-64 h-40 flex flex-col items-center justify-center transform rotate-6 -translate-x-16 translate-y-10 hover:rotate-0 hover:scale-105 transition-all duration-500 ease-in-out card-float-2">
              <ChartBarIcon className="h-12 w-12 text-green-600 mb-2" />
              <p className="text-4xl font-bold">{achievementRate}%</p>
              <p className="text-lg text-gray-600">Achievement Rate</p>
            </div>
            <div ref={setCounselorsRef} className="absolute bg-white p-6 rounded-2xl shadow-2xl text-blue-900 w-64 h-40 flex flex-col items-center justify-center transform rotate-3 translate-x-0 -translate-y-0 hover:rotate-0 hover:scale-105 transition-all duration-500 ease-in-out card-float-3">
              <AcademicCapIcon className="h-12 w-12 text-purple-600 mb-2" />
              <p className="text-4xl font-bold">{counselorsCount}+</p>
              <p className="text-lg text-gray-600">Expert Counselors</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 animate-fade-in">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up">
              <div className="flex justify-center mb-6">
                <div className="bg-blue-100 rounded-full p-4 shadow-md">
                  <AcademicCapIcon className="h-12 w-12 text-blue-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">1. Take Career Quiz</h3>
              <p className="text-gray-600">Complete a short quiz based on your interests and strengths.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-100">
              <div className="flex justify-center mb-6">
                <div className="bg-green-100 rounded-full p-4 shadow-md">
                  <ChartBarIcon className="h-12 w-12 text-green-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">2. Get Detailed Report</h3>
              <p className="text-gray-600">Receive an AI-powered report with your top career matches and roadmap.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-200">
              <div className="flex justify-center mb-6">
                <div className="bg-purple-100 rounded-full p-4 shadow-md">
                  <ChatBubbleLeftRightIcon className="h-12 w-12 text-purple-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">3. Chat with AI Genie</h3>
              <p className="text-gray-600">Get instant answers and personalized advice from our AI Career Genie.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-300">
              <div className="flex justify-center mb-6">
                <div className="bg-yellow-100 rounded-full p-4 shadow-md">
                  <BuildingLibraryIcon className="h-12 w-12 text-yellow-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">4. Find Colleges & Funds</h3>
              <p className="text-gray-600">Discover top colleges and scholarships tailored to your profile.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-400">
              <div className="flex justify-center mb-6">
                <div className="bg-red-100 rounded-full p-4 shadow-md">
                  <DocumentTextIcon className="h-12 w-12 text-red-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">5. Build Resume & SOP</h3>
              <p className="text-gray-600">Create professional resumes and Statements of Purpose with ease.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up delay-500">
              <div className="flex justify-center mb-6">
                <div className="bg-teal-100 rounded-full p-4 shadow-md">
                  <BellIcon className="h-12 w-12 text-teal-600" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">6. Get Alerts & News</h3>
              <p className="text-gray-600">Receive timely updates on exams, deadlines, and career news.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-16 md:py-24 bg-gradient-to-r from-indigo-600 to-purple-700 text-white overflow-hidden rounded-t-[4rem] rounded-b-[4rem] mb-12">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-indigo-50/50 opacity-20 -z-10"
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%239C92AC\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm10 10v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm9-9v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm-3 3v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}
        ></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 animate-fade-in">Why Choose CareerMarg?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col items-center animate-fade-in-up">
              <div className="bg-white text-indigo-600 p-5 rounded-full mb-6 shadow-xl animate-bounce-slow">
                <LightBulbIcon className="h-16 w-16" />
              </div>
              <h3 className="text-2xl font-semibold mb-3">Smart & Personalized</h3>
              <p className="text-lg opacity-90">Our AI understands your unique profile to give tailored guidance.</p>
            </div>
            <div className="flex flex-col items-center animate-fade-in-up delay-100">
              <div className="bg-white text-purple-600 p-5 rounded-full mb-6 shadow-xl animate-bounce-slow delay-100">
                <UserGroupIcon className="h-16 w-16" />
              </div>
              <h3 className="text-2xl font-semibold mb-3">Holistic Approach</h3>
              <p className="text-lg opacity-90">From quizzes to resumes, we cover every aspect of your career journey.</p>
            </div>
            <div className="flex flex-col items-center animate-fade-in-up delay-200">
              <div className="bg-white text-pink-600 p-5 rounded-full mb-6 shadow-xl animate-bounce-slow delay-200">
                <CheckCircleIcon className="h-16 w-16" />
              </div>
              <h3 className="text-2xl font-semibold mb-3">Proven Success</h3>
              <p className="text-lg opacity-90">Join thousands of students who found clarity and success with us.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-blue-700 text-white rounded-t-3xl shadow-inner overflow-hidden mt-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 animate-fade-in">Our Impact & Achievements</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div ref={setStudentsRef} className="p-6 rounded-xl bg-blue-600 shadow-lg animate-fade-in-up">
              <UsersIcon className="h-16 w-16 mx-auto mb-4 text-blue-200" />
              <p className="text-5xl font-extrabold">{studentsCount}+</p>
              <p className="text-lg opacity-90 mt-2">Students Enrolled</p>
            </div>
            <div ref={setCareersGuidedRef} className="p-6 rounded-xl bg-blue-600 shadow-lg animate-fade-in-up delay-100">
              <RocketLaunchIcon className="h-16 w-16 mx-auto mb-4 text-blue-200" />
              <p className="text-5xl font-extrabold">{careersGuidedCount}+</p>
              <p className="text-lg opacity-90 mt-2">Careers Guided</p>
            </div>
            <div ref={setResumesGeneratedRef} className="p-6 rounded-xl bg-blue-600 shadow-lg animate-fade-in-up delay-200">
              <DocumentTextIcon className="h-16 w-16 mx-auto mb-4 text-blue-200" />
              <p className="text-5xl font-extrabold">{resumesGeneratedCount}+</p>
              <p className="text-lg opacity-90 mt-2">Resumes Generated</p>
            </div>
            <div ref={setScholarshipsAwardedRef} className="p-6 rounded-xl bg-blue-600 shadow-lg animate-fade-in-up delay-300">
              <TrophyIcon className="h-16 w-16 mx-auto mb-4 text-blue-200" />
              <p className="text-5xl font-extrabold">₹{scholarshipsAwardedCount}L+</p>
              <p className="text-lg opacity-90 mt-2">Scholarships Awarded</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12 animate-fade-in">Our Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-blue-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up">
              <AcademicCapIcon className="h-16 w-16 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">AI Career Quiz</h3>
              <p className="text-gray-600 text-sm">Find the best career option based on your interests.</p>
              <button onClick={() => navigateTo('quiz')} className="mt-4 text-blue-600 hover:text-blue-800 font-medium flex items-center group">
                Start Quiz <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="bg-green-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up delay-100">
              <ChartBarIcon className="h-16 w-16 text-green-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Career Explorer</h3>
              <p className="text-gray-600 text-sm">Detailed info on 100+ careers, including salary and roadmap.</p>
              <button onClick={() => navigateTo('careers')} className="mt-4 text-green-600 hover:text-green-800 font-medium flex items-center group">
                Explore Careers <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="bg-purple-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up delay-200">
              <DocumentTextIcon className="h-16 w-16 text-purple-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Resume Builder</h3>
              <p className="text-gray-600 text-sm">Instantly create professional resumes and SOPs.</p>
              <button onClick={() => navigateTo('resume')} className="mt-4 text-purple-600 hover:text-purple-800 font-medium flex items-center group">
                Build Resume <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="bg-indigo-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up delay-300">
              <BuildingLibraryIcon className="h-16 w-16 text-indigo-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Smart College Finder</h3>
              <p className="text-gray-600 text-sm">Find top colleges based on your marks and stream.</p>
              <button onClick={() => navigateTo('collegeFinder')} className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center group">
                Find Colleges <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="bg-yellow-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up delay-400">
              <CurrencyRupeeIcon className="h-16 w-16 text-yellow-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Scholarship Finder</h3>
              <p className="text-gray-600 text-sm">Discover and apply for scholarships to fund your education.</p>
              <button onClick={() => navigateTo('scholarships')} className="mt-4 text-yellow-600 hover:text-yellow-800 font-medium flex items-center group">
                Find Scholarships <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="bg-pink-50 p-6 rounded-xl shadow-md flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 animate-fade-in-up delay-500">
              <ChatBubbleLeftRightIcon className="h-16 w-16 text-pink-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">AI Counsellor Chat</h3>
              <p className="text-gray-600 text-sm">Get instant answers and personalized career advice 24/7.</p>
              <button onClick={() => navigateTo('aiCounsellor')} className="mt-4 text-pink-600 hover:text-pink-800 font-medium flex items-center group">
                Chat Now <ArrowRightIcon className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-gradient-to-r from-green-500 to-teal-600 text-white text-center rounded-b-3xl shadow-lg -mt-12 animate-fade-in">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">No counselor, no confusion – build your career with tech!</h2>
          <p className="text-lg md:text-xl mb-8 opacity-90">Start your career journey today!</p>
          <button
            onClick={() => navigateTo('quiz')}
            className="px-8 py-4 bg-white text-green-700 font-bold rounded-full shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 group"
          >
            Start Free Quiz Now <ArrowRightIcon className="ml-2 h-5 w-5 inline-block transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(3deg); }
          50% { transform: translateY(-10px) rotate(-3deg); }
          100% { transform: translateY(0px) rotate(3deg); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down {
          animation: fadeInDown 1s ease-out forwards;
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in-right {
          animation: fadeInRight 1s ease-out forwards;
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
        .animate-fade-in-up.delay-600 { animation-delay: 0.6s; }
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

export default HomePage;