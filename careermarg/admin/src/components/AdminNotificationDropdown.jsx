import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, Mail, CheckCheck, X } from 'lucide-react';
import io from 'socket.io-client';

const API_BASE_URL = 'http://localhost:4000';
const socket = io(API_BASE_URL);

// A dedicated modal to show the full notification content
const NotificationModal = ({ notification, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div className="p-5">
                    <div className="flex justify-between items-start">
                        <h2 className="text-xl font-bold text-gray-800">{notification.title}</h2>
                        <button onClick={onClose} className="p-2 -mr-2 -mt-2 text-gray-400 hover:bg-gray-100 rounded-full">
                            <X size={20} />
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Received: {new Date(notification.createdAt).toLocaleString()}
                    </p>
                </div>
                {notification.imageUrl && (
                    <img src={notification.imageUrl} alt="Notification Poster" className="w-full h-48 object-cover" />
                )}
                <div className="p-5 max-h-60 overflow-y-auto">
                    <p className="text-gray-700">{notification.message}</p>
                </div>
                {notification.ctaButton?.text && (
                    <div className="p-5 bg-gray-50 border-t">
                        <a
                            href={notification.ctaButton.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full px-4 py-3 text-center bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                        >
                            {notification.ctaButton.text}
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

const AdminNotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedNotification, setSelectedNotification] = useState(null);
    const dropdownRef = useRef(null);

    const fetchNotifications = useCallback(async () => {
        setIsLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');

        if (!token) {
            setError("Authentication required.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/notifications/my-notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Could not fetch notifications.');
            
            const data = await response.json();
            setNotifications(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);
    
    // ** NEW CODE: WebSocket connection and listener **
    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            socket.emit('authenticate', token);
            console.log('Attempting to authenticate Admin with WebSocket...');
        }
        
        const newNotificationListener = (newNotif) => {
            console.log('New notification received via WebSocket:', newNotif);
            // Add the new notification to the list and mark it as unread
            setNotifications(prevNotifs => [{ ...newNotif, isRead: false }, ...prevNotifs]);
        };

        socket.on('newNotification', newNotificationListener);

        // Clean up on component unmount
        return () => {
            socket.off('newNotification', newNotificationListener);
        };
    }, []);
    // ** END OF NEW CODE **


    const handleMarkAsRead = async () => {
        const unreadIds = notifications.filter(n => !n.isRead).map(n => n._id);
        if (unreadIds.length === 0) return;

        const updatedNotifications = notifications.map(n => ({ ...n, isRead: true }));
        setNotifications(updatedNotifications);

        try {
            const token = localStorage.getItem('adminToken');
            await fetch(`${API_BASE_URL}/api/notifications/mark-read`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ notificationIds: unreadIds })
            });
        } catch (err) {
            console.error("Failed to mark notifications as read on server:", err);
            fetchNotifications();
        }
    };
    
    useEffect(() => {
        if (isOpen && notifications.filter(n => !n.isRead).length > 0) {
            const timer = setTimeout(() => {
                handleMarkAsRead();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [isOpen, notifications]);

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

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <>
            {selectedNotification && (
                <NotificationModal 
                    notification={selectedNotification} 
                    onClose={() => setSelectedNotification(null)} 
                />
            )}

            <div className="relative" ref={dropdownRef}>
                <button 
                    onClick={() => setIsOpen(!isOpen)} 
                    className="relative p-2 text-gray-600 bg-white rounded-full hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <Bell size={22} />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 flex h-5 w-5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
                        </span>
                    )}
                </button>

                {isOpen && (
                    <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-xl shadow-2xl border origin-top-right z-50 animate-fade-in-down">
                        <div className="p-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
                            {unreadCount > 0 && (
                                <button onClick={handleMarkAsRead} className="text-xs text-blue-600 hover:underline flex items-center">
                                    <CheckCheck size={14} className="mr-1" /> Mark all as read
                                </button>
                            )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {isLoading ? (
                                <p className="p-4 text-center text-gray-500">Loading...</p>
                            ) : error ? (
                                <p className="p-4 text-center text-red-500">{error}</p>
                            ) : notifications.length === 0 ? (
                                 <div className="text-center p-12 text-gray-500">
                                    <Mail size={40} className="mx-auto mb-2 text-gray-400" />
                                    <p className="font-semibold">No new notifications</p>
                                    <p className="text-sm">You're all caught up!</p>
                                </div>
                            ) : (
                                notifications.map(notification => (
                                    <div 
                                        key={notification._id} 
                                        onClick={() => {
                                            setSelectedNotification(notification);
                                            setIsOpen(false);
                                        }}
                                        className={`p-4 border-b last:border-b-0 transition-colors duration-300 cursor-pointer ${!notification.isRead ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                                    >
                                        <div className="flex items-start">
                                            {!notification.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mr-3 mt-1.5 flex-shrink-0"></div>}
                                            <div className="flex-grow">
                                                <p className="font-bold text-gray-800 truncate">{notification.title}</p>
                                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{notification.message}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default AdminNotificationDropdown;