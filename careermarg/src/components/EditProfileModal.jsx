import React, { useState, useEffect } from 'react';
import { XMarkIcon, UserIcon, DevicePhoneMobileIcon, AcademicCapIcon, MapPinIcon, EyeIcon, LinkIcon, IdentificationIcon } from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://localhost:4000';

const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const ToggleSwitch = ({ isEnabled, onToggle, loading }) => (
    <button
        type="button"
        onClick={() => onToggle(!isEnabled)}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
        disabled={loading}
    >
        {loading && <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>}
        <span
            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`}
        />
    </button>
);

// *** NEW CODE ADDED HERE: Reusable Tab Button Component ***
const TabButton = ({ isActive, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
            isActive ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
        }`}
    >
        {children}
    </button>
);


const EditProfileModal = ({ isOpen, onClose, currentUser, onProfileUpdateSuccess }) => {
    // *** NEW CODE ADDED HERE: State for active tab ***
    const [activeTab, setActiveTab] = useState('personal');

    const [formData, setFormData] = useState({
        name: '',
        phoneNumber: '',
        stream: '',
        state: '',
        isDiscoverable: false,
        professionalSummary: '', // *** NEW CODE ADDED HERE ***
        socialLinks: {          // *** NEW CODE ADDED HERE ***
            linkedin: '',
            github: '',
            portfolio: ''
        }
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (currentUser) {
            setFormData({
                name: currentUser.name || '',
                phoneNumber: currentUser.phoneNumber || '',
                stream: currentUser.stream || '',
                state: currentUser.state || '',
                isDiscoverable: currentUser.isDiscoverable || false,
                professionalSummary: currentUser.professionalSummary || '', // *** NEW CODE ADDED HERE ***
                socialLinks: {                                              // *** NEW CODE ADDED HERE ***
                    linkedin: currentUser.socialLinks?.linkedin || '',
                    github: currentUser.socialLinks?.github || '',
                    portfolio: currentUser.socialLinks?.portfolio || ''
                }
            });
        }
    }, [currentUser]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // *** NEW CODE ADDED HERE: Handler for nested socialLinks state ***
    const handleSocialLinkChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            socialLinks: {
                ...prev.socialLinks,
                [name]: value
            }
        }));
    };

    const handleToggleChange = (newStatus) => {
        setFormData(prev => ({ ...prev, isDiscoverable: newStatus }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Failed to update profile.');
            }
            onProfileUpdateSuccess();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-auto flex flex-col max-h-[90vh]">
                <div className="p-6 border-b">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-gray-800">Edit Your Profile</h2>
                        <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                            <XMarkIcon className="h-6 w-6 text-gray-500" />
                        </button>
                    </div>
                </div>

                {/* *** NEW CODE ADDED HERE: Tab Navigation *** */}
                <div className="px-6 border-b">
                    <nav className="flex space-x-2">
                        <TabButton isActive={activeTab === 'personal'} onClick={() => setActiveTab('personal')}>Personal Info</TabButton>
                        <TabButton isActive={activeTab === 'professional'} onClick={() => setActiveTab('professional')}>Professional Details</TabButton>
                        <TabButton isActive={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')}>Preferences</TabButton>
                    </nav>
                </div>

                {/* Tab Content */}
                <div className="p-6 overflow-y-auto">
                    {activeTab === 'personal' && (
                        <div className="space-y-6 animate-fade-in">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 flex items-center"><UserIcon className="h-4 w-4 mr-1"/> Full Name</label>
                                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md" required />
                            </div>
                            <div>
                                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 flex items-center"><DevicePhoneMobileIcon className="h-4 w-4 mr-1"/> Phone Number</label>
                                <input type="tel" id="phoneNumber" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md" />
                            </div>
                        </div>
                    )}

                    {activeTab === 'professional' && (
                        <div className="space-y-6 animate-fade-in">
                            <div>
                                <label htmlFor="professionalSummary" className="block text-sm font-medium text-gray-700 flex items-center"><IdentificationIcon className="h-4 w-4 mr-1"/> Professional Summary / "About Me"</label>
                                <textarea id="professionalSummary" name="professionalSummary" value={formData.professionalSummary} onChange={handleChange} rows="4" className="mt-1 w-full p-2 border rounded-md" placeholder="A brief summary about your professional goals and skills..."></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center"><LinkIcon className="h-4 w-4 mr-1"/> Social & Professional Links</label>
                                <div className="space-y-3">
                                    <input type="url" name="linkedin" placeholder="LinkedIn Profile URL" value={formData.socialLinks.linkedin} onChange={handleSocialLinkChange} className="w-full p-2 border rounded-md" />
                                    <input type="url" name="github" placeholder="GitHub Profile URL" value={formData.socialLinks.github} onChange={handleSocialLinkChange} className="w-full p-2 border rounded-md" />
                                    <input type="url" name="portfolio" placeholder="Portfolio Website URL" value={formData.socialLinks.portfolio} onChange={handleSocialLinkChange} className="w-full p-2 border rounded-md" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'preferences' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="stream" className="block text-sm font-medium text-gray-700 flex items-center"><AcademicCapIcon className="h-4 w-4 mr-1"/> Academic Stream</label>
                                    <select id="stream" name="stream" value={formData.stream} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md bg-white">
                                        <option value="">Select Stream</option>
                                        <option>Science</option>
                                        <option>Commerce</option>
                                        <option>Arts</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="state" className="block text-sm font-medium text-gray-700 flex items-center"><MapPinIcon className="h-4 w-4 mr-1"/> State</label>
                                    <select id="state" name="state" value={formData.state} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md bg-white">
                                        <option value="">Select State</option>
                                        {indianStates.map(state => <option key={state} value={state}>{state}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg border">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-gray-700 flex items-center"><EyeIcon className="w-5 h-5 mr-2 text-blue-500"/> Discoverable by Employers</p>
                                        <p className="text-sm text-gray-500 mt-1">Allow employers to find your profile in the Talent Pool.</p>
                                    </div>
                                    <ToggleSwitch isEnabled={formData.isDiscoverable} onToggle={handleToggleChange} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                {error && <p className="text-red-500 text-sm px-6 pb-4 text-center">{error}</p>}

                <div className="p-6 border-t flex justify-end space-x-4">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-400">
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProfileModal;