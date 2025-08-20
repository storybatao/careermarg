import React, { useState } from 'react';
import { Send, Image as ImageIcon, Link as LinkIcon, Users, Briefcase, User, Tv, Smartphone } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// Live Preview Component - Redesigned for a modern look
const NotificationPreview = ({ title, message, imageUrl, ctaText }) => (
    <div className="w-full h-full bg-slate-800 rounded-2xl p-4 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-sm font-semibold text-slate-300">Live Preview</h3>
            <div className="flex space-x-2 text-slate-400">
                <Tv size={16} />
                <Smartphone size={16} />
            </div>
        </div>
        <div className="flex-grow bg-slate-900/50 p-6 rounded-lg border border-slate-700 flex items-center justify-center">
            {/* The actual notification card */}
            <div className="w-full max-w-sm bg-white rounded-xl shadow-lg overflow-hidden transform transition-all hover:scale-[1.02] duration-300">
                {imageUrl && (
                    <div className="w-full h-32 bg-gray-200">
                        <img 
                            src={imageUrl} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                            onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/e2e8f0/94a3b8?text=Invalid+Image"; }}
                        />
                    </div>
                )}
                <div className="p-5">
                    <h4 className="font-bold text-gray-800 text-lg mb-1 truncate">{title || "Notification Title"}</h4>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{message || "This is where your message content will appear for the user. It will be a concise and engaging summary."}</p>
                    {ctaText && (
                        <button className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg text-sm shadow-md hover:bg-blue-700 transition-colors">
                            {ctaText}
                        </button>
                    )}
                </div>
            </div>
        </div>
    </div>
);


const BroadcastCenterPage = () => {
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        targetType: 'All Employers', // Default to a common target
        imageUrl: '',
        ctaText: '',
        ctaUrl: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setSuccess('');
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const token = localStorage.getItem('adminToken');
            // --- THIS IS THE CORRECTED LINE ---
            // The URL now correctly points to /api/admin/broadcast without the extra characters.
            const response = await fetch(`${API_BASE_URL}/api/admin/broadcast`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to send broadcast.');
            }

            setSuccess('Broadcast sent successfully!');
            setFormData({ title: '', message: '', targetType: 'All Employers', imageUrl: '', ctaText: '', ctaUrl: '' });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="pb-6 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">Broadcast Center</h1>
                <p className="mt-2 text-gray-600">Engage with your users by sending targeted announcements, updates, and posters.</p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Side: Form */}
                <div className="p-8 bg-white border border-gray-200 rounded-xl shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="New Feature Announcement!" required />
                        </div>

                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                            <textarea name="message" id="message" rows="6" value={formData.message} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="Write your main message here..." required></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {['All', 'All Students', 'All Employers'].map(target => (
                                    <label key={target} className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${formData.targetType === target ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500' : 'hover:bg-gray-100 border-gray-300'}`}>
                                        <input type="radio" name="targetType" value={target} checked={formData.targetType === target} onChange={handleChange} className="w-4 h-4 text-blue-600 focus:ring-blue-500" />
                                        <span className="ml-3 text-sm font-medium text-gray-800">{target}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="pt-6 border-t">
                             <h3 className="text-base font-semibold text-gray-800 mb-4">Optional Add-ons</h3>
                             <div className="space-y-4">
                                <div>
                                    <label htmlFor="imageUrl" className="flex items-center text-sm font-medium text-gray-700 mb-1"><ImageIcon className="w-4 h-4 mr-2" /> Image URL (Poster)</label>
                                    <input type="url" name="imageUrl" id="imageUrl" value={formData.imageUrl} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="https://example.com/image.png" />
                                </div>
                                <div>
                                    <label htmlFor="ctaText" className="flex items-center text-sm font-medium text-gray-700 mb-1"><LinkIcon className="w-4 h-4 mr-2" /> Call-to-Action Button</label>
                                    <div className="flex">
                                        <input type="text" name="ctaText" value={formData.ctaText} onChange={handleChange} className="w-1/2 px-3 py-2 border border-r-0 border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="Button Text" />
                                        <input type="url" name="ctaUrl" value={formData.ctaUrl} onChange={handleChange} className="w-1/2 px-3 py-2 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 transition-shadow" placeholder="https://link-to-page.com" />
                                    </div>
                                </div>
                             </div>
                        </div>

                        <div className="flex items-center justify-end pt-6 border-t">
                            {error && <p className="text-sm text-red-600 mr-4 animate-pulse">{error}</p>}
                            {success && <p className="text-sm text-green-600 mr-4">{success}</p>}
                            <button type="submit" disabled={loading} className="flex items-center justify-center px-6 py-2.5 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 shadow-sm transition-all hover:shadow-lg disabled:cursor-not-allowed">
                                <Send className="w-5 h-5 mr-2" />
                                {loading ? 'Sending...' : 'Send Broadcast'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Side: Preview */}
                <NotificationPreview 
                    title={formData.title} 
                    message={formData.message} 
                    imageUrl={formData.imageUrl} 
                    ctaText={formData.ctaText} 
                />
            </div>
        </div>
    );
};

export default BroadcastCenterPage;
