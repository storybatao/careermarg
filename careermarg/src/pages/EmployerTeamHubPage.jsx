import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Hash, MessageSquare, Send, UserPlus, Bell, Search } from 'lucide-react';
import io from 'socket.io-client'; // *** NEW CODE ADDED HERE ***

const API_BASE_URL = 'http://localhost:4000';

// *** NEW CODE ADDED HERE: Initialize socket connection ***
const socket = io(API_BASE_URL);

// Main Component
const EmployerTeamHubPage = ({ userRole }) => {
    const [channels, setChannels] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeChannel, setActiveChannel] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const messagesEndRef = useRef(null); // *** NEW CODE ADDED HERE ***

    const scrollToBottom = () => { // *** NEW CODE ADDED HERE ***
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]); // *** NEW CODE ADDED HERE ***


    const fetchChannels = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/hub/channels`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch channels.');
            const data = await response.json();
            setChannels(data);
            if (data.length > 0 && !activeChannel) {
                setActiveChannel(data[0]);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [activeChannel]);

    useEffect(() => {
        fetchChannels();
    }, [fetchChannels]);

    useEffect(() => {
        const fetchMessages = async () => {
            if (activeChannel) {
                setError('');
                const token = localStorage.getItem('employerToken');
                try {
                    const response = await fetch(`${API_BASE_URL}/api/employer/hub/channels/${activeChannel._id}/messages`, {
                         headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (!response.ok) throw new Error(`Failed to fetch messages for ${activeChannel.name}.`);
                    const data = await response.json();
                    setMessages(data);
                } catch (err) {
                    setError(err.message);
                }
            }
        };
        fetchMessages();
    }, [activeChannel]);
    
    // *** NEW CODE ADDED HERE: useEffect for Socket.IO listeners ***
    useEffect(() => {
        // Listener for incoming messages
        const messageListener = (newMessage) => {
            // Only add the message if we are in the correct channel
            if (newMessage.channelId === activeChannel?._id) {
                setMessages((prevMessages) => [...prevMessages, newMessage]);
            }
        };

        socket.on('newMessage', messageListener);

        // Cleanup on component unmount
        return () => {
            socket.off('newMessage', messageListener);
        };
    }, [activeChannel]); // Re-bind listener if activeChannel changes

    // *** NEW CODE ADDED HERE: useEffect to join/leave channel rooms ***
    useEffect(() => {
        if (activeChannel) {
            socket.emit('joinChannel', activeChannel._id);
        }
        // When the component unmounts or the channel changes, leave the old room
        return () => {
            if (activeChannel) {
                // Note: Socket.IO server doesn't have a built-in 'leave' acknowledgment,
                // this is mostly for cleanup if you were to implement that logic.
                // The main cleanup is handled by disconnection.
            }
        };
    }, [activeChannel]);

    
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChannel) return;

        const token = localStorage.getItem('employerToken');
        
        // No more optimistic UI update, we wait for the server broadcast
        const originalMessage = newMessage;
        setNewMessage('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/hub/channels/${activeChannel._id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ content: originalMessage })
            });
            
            if (!response.ok) {
                throw new Error('Failed to send message.');
            }
            
            // The message will be added via the socket listener, so no state update is needed here.

        } catch (err) {
            setError(err.message);
            setNewMessage(originalMessage); // Restore message input on error
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading Team Hub...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-500">{error}</div>;
    }

    return (
        <div className="flex h-[calc(100vh-150px)] bg-white rounded-xl shadow-sm border">
            {/* Sidebar with Channel List */}
            <aside className="w-1/4 min-w-[250px] bg-gray-50 border-r flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold text-gray-800">Channels</h2>
                </div>
                <nav className="flex-grow overflow-y-auto p-2">
                    {channels.map(channel => (
                        <button
                            key={channel._id}
                            onClick={() => setActiveChannel(channel)}
                            className={`w-full text-left flex items-center p-2 rounded-md transition-colors ${
                                activeChannel?._id === channel._id ? 'bg-blue-100 text-blue-700 font-semibold' : 'hover:bg-gray-200'
                            }`}
                        >
                            <Hash size={16} className="mr-2" />
                            {channel.name}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col">
                {!activeChannel ? (
                    <div className="flex items-center justify-center h-full text-gray-500">Select a channel to start</div>
                ) : (
                    <>
                        {/* Channel Header */}
                        <header className="p-4 border-b flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center"><Hash size={20} className="mr-2" /> {activeChannel.name}</h3>
                            {/* Add member management buttons here later */}
                        </header>

                        {/* Message Thread */}
                        <div className="flex-grow p-4 overflow-y-auto space-y-4">
                            {messages.map(msg => (
                                <div key={msg._id} className="flex items-start gap-3">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                                        {msg.senderId?.name?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{msg.senderId?.name || 'Unknown User'}</p>
                                        <div className="bg-gray-100 p-3 rounded-lg mt-1">
                                            <p className="text-gray-700">{msg.content}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input Form */}
                        <div className="p-4 border-t bg-white">
                            <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder={`Message in ${activeChannel.name}`}
                                    className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                                <button type="submit" className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300" disabled={!newMessage.trim()}>
                                    <Send size={20} />
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default EmployerTeamHubPage;