import React, { useState } from 'react';
import { MagnifyingGlassIcon, CalendarIcon, UserIcon } from '@heroicons/react/24/outline';

// Mock data for blog posts
const mockBlogPosts = [
  {
    id: 'career-after-12th-science',
    title: '12th Science ke baad kya karein? Best Career Options',
    summary: 'Agar aapne 12th science se ki hai aur confuse hain, toh yahan top career options dekhein.',
    thumbnail: 'https://placehold.co/300x200/2563EB/ffffff?text=Science+Career',
    author: 'CareerMarg Team',
    date: 'July 5, 2024',
    slug: 'career-after-12th-science',
  },
  {
    id: 'commerce-career-guide',
    title: 'Commerce Students ke liye Top Career Paths',
    summary: 'Commerce stream ke students ke liye CA, BBA, B.Com ke alawa bhi bahut options hain.',
    thumbnail: 'https://placehold.co/300x200/10B981/ffffff?text=Commerce+Career',
    author: 'CareerMarg Team',
    date: 'June 28, 2024',
    slug: 'commerce-career-guide',
  },
  {
    id: 'arts-humanities-scope',
    title: 'Arts aur Humanities mein bhi hai zabardast scope!',
    summary: 'Janiye Arts stream ke baad aap kaunse exciting careers choose kar sakte hain.',
    thumbnail: 'https://placehold.co/300x200/EF4444/ffffff?text=Arts+Career',
    author: 'CareerMarg Team',
    date: 'June 20, 2024',
    slug: 'arts-humanities-scope',
  },
  {
    id: 'how-to-build-resume',
    title: 'Resume kaise banayein: Step-by-Step Guide',
    summary: 'Ek strong resume banana seekhein jo aapko job dilane mein help karega.',
    thumbnail: 'https://placehold.co/300x200/8B5CF6/ffffff?text=Resume+Guide',
    author: 'CareerMarg Team',
    date: 'June 15, 2024',
    slug: 'how-to-build-resume',
  },
];

// BlogListingPage component
function BlogListingPage({ navigateTo }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPosts, setFilteredPosts] = useState(mockBlogPosts);

  // Handle search input change
  const handleSearchChange = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const results = mockBlogPosts.filter(
      (post) =>
        post.title.toLowerCase().includes(term) ||
        post.summary.toLowerCase().includes(term)
    );
    setFilteredPosts(results);
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Hamare Blogs</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Career guidance, exam tips, aur latest updates ke liye hamare blogs padhein.
        </p>

        {/* Search Bar */}
        <div className="mb-10 relative max-w-xl mx-auto">
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>

        {/* Blog Posts Grid */}
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 transform hover:-translate-y-1"
              >
                <img src={post.thumbnail} alt={post.title} className="w-full h-48 object-cover rounded-t-xl" />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{post.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{post.summary}</p>
                  <div className="flex items-center text-gray-500 text-xs mb-4">
                    <UserIcon className="h-4 w-4 mr-1" /> {post.author}
                    <CalendarIcon className="h-4 w-4 ml-4 mr-1" /> {post.date}
                  </div>
                  <button
                    onClick={() => navigateTo('blogDetail', post.slug)}
                    className="px-5 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    Read More
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-600 text-lg">
            Koi blog post nahi mila aapke search ke hisaab se.
          </div>
        )}
      </div>
    </div>
  );
}

export default BlogListingPage;
