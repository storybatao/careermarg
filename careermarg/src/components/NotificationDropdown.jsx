import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, Mail, CheckCheck, Volume2, VolumeX } from 'lucide-react'; // Added Volume icons
import NotificationModal from './NotificationModal';
import io from 'socket.io-client';

const API_BASE_URL = 'http://localhost:4000';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const dropdownRef = useRef(null);
    const socketRef = useRef(null);

    // *** NEW CODE ADDED HERE: State for sound setting ***
    const [soundEnabled, setSoundEnabled] = useState(() => {
        const savedSoundSetting = localStorage.getItem('notificationSoundEnabled');
        return savedSoundSetting !== 'false'; // Default to true if not set
    });
    const audioRef = useRef(null); // Ref to hold the Audio object

    // Function to toggle sound and save the preference
    const toggleSound = () => {
        const newSoundState = !soundEnabled;
        setSoundEnabled(newSoundState);
        localStorage.setItem('notificationSoundEnabled', newSoundState);
    };


    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('employerToken');
            if (!token) return;
            const response = await fetch(`${API_BASE_URL}/api/notifications/my-notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch notifications.');
            const data = await response.json();
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (err) {
            console.error('Error fetching notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkSingleNotificationAsRead = async (id) => {
        try {
            const token = localStorage.getItem('employerToken');
            await fetch(`${API_BASE_URL}/api/notifications/${id}/mark-read`, {
                method: 'PUT', headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };
    
    const handleMarkAllAsRead = async () => {
        const unreadIds = notifications.filter(n => !n.isRead).map(n => n._id);
        if (unreadIds.length === 0) return;
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
        try {
            const token = localStorage.getItem('employerToken');
            await fetch(`${API_BASE_URL}/api/notifications/mark-read`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ notificationIds: unreadIds })
            });
        } catch (err) {
            console.error("Failed to mark all as read on server:", err);
            fetchNotifications();
        }
    };

    useEffect(() => {
        fetchNotifications();
        
        // *** NEW CODE ADDED HERE: Preload the audio file ***
        audioRef.current = new Audio('/notification-sound.mp3');

        socketRef.current = io(API_BASE_URL);
        const socket = socketRef.current;
        
        socket.on('connect', () => {
            const token = localStorage.getItem('employerToken');
            if (token) {
                socket.emit('authenticate-employer', token);
            }
        });

        const newNotificationListener = (newNotif) => {
            // Add a temporary property to trigger animation
            const notificationWithAnimation = { ...newNotif, isNew: true };
            setNotifications(prevNotifs => [notificationWithAnimation, ...prevNotifs]);
            setUnreadCount(prev => prev + 1);

            // *** NEW CODE ADDED HERE: Play sound if enabled ***
            if (soundEnabled && audioRef.current) {
                audioRef.current.play().catch(error => console.error("Audio playback failed:", error));
            }
        };
        socket.on('newNotification', newNotificationListener);
        
        socket.on('disconnect', () => {
            console.error("[LISTENER CHECK] FAILED: Disconnected from Socket.IO server.");
        });

        return () => {
            socket.off('connect');
            socket.off('disconnect');
            socket.off('newNotification', newNotificationListener);
            socket.disconnect();
        };
    }, [soundEnabled]); // Re-run effect if soundEnabled changes

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleToggle = () => setIsOpen(!isOpen);

    return (
        <>
            {/* *** NEW CODE ADDED HERE: CSS for animation *** */}
            <style>
                {`
                @keyframes slideInFromRight {
                    0% {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    100% {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                .animate-slide-in {
                    animation: slideInFromRight 0.5s ease-out forwards;
                }
                `}
            </style>

            {selectedNotification && (
                <NotificationModal
                    notification={selectedNotification}
                    onClose={() => setSelectedNotification(null)}
                />
            )}

            <div className="relative" ref={dropdownRef}>
                <button onClick={handleToggle} className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <Bell size={24} />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">{unreadCount}</span>
                    )}
                </button>

                {isOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden z-10">
                        <div className="py-2">
                             <div className="flex justify-between items-center px-4 py-2 border-b">
                                <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
                                <div className="flex items-center space-x-2">
                                     {/* *** NEW CODE ADDED HERE: Sound Toggle Button *** */}
                                    <button onClick={toggleSound} className="p-1 rounded-full hover:bg-gray-200" title={soundEnabled ? "Mute sounds" : "Unmute sounds"}>
                                        {soundEnabled ? <Volume2 size={16} className="text-gray-600"/> : <VolumeX size={16} className="text-gray-500"/>}
                                    </button>
                                    {unreadCount > 0 && (
                                        <button onClick={handleMarkAllAsRead} className="text-xs text-blue-600 hover:underline flex items-center">
                                            <CheckCheck size={14} className="mr-1" /> Mark all as read
                                        </button>
                                    )}
                                </div>
                            </div>
                            {loading ? (
                                <div className="p-4 text-center text-gray-500">Loading...</div>
                            ) : notifications.length === 0 ? (
                                <div className="text-center p-12 text-gray-500">
                                    <Mail size={40} className="mx-auto mb-2 text-gray-400" />
                                    <p className="font-semibold">No new notifications</p>
                                    <p className="text-sm">You're all caught up!</p>
                                </div>
                            ) : (
                                <ul className="max-h-80 overflow-y-auto">
                                    {notifications.map(notification => (
                                        <li
                                            key={notification._id}
                                            onClick={() => {
                                                setSelectedNotification(notification);
                                                if (!notification.isRead) {
                                                    handleMarkSingleNotificationAsRead(notification._id);
                                                }
                                                setIsOpen(false);
                                            }}
                                            // *** NEW CODE ADDED HERE: Apply animation class if isNew is true ***
                                            className={`px-4 py-3 cursor-pointer hover:bg-gray-50 border-b ${!notification.isRead ? 'bg-blue-50' : 'bg-white'} ${notification.isNew ? 'animate-slide-in' : ''}`}
                                        >
                                            <div className="flex items-center">
                                                {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mr-3 flex-shrink-0"></div>}
                                                <div className="flex-grow">
                                                    <p className={`text-sm font-medium ${!notification.isRead ? 'text-blue-800' : 'text-gray-800'}`}>
                                                        {notification.title}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {new Date(notification.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default NotificationDropdown;