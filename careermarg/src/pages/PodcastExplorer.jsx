import React, { useState } from 'react';
import { PlayIcon, MagnifyingGlassIcon, MicrophoneIcon } from '@heroicons/react/24/outline';

// Mock data for podcasts
const mockPodcasts = [
  {
    id: 'career-guidance-101',
    title: 'Career Guidance 101: Sahi Disha Kaise Chunein',
    description: 'Is podcast mein hum career chunnne ke important tips aur tricks discuss karenge.',
    thumbnail: 'https://placehold.co/300x200/FF5733/ffffff?text=Podcast+1',
    duration: '25 min',
    episodeCount: 10,
    link: '#', // Placeholder for actual podcast link
    category: 'Guidance',
  },
  {
    id: 'success-stories-india',
    title: 'Bharat Ke Safal Yuva: Inspiring Journeys',
    description: 'Indian youth ki safalta ki kahaniyan jo aapko motivate karengi.',
    thumbnail: 'https://placehold.co/300x200/33FF57/ffffff?text=Podcast+2',
    duration: '30 min',
    episodeCount: 8,
    link: '#',
    category: 'Inspiration',
  },
  {
    id: 'skill-development-hacks',
    title: 'Skills Development Hacks: Naye Skills Kaise Sikhein',
    description: 'Naye skills jaldi aur asani se sikhne ke tareeke aur resources.',
    thumbnail: 'https://placehold.co/300x200/3357FF/ffffff?text=Podcast+3',
    duration: '20 min',
    episodeCount: 12,
    link: '#',
    category: 'Skills',
  },
  {
    id: 'exam-preparation-strategy',
    title: 'Exam Preparation Strategy: Top Karein Exams Mein',
    description: 'Exams mein accha score karne ke liye effective strategies aur study tips.',
    thumbnail: 'https://placehold.co/300x200/FF33A1/ffffff?text=Podcast+4',
    duration: '35 min',
    episodeCount: 7,
    link: '#',
    category: 'Exams',
  },
];

// PodcastExplorer component
function PodcastExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredPodcasts, setFilteredPodcasts] = useState(mockPodcasts);

  // Handle search and filter changes
  const handleFilter = () => {
    const results = mockPodcasts.filter((podcast) => {
      const matchesSearch =
        podcast.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        podcast.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || podcast.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
    setFilteredPodcasts(results);
  };

  // Trigger filter on search term or filter change
  React.useEffect(() => {
    handleFilter();
  }, [searchTerm, selectedCategory]);

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Podcast Explorer</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Apni career journey ko behtar banane ke liye inspiring aur informative podcasts sunein.
        </p>

        {/* Search and Filter Section */}
        <div className="mb-10 p-6 bg-gray-50 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {/* Search Bar */}
          <div className="md:col-span-2">
            <label htmlFor="search" className="block text-gray-700 text-sm font-medium mb-2">Search Podcast</label>
            <div className="relative">
              <input
                type="text"
                id="search"
                placeholder="e.g., Career Guidance, Success Stories"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label htmlFor="category" className="block text-gray-700 text-sm font-medium mb-2">Category</label>
            <select
              id="category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="All">All Categories</option>
              <option value="Guidance">Career Guidance</option>
              <option value="Inspiration">Inspiration</option>
              <option value="Skills">Skills Development</option>
              <option value="Exams">Exam Preparation</option>
            </select>
          </div>
        </div>

        {/* Podcast Cards Grid */}
        {filteredPodcasts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPodcasts.map((podcast) => (
              <div
                key={podcast.id}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1"
              >
                <img src={podcast.thumbnail} alt={podcast.title} className="w-full h-40 object-cover rounded-lg mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{podcast.title}</h3>
                <p className="text-gray-600 text-sm mb-3 flex-grow">{podcast.description}</p>
                <div className="flex justify-between items-center text-gray-500 text-xs mb-4">
                  <span><MicrophoneIcon className="h-4 w-4 inline-block mr-1" /> Episodes: {podcast.episodeCount}</span>
                  <span><PlayIcon className="h-4 w-4 inline-block mr-1" /> Duration: {podcast.duration}</span>
                </div>
                <a
                  href={podcast.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                >
                  Listen Now <PlayIcon className="ml-2 h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-600 text-lg">
            Koi podcast nahi mila aapke filters ke hisaab se.
          </div>
        )}
      </div>
    </div>
  );
}

export default PodcastExplorer;
