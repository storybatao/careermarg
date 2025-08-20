import React, { useState, useEffect, useCallback } from 'react';
import Select from 'react-select';
import { Megaphone, Image, Star, Edit, Trash2 } from 'lucide-react';
import BannerModal from '../components/BannerModal';
import ConfirmationModal from '../components/ConfirmationModal';

const API_BASE_URL = 'http://localhost:4000';

// Reusable Tab Button Component
const TabButton = ({ isActive, onClick, children, icon: Icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center px-4 py-3 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${
            isActive ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
        }`}
    >
        <Icon size={16} className="mr-2" />
        {children}
    </button>
);

// --- Banner Management Tab Component ---
const BannerManagement = ({ token }) => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState(null);
    const [deletingBanner, setDeletingBanner] = useState(null);

    const fetchBanners = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/banners/admin`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch banners.');
            const data = await response.json();
            setBanners(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchBanners();
    }, [fetchBanners]);

    const handleOpenModal = (banner = null) => {
        setEditingBanner(banner);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingBanner(null);
        setIsModalOpen(false);
    };

    const handleSaveSuccess = () => {
        fetchBanners(); 
    };

    const handleDelete = async () => {
        if (!deletingBanner) return;
        try {
            await fetch(`${API_BASE_URL}/api/banners/admin/${deletingBanner._id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setDeletingBanner(null);
            fetchBanners();
        } catch (error) {
            console.error('Failed to delete banner:', error);
            alert('Failed to delete banner.');
            setDeletingBanner(null);
        }
    };

    return (
        <>
            <BannerModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveSuccess}
                bannerToEdit={editingBanner}
            />
            <ConfirmationModal
                isOpen={!!deletingBanner}
                onClose={() => setDeletingBanner(null)}
                onConfirm={handleDelete}
                title="Delete Banner"
                message={`Are you sure you want to delete the banner "${deletingBanner?.title}"? This action cannot be undone.`}
            />
            <div className="animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-800">Manage Banners</h3>
                    <button 
                        onClick={() => handleOpenModal(null)}
                        className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
                    >
                        + Add New Banner
                    </button>
                </div>
                {loading ? <p>Loading banners...</p> : (
                    <div className="overflow-x-auto bg-white border rounded-lg">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-3 text-left">Title</th>
                                    <th className="p-3 text-left">Location</th>
                                    <th className="p-3 text-left">Status</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {banners.map(banner => (
                                    <tr key={banner._id} className="border-t">
                                        <td className="p-3 font-medium">{banner.title}</td>
                                        <td className="p-3">{banner.displayLocation}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${banner.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                {banner.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right space-x-2">
                                            <button onClick={() => handleOpenModal(banner)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-md"><Edit size={16}/></button>
                                            <button onClick={() => setDeletingBanner(banner)} className="p-2 text-red-500 hover:bg-red-50 rounded-md"><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
};

// --- Featured Content Tab Component ---
const FeaturedContent = ({ token }) => {
    const [allCareers, setAllCareers] = useState([]);
    const [allColleges, setAllColleges] = useState([]);
    const [featuredCareers, setFeaturedCareers] = useState([]);
    const [featuredColleges, setFeaturedColleges] = useState([]);
    const [selectedCareerIds, setSelectedCareerIds] = useState([]);
    const [selectedCollegeIds, setSelectedCollegeIds] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            // Fetch all careers, colleges, and the currently featured ones
            const [careersRes, collegesRes, featuredRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/admin/content/careers`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/colleges`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/admin/marketing/featured-content`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            
            const careersData = await careersRes.json();
            const collegesData = await collegesRes.json();
            const featuredData = await featuredRes.json();

            // Prepare data for dropdowns
            setAllCareers(careersData.map(c => ({ value: c._id, label: c.name })));
            setAllColleges(collegesData.map(c => ({ value: c._id, label: c.name })));
            
            // Set currently featured items for display
            setFeaturedCareers(featuredData.featuredCareers);
            setFeaturedColleges(featuredData.featuredColleges);

            // Set default values for the multi-select dropdowns
            setSelectedCareerIds(featuredData.featuredCareers.map(c => c._id));
            setSelectedCollegeIds(featuredData.featuredColleges.map(c => c._id));

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSaveFeatured = async () => {
        try {
            await fetch(`${API_BASE_URL}/api/admin/marketing/featured-content`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ careerIds: selectedCareerIds, collegeIds: selectedCollegeIds })
            });
            alert('Featured content updated successfully!');
            fetchData(); // Refresh the data to show the latest state
        } catch (error) {
            alert('Failed to update featured content.');
            console.error(error);
        }
    };

    if (loading) return <p>Loading featured content settings...</p>;

    return (
        <div className="animate-fade-in space-y-8">
            {/* Featured Careers Section */}
            <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Featured Careers</h3>
                <div className="p-6 bg-white border rounded-lg">
                    <label className="block text-sm font-medium mb-2">Select careers to feature:</label>
                    <Select
                        isMulti
                        options={allCareers}
                        value={allCareers.filter(c => selectedCareerIds.includes(c.value))}
                        onChange={selectedOptions => setSelectedCareerIds(selectedOptions.map(o => o.value))}
                        className="mb-4"
                    />
                    {/* *** NEW CODE ADDED HERE: Table to display featured careers *** */}
                    <div className="mt-4">
                        <h4 className="font-semibold text-gray-600">Currently Featured:</h4>
                        {featuredCareers.length > 0 ? (
                            <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
                                {featuredCareers.map(c => <li key={c._id}>{c.name}</li>)}
                            </ul>
                        ) : <p className="text-sm text-gray-500 mt-2">No careers are currently featured.</p>}
                    </div>
                </div>
            </div>

            {/* Featured Colleges Section */}
            <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Featured Colleges</h3>
                <div className="p-6 bg-white border rounded-lg">
                    <label className="block text-sm font-medium mb-2">Select colleges to feature:</label>
                    <Select
                        isMulti
                        options={allColleges}
                        value={allColleges.filter(c => selectedCollegeIds.includes(c.value))}
                        onChange={selectedOptions => setSelectedCollegeIds(selectedOptions.map(o => o.value))}
                        className="mb-4"
                    />
                     {/* *** NEW CODE ADDED HERE: Table to display featured colleges *** */}
                    <div className="mt-4">
                        <h4 className="font-semibold text-gray-600">Currently Featured:</h4>
                        {featuredColleges.length > 0 ? (
                            <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
                                {featuredColleges.map(c => <li key={c._id}>{c.name}</li>)}
                            </ul>
                        ) : <p className="text-sm text-gray-500 mt-2">No colleges are currently featured.</p>}
                    </div>
                </div>
            </div>

            {/* Save Button for both sections */}
            <div className="flex justify-end mt-6">
                <button onClick={handleSaveFeatured} className="px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700">
                    Save All Featured Content
                </button>
            </div>
        </div>
    );
};


// --- Main Marketing Hub Page Component ---
const MarketingHubPage = () => {
    const [activeTab, setActiveTab] = useState('banners');
    const token = localStorage.getItem('adminToken');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'banners':
                return <BannerManagement token={token} />;
            case 'featured':
                return <FeaturedContent token={token} />;
            default:
                return null;
        }
    };

    return (
        <div>
            <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Megaphone size={28} className="mr-3 text-blue-600" />
                    Marketing Hub
                </h1>
            </div>
            <div className="mt-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-4">
                    <TabButton isActive={activeTab === 'banners'} onClick={() => setActiveTab('banners')} icon={Image}>
                        Banner Management
                    </TabButton>
                    <TabButton isActive={activeTab === 'featured'} onClick={() => setActiveTab('featured')} icon={Star}>
                        Featured Content
                    </TabButton>
                </nav>
            </div>
            <div className="mt-8 p-6 bg-gray-50 rounded-b-lg rounded-r-lg">
                {renderTabContent()}
            </div>
        </div>
    );
};

export default MarketingHubPage;