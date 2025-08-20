import React from 'react';
import { X, Bell, Mail, CheckCheck } from 'lucide-react';

const NotificationModal = ({ notification, onClose }) => {
    if (!notification) return null;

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

export default NotificationModal;
