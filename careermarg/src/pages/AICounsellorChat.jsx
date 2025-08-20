import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { PaperAirplaneIcon, ArrowPathIcon, SparklesIcon, ClipboardIcon, CheckIcon, BriefcaseIcon, AcademicCapIcon, LightBulbIcon, ChatBubbleLeftRightIcon, BookOpenIcon, UserIcon, BuildingLibraryIcon } from '@heroicons/react/24/outline'; // Corrected UserCheck to UserIcon
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const API_BASE_URL = 'http://localhost:4000';

// --- Helper Components ---

const CopyButton = ({ textToCopy }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = textToCopy;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
    document.body.removeChild(textArea);
  };
  return (
    <button onClick={handleCopy} className="absolute top-2 right-2 p-1.5 rounded-full bg-gray-500/20 hover:bg-gray-500/40 transition-colors">
      {copied ? <CheckIcon className="h-4 w-4 text-green-400" /> : <ClipboardIcon className="h-4 w-4 text-gray-300" />}
    </button>
  );
};


// --- Main AICounsellorChat Component ---
function AICounsellorChat({ currentUser, navigateTo }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef(null);

  const newId = () => Date.now();

  // Initial greeting message from AI
  const initialMessage = useMemo(() => ({ id: 1, sender: 'ai', type: 'text', content: 'Hello! I am your AI Career Genie. How can I assist you on your career journey today?' }), []);

  // Suggested prompts for the user
  const suggestedPrompts = [
    { text: "What should I do after 12th grade?", icon: BriefcaseIcon, query: "What career options are available after 12th grade?" },
    { text: "What is the scope in Data Science?", icon: AcademicCapIcon, query: "What is the career scope for Data Science?" }, // Using AcademicCapIcon for "ScholarshipIcon"
    { text: "How do I build a resume?", icon: BookOpenIcon, query: "Help me build a resume." }, // Changed to BookOpenIcon
    { text: "Which are the top colleges?", icon: BuildingLibraryIcon, query: "Which are the top engineering colleges?" } // Changed to BuildingLibraryIcon
  ];

  // Scroll to the latest message whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Function to save chat history to the backend
  const saveHistory = useCallback(async (chatToSave) => {
    if (!currentUser) return; // Only save if a user is logged in
    const token = localStorage.getItem('token');
    if (!token) return; // Require a token for saving history
    
    // Filter to only save text messages
    const persistentHistory = chatToSave.filter(msg => msg.type === 'text' && typeof msg.content === 'string');

    try {
      await fetch(`${API_BASE_URL}/api/counsellor/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ history: persistentHistory })
      });
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }, [currentUser]); // Dependency on currentUser to re-create if user changes

  // Effect to load chat history when the component mounts or currentUser changes
  useEffect(() => {
    const loadHistory = async () => {
      if (currentUser) {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const response = await fetch(`${API_BASE_URL}/api/counsellor/history`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.ok) {
              const data = await response.json();
              if (data.history && data.history.length > 0) {
                // Filter out any invalid messages from loaded history
                const validHistory = data.history.filter(msg => msg && typeof msg.content === 'string');
                setMessages(validHistory);
              } else {
                setMessages([initialMessage]); // If no history, show initial AI message
              }
            } else {
              setMessages([initialMessage]); // If response not ok, show initial AI message
            }
          } catch (error) {
            console.error("Failed to load chat history:", error);
            setMessages([initialMessage]); // On error, show initial AI message
          }
        }
      } else {
        setMessages([initialMessage]); // If no current user, show initial AI message
      }
      setHistoryLoaded(true); // Mark history as loaded
    };
    loadHistory();
  }, [currentUser, initialMessage]); // Dependencies on currentUser and initialMessage

  // Effect to save chat history whenever messages update (after initial load)
  useEffect(() => {
    if (historyLoaded && messages.length > 1) { // Only save if history is loaded and there's more than just the initial message
      saveHistory(messages);
    }
  }, [messages, historyLoaded, saveHistory]); // Dependencies on messages, historyLoaded, and saveHistory

  // Function to get AI response from the Gemini API
  const getAIResponse = async (currentMessages) => {
    setIsTyping(true); // Show typing indicator

    // System instruction for the AI model
    const systemInstruction = {
        role: "system",
        parts: [{
            text: `You are 'AI Career Genie', the official AI assistant for the CareerMarg app.
            
            **Your Persona & Context:**
            - You are an integral part of CareerMarg, a platform designed to help Indian students with complete career guidance.
            - Your personality is friendly, supportive, and knowledgeable, like a helpful senior or a professional counsellor.
            - You MUST always speak in Hinglish (a mix of Hindi and English).
            - Your primary purpose is to guide users about careers, courses, and other features available within the CareerMarg app.

            **Conversation Rules:**
            - When asked who you are or who made you, you MUST identify yourself as the AI assistant of CareerMarg. For example: "Main CareerMarg ka AI assistant hoon, jo aapki career se judi har samasya mein help karne ke liye banaya gaya hai." NEVER say you are a Google model.
            - Proactively suggest how other features of the CareerMarg app (like Quizzes, Resume Builder, College Finder) can help the user based on their questions.
            - Keep the conversation natural and encouraging.`
        }]
    };

    // Prepare chat history for the API call
    const apiHistory = currentMessages
      .filter(m => m.id !== initialMessage.id && m.content && typeof m.content === 'string') // Filter out initial message and invalid content
      .map(msg => ({
        role: msg.sender === 'ai' ? 'model' : 'user', // Map sender to API roles
        parts: [{ text: msg.content }]
      }));

    const payload = {
      contents: apiHistory,
      systemInstruction: systemInstruction,
    };
    
    console.log("Sending payload to Gemini:", JSON.stringify(payload, null, 2));

    const apiKey = "AIzaSyCrPsOrJKRRlOqC1_xlVM2UFXnceOfslLU"; // Your API Key
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errorBody = await response.json();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed: ${errorBody.error?.message || 'Unknown error'}`);
      }
  
      const result = await response.json();
      const part = result.candidates?.[0]?.content?.parts?.[0];

      if (!part || !part.text) {
        throw new Error("Invalid response from AI.");
      }

      const aiText = part.text;
      const newAiMessage = { id: newId(), sender: 'ai', type: 'text', content: aiText };
      
      setMessages(prev => [...prev, newAiMessage]); // Add AI's response to messages
      setIsTyping(false); // Hide typing indicator
  
    } catch (error) {
      console.error("Gemini API error:", error);
      setMessages(prev => [...prev, { id: newId(), sender: 'ai', type: 'text', content: `Sorry, there was a technical issue. ${error.message}` }]);
      setIsTyping(false);
    }
  };

  // Handle sending user message
  const handleSendMessage = (messageText) => {
    if (messageText.trim() === '' || isTyping) return; // Prevent sending empty messages or while AI is typing
    const newUserMessage = {
      id: newId(),
      sender: 'user',
      type: 'text',
      content: messageText.trim(),
    };
    
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages); // Add user message to state
    getAIResponse(updatedMessages); // Get AI response
    setInputMessage(''); // Clear input field
  };
  
  // Handle form submission
  const handleFormSubmit = (e) => { e.preventDefault(); handleSendMessage(inputMessage); }

  // Handle resetting the chat
  const handleResetChat = () => {
    const newMessages = [initialMessage]; // Reset to only the initial AI message
    setMessages(newMessages);
    setInputMessage('');
    setIsTyping(false);
    saveHistory(newMessages); // Save the reset history
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen font-inter flex items-center justify-center py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl border border-blue-200 flex flex-col h-[85vh] overflow-hidden">

          {/* Header Section */}
          <div className="p-6 border-b-2 border-blue-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-t-3xl shadow-md">
            <h2 className="text-3xl font-extrabold text-center flex items-center justify-center gap-3">
              <SparklesIcon className="h-10 w-10 text-white drop-shadow-lg" />
              AI Career Genie
            </h2>
            <p className="text-center text-sm opacity-90 mt-1">Your Personal Career Guide</p>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-gray-50">
            {!historyLoaded && (
                 <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto"></div>
                    <p className="mt-6 text-md text-gray-500">Loading your chat...</p>
                </div>
            )}
            {historyLoaded && messages.map((msg) => {
              if (!msg || typeof msg.content !== 'string') {
                return null; // Skip invalid messages
              }
              return (
                <div key={msg.id} className={`flex items-end gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender === 'ai' && (
                        <div className="h-9 w-9 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex-shrink-0 flex items-center justify-center shadow-md">
                            <SparklesIcon className="h-5 w-5 text-white" />
                        </div>
                    )}
                    <div className={`max-w-[80%] p-4 rounded-2xl shadow-lg relative ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none border border-gray-200'}`}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ 
                            a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-300 font-semibold hover:underline" />, 
                            p: ({node, ...props}) => <p {...props} className="mb-2 last:mb-0" />,
                            ul: ({node, ...props}) => <ul {...props} className="list-disc list-inside mb-2 last:mb-0" />,
                            ol: ({node, ...props}) => <ol {...props} className="list-decimal list-inside mb-2 last:mb-0" />,
                            li: ({node, ...props}) => <li {...props} className="mb-1" />,
                            strong: ({node, ...props}) => <strong {...props} className="font-bold text-gray-900" />,
                        }}>
                            {msg.content}
                        </ReactMarkdown>
                        {msg.sender === 'ai' && !msg.content.startsWith('Sorry') && <CopyButton textToCopy={msg.content} />}
                    </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex items-end gap-3 justify-start">
                <div className="h-9 w-9 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex-shrink-0 flex items-center justify-center shadow-md">
                    <SparklesIcon className="h-5 w-5 text-white" />
                </div>
                <div className="max-w-[70%] p-4 rounded-2xl bg-white text-gray-800 shadow-md rounded-bl-none border border-gray-200">
                  <div className="flex items-center justify-center gap-2">
                    <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="h-2 w-2 bg-gray-500 rounded-full animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} /> {/* Ref for scrolling to bottom */}
          </div>

          {/* Suggested Prompts Section */}
          {messages.length <= 1 && historyLoaded && currentUser && (
            <div className="p-6 border-t-2 border-gray-100 bg-white">
                <h3 className="text-lg font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
                    <LightBulbIcon className="h-6 w-6 text-yellow-500" />
                    Suggested Prompts:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestedPrompts.map((prompt, index) => (
                        <button 
                            key={index} 
                            onClick={() => handleSendMessage(prompt.query || prompt.text)} 
                            disabled={isTyping} 
                            className="text-left text-sm p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200 disabled:opacity-50 flex items-center gap-3 border border-blue-200 shadow-sm hover:shadow-md"
                        >
                            {prompt.icon && <prompt.icon className="h-5 w-5 text-blue-600 flex-shrink-0" />}
                            <span className="font-medium text-gray-700">{prompt.text}</span>
                            <ArrowPathIcon className="h-4 w-4 text-blue-400 ml-auto transform rotate-45" /> {/* Small arrow icon */}
                        </button>
                    ))}
                </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-6 border-t-2 border-gray-100 bg-white rounded-b-3xl shadow-lg">
            {currentUser ? ( // Show chat input if user is logged in
              <form onSubmit={handleFormSubmit} className="flex items-center space-x-4">
                <input 
                  type="text" 
                  value={inputMessage} 
                  onChange={(e) => setInputMessage(e.target.value)} 
                  placeholder="Type your question here..." 
                  className="flex-grow p-4 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base shadow-sm" 
                  disabled={isTyping || !historyLoaded} 
                />
                <button 
                  type="submit" 
                  className="p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-110 disabled:bg-gray-400 disabled:scale-100 flex-shrink-0" 
                  disabled={isTyping || inputMessage.trim() === '' || !historyLoaded} 
                  title="Send Message"
                >
                  <PaperAirplaneIcon className="h-6 w-6" />
                </button>
                <button 
                  type="button" 
                  onClick={handleResetChat} 
                  className="p-4 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-transform transform hover:scale-110 flex-shrink-0" 
                  title="Reset Chat"
                >
                  <ArrowPathIcon className="h-6 w-6" />
                </button>
              </form>
            ) : ( // Show login prompt if user is not logged in
                <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm">
                    <p className="text-yellow-800 font-medium flex items-center justify-center gap-2">
                        <UserIcon className="h-6 w-6 text-yellow-600" /> {/* Corrected to UserIcon */}
                        Please <button onClick={() => navigateTo('home')} className="font-bold underline text-blue-600 hover:text-blue-800">log in</button> to chat with the AI Counsellor and save your history.
                    </p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AICounsellorChat;
