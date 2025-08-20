import React, { useEffect, useState } from 'react';
import { ArrowLeftIcon, CalendarIcon, UserIcon } from '@heroicons/react/24/outline';

// Mock data for a single blog post content
const mockBlogContent = {
  'career-after-12th-science': {
    title: '12th Science ke baad kya karein? Best Career Options',
    author: 'CareerMarg Team',
    date: 'July 5, 2024',
    content: `
      <p>Agar aapne 12th science stream se ki hai aur ab confuse hain ki aage kya karein, toh aap akele nahi hain. Science stream mein bahut saare career options hote hain, jinmein se sahi chunna mushkil ho sakta hai. Is blog post mein, hum aapko 12th science ke baad kuch top career options aur unke liye roadmap batayenge.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Engineering (JEE/NEET)</h3>
      <p>Engineering India mein sabse popular career options mein se ek hai. Aap Computer Science, Mechanical, Civil, Electrical, aur bahut saari branches mein engineering kar sakte hain. JEE Main aur JEE Advanced jaise exams clear karke aap top IITs aur NITs mein admission le sakte hain.</p>
      <img src="https://placehold.co/600x350/2563EB/ffffff?text=Engineering" alt="Engineering" class="my-6 rounded-lg shadow-md w-full h-auto object-cover"/>
      <p><strong>Required Skills:</strong> Strong in Physics, Chemistry, Math, Problem-solving, Logical thinking.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Medical (MBBS/BDS/BAMS/BHMS)</h3>
      <p>Agar aapka interest Biology mein hai aur aap logon ki madad karna chahte hain, toh medical field aapke liye best ho sakti hai. MBBS (Doctor), BDS (Dentist), BAMS (Ayurveda), aur BHMS (Homeopathy) jaise courses available hain. NEET exam iske liye mandatory hai.</p>
      <p><strong>Required Skills:</strong> Strong in Biology, Chemistry, Physics, Empathy, Dedication.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Research & Science</h3>
      <p>Agar aapko naye cheezein explore karna aur experiments karna pasand hai, toh research field mein ja sakte hain. Ismein aap Pure Sciences (Physics, Chemistry, Biology, Math), Biotechnology, Environmental Science jaise fields mein higher studies kar sakte hain.</p>
      <p><strong>Required Skills:</strong> Curiosity, Analytical thinking, Patience, Research skills.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Other Promising Options</h3>
      <ul class="list-disc pl-5 space-y-2">
        <li><strong>Pharmacy:</strong> Medicines ki manufacturing aur research.</li>
        <li><strong>Agriculture:</strong> Krishi aur related fields mein innovation.</li>
        <li><strong>Architecture:</strong> Buildings aur structures ko design karna.</li>
        <li><strong>Data Science:</strong> Data analyse karke business decisions lena.</li>
      </ul>

      <p class="mt-6">Apne interest aur aptitude ke hisaab se sahi career chunne ke liye, hamari AI Career Quiz zaroor lein!</p>
    `,
  },
  'commerce-career-guide': {
    title: 'Commerce Students ke liye Top Career Paths',
    author: 'CareerMarg Team',
    date: 'June 28, 2024',
    content: `
      <p>Commerce stream India mein bahut popular hai, aur ismein career options ki koi kami nahi hai. Agar aapko numbers, finance, aur business pasand hai, toh commerce aapke liye perfect hai. Yahan kuch top career paths hain jo aap 12th commerce ke baad explore kar sakte hain.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Chartered Accountancy (CA)</h3>
      <p>CA ek highly respected aur demanding profession hai. Ismein aap financial auditing, tax planning, aur financial advisory services provide karte hain. ICAI dwara conduct kiye jaane wale exams clear karne hote hain.</p>
      <img src="https://placehold.co/600x350/10B981/ffffff?text=CA+Career" alt="CA Career" class="my-6 rounded-lg shadow-md w-full h-auto object-cover"/>
      <p><strong>Required Skills:</strong> Strong in Accounting, Economics, Attention to detail, Analytical skills.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Business Administration (BBA/MBA)</h3>
      <p>BBA ya MBA karke aap management roles mein ja sakte hain. Ismein aap business operations, marketing, HR, aur finance jaise areas mein expertise develop karte hain. Private aur government sectors mein bahut opportunities hain.</p>
      <p><strong>Required Skills:</strong> Leadership, Communication, Problem-solving, Strategic thinking.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Financial Analyst</h3>
      <p>Financial analysts companies aur individuals ko investment decisions lene mein help karte hain. Ye stock market, bonds, aur other financial instruments ko analyze karte hain. CFA (Chartered Financial Analyst) jaise certifications is field mein bahut helpful hain.</p>
      <p><strong>Required Skills:</strong> Financial modeling, Data analysis, Market research, Risk assessment.</p>

      <h3 class="text-2xl font-semibold text-gray-800 mb-4 mt-6">Other Exciting Options</h3>
      <ul class="list-disc pl-5 space-y-2">
        <li><strong>Company Secretary (CS):</strong> Corporate governance aur legal compliance.</li>
        <li><strong>Cost and Management Accountant (CMA):</strong> Cost management aur financial planning.</li>
        <li><strong>Digital Marketing:</strong> Online marketing strategies develop karna.</li>
        <li><strong>Entrepreneurship:</strong> Apna business start karna.</li>
      </ul>

      <p class="mt-6">Apne liye best commerce career chunne ke liye, hamari AI Career Quiz zaroor lein!</p>
    `,
  },
  // Add more mock blog content as needed
};

// BlogDetailPage component
function BlogDetailPage({ navigateTo, blogSlug }) {
  const [blogPost, setBlogPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching blog post content based on slug
    setLoading(true);
    setTimeout(() => {
      const data = mockBlogContent[blogSlug];
      setBlogPost(data);
      setLoading(false);
    }, 1000); // Simulate network delay
  }, [blogSlug]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-20 w-20 border-t-2 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-xl text-gray-700">Loading blog post...</p>
      </div>
    );
  }

  if (!blogPost) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-red-600">Blog post not found for "{blogSlug}".</p>
        <button
          onClick={() => navigateTo('blogs')}
          className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center mx-auto"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Blogs
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        {/* Back Button */}
        <button
          onClick={() => navigateTo('blogs')}
          className="mb-6 px-4 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors duration-200 flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Back to Blogs
        </button>

        {/* Blog Post Content */}
        <h1 className="text-3xl md:text-4xl font-bold text-blue-700 mb-4">{blogPost.title}</h1>
        <div className="flex items-center text-gray-500 text-sm mb-8">
          <UserIcon className="h-5 w-5 mr-2" /> {blogPost.author}
          <CalendarIcon className="h-5 w-5 ml-4 mr-2" /> {blogPost.date}
        </div>

        <div className="prose max-w-none text-gray-800 leading-relaxed text-lg" dangerouslySetInnerHTML={{ __html: blogPost.content }}>
          {/* Blog content will be rendered here */}
        </div>

        {/* Related Careers (Placeholder) */}
        <div className="mt-12 p-6 bg-blue-50 rounded-xl shadow-inner">
          <h3 className="text-2xl font-semibold text-blue-800 mb-4">Related Careers</h3>
          <p className="text-gray-700">Explore more careers related to this topic:</p>
          <div className="flex flex-wrap gap-4 mt-4">
            <button onClick={() => navigateTo('careerDetail', 'software-developer')} className="px-4 py-2 bg-blue-200 text-blue-800 rounded-full hover:bg-blue-300 transition-colors duration-200 text-sm">Software Developer</button>
            <button onClick={() => navigateTo('careerDetail', 'doctor')} className="px-4 py-2 bg-green-200 text-green-800 rounded-full hover:bg-green-300 transition-colors duration-200 text-sm">Doctor (MBBS)</button>
            <button onClick={() => navigateTo('careerDetail', 'chartered-accountant')} className="px-4 py-2 bg-purple-200 text-purple-800 rounded-full hover:bg-purple-300 transition-colors duration-200 text-sm">Chartered Accountant</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogDetailPage;
