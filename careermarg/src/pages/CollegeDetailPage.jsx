import React, { useState, useEffect } from 'react';
// Updated Heroicons import to include LightBulbIcon
import { AcademicCapIcon, MapPinIcon, StarIcon, GlobeAltIcon, EnvelopeIcon, PhoneIcon, CurrencyDollarIcon, BuildingOfficeIcon, AcademicCapIcon as AcademicCapIconSolid, ArrowLeftIcon, ChartBarIcon, LightBulbIcon } from '@heroicons/react/24/outline'; // Added LightBulbIcon

// Mock data for colleges (should be consistent with SmartCollegeFinder.jsx)
// In a real application, this data would be fetched from a backend API based on collegeId.
const mockColleges = [
  {
    id: 'iit-bombay',
    name: 'IIT Bombay',
    hindiName: 'आईआईटी बॉम्बे',
    logo: 'https://placehold.co/60x60/2563EB/ffffff?text=IITB',
    location: 'Mumbai, Maharashtra',
    career: 'Engineering',
    state: 'Maharashtra',
    minMarksGeneral: 95, // For general search
    type: 'Govt',
    hostel: true,
    rating: 5,
    applyLink: 'https://www.iitb.ac.in/',
    description: 'Indian Institute of Technology Bombay is one of the premier engineering institutes in India, renowned for its academic excellence, cutting-edge research, and vibrant campus life. It consistently ranks among the top engineering colleges globally and in India.',
    hindiDescription: 'भारतीय प्रौद्योगिकी संस्थान बॉम्बे भारत के प्रमुख इंजीनियरिंग संस्थानों में से एक है, जो अपनी अकादमिक उत्कृष्टता, अत्याधुनिक अनुसंधान और जीवंत परिसर जीवन के लिए प्रसिद्ध है। यह लगातार विश्व स्तर पर और भारत में शीर्ष इंजीनियरिंग कॉलेजों में शुमार है।',
    acceptedExams: [
      {
        examName: 'JEE Main',
        cutoffs: [
          { category: 'General', cutoffRank: 900 },
          { category: 'OBC', cutoffRank: 2500 },
          { category: 'SC', cutoffRank: 5000 },
          { category: 'ST', cutoffRank: 10000 },
        ],
      },
      {
        examName: 'JEE Advanced',
        cutoffs: [
          { category: 'General', cutoffRank: 200 },
          { category: 'OBC', cutoffRank: 500 },
          { category: 'SC', cutoffRank: 1000 },
          { category: 'ST', cutoffRank: 2000 },
        ],
      },
    ],
    fees: {
      total: '₹ 8,00,000 - ₹ 10,00,000',
      perYear: '₹ 2,00,000 - ₹ 2,50,000',
      details: 'Fees vary based on course and category. Includes tuition, hostel, and other charges.',
    },
    courses: [
      { name: 'B.Tech Computer Science', duration: '4 years' },
      { name: 'B.Tech Electrical Engineering', duration: '4 years' },
      { name: 'B.Tech Mechanical Engineering', duration: '4 years' },
    ],
    contactEmail: 'admissions@iitb.ac.in',
    contactPhone: '+91-22-2572-2545',
    infrastructure: [
      'State-of-the-art laboratories',
      'Extensive library',
      'Sports complex',
      'Auditoriums',
      'Hostel facilities',
    ],
    placements: {
      averageSalary: '₹ 20 LPA',
      highestSalary: '₹ 1.5 CPA',
      companies: ['Google', 'Microsoft', 'Amazon', 'Reliance', 'TCS'],
      placementRate: '95%',
    },
  },
  {
    id: 'aiims-delhi',
    name: 'AIIMS Delhi',
    hindiName: 'एम्स दिल्ली',
    logo: 'https://placehold.co/60x60/10B981/ffffff?text=AIIMS',
    location: 'New Delhi, Delhi',
    career: 'Medical',
    state: 'Delhi',
    minMarksGeneral: 98,
    type: 'Govt',
    hostel: true,
    rating: 5,
    applyLink: 'https://www.aiims.edu/',
    description: 'All India Institute of Medical Sciences, Delhi is a globally renowned public medical research university and hospital. It is consistently ranked as the top medical college in India and is known for its excellent patient care, medical education, and research.',
    hindiDescription: 'अखिल भारतीय आयुर्विज्ञान संस्थान, दिल्ली विश्व स्तर पर प्रसिद्ध सार्वजनिक चिकित्सा अनुसंधान विश्वविद्यालय और अस्पताल है। इसे लगातार भारत के शीर्ष मेडिकल कॉलेज के रूप में स्थान दिया जाता है और यह अपनी उत्कृष्ट रोगी देखभाल, चिकित्सा शिक्षा और अनुसंधान के लिए जाना जाता है।',
    acceptedExams: [
      {
        examName: 'NEET UG',
        cutoffs: [
          { category: 'General', cutoffRank: 50 },
          { category: 'OBC', cutoffRank: 150 },
          { category: 'SC', cutoffRank: 500 },
          { category: 'ST', cutoffRank: 1000 },
        ],
      },
    ],
    fees: {
      total: '₹ 10,000 - ₹ 50,000',
      perYear: '₹ 2,000 - ₹ 10,000',
      details: 'Highly subsidized fees for MBBS and other courses.',
    },
    courses: [
      { name: 'MBBS', duration: '5.5 years' },
      { name: 'MD/MS', duration: '3 years' },
      { name: 'B.Sc. Nursing', duration: '4 years' },
    ],
    contactEmail: 'dean@aiims.edu',
    contactPhone: '+91-11-26588500',
    infrastructure: [
      'Advanced patient care units',
      'Research labs',
      'Medical library',
      'Hostels',
      'Sports facilities',
    ],
    placements: {
      averageSalary: '₹ 15 LPA (Post-MBBS, if applicable)',
      highestSalary: 'N/A (Doctors typically pursue higher studies/practice)',
      companies: ['AIIMS (internal residency)', 'Various Hospitals'],
      placementRate: '100% (for residency/higher studies)',
    },
  },
  {
    id: 'srm-chennai',
    name: 'SRM Institute of Science and Technology',
    hindiName: 'एसआरएम विज्ञान और प्रौद्योगिकी संस्थान',
    logo: 'https://placehold.co/60x60/EF4444/ffffff?text=SRM',
    location: 'Chennai, Tamil Nadu',
    career: 'Engineering',
    state: 'Tamil Nadu',
    minMarksGeneral: 70,
    type: 'Private',
    hostel: true,
    rating: 4,
    applyLink: 'https://www.srmist.edu.in/',
    description: 'SRM Institute of Science and Technology is a deemed university in Chennai, known for its diverse engineering and medical programs, large campus, and good industry connections.',
    hindiDescription: 'एसआरएम विज्ञान और प्रौद्योगिकी संस्थान चेन्नई में एक डीम्ड विश्वविद्यालय है, जो अपने विविध इंजीनियरिंग और चिकित्सा कार्यक्रमों, बड़े परिसर और अच्छे उद्योग कनेक्शन के लिए जाना जाता है।',
    acceptedExams: [
      {
        examName: 'SRMJEE',
        cutoffs: [
          { category: 'General', cutoffRank: 10000 },
        ],
      },
      {
        examName: 'JEE Main',
        cutoffs: [
          { category: 'General', cutoffRank: 100000 },
        ],
      },
    ],
    fees: {
      total: '₹ 12,00,000 - ₹ 16,00,000',
      perYear: '₹ 3,00,000 - ₹ 4,00,000',
      details: 'Fees vary significantly by program and specialization.',
    },
    courses: [
      { name: 'B.Tech Computer Science', duration: '4 years' },
      { name: 'B.Tech Electronics & Communication', duration: '4 years' },
    ],
    contactEmail: 'admissions@srmist.edu.in',
    contactPhone: '+91-44-27455510',
    infrastructure: [
      'Modern classrooms',
      'Well-equipped labs',
      'Central library',
      'Sports facilities',
      'Multiple food courts',
    ],
    placements: {
      averageSalary: '₹ 4.5 LPA',
      highestSalary: '₹ 40 LPA',
      companies: ['TCS', 'Wipro', 'Infosys', 'Cognizant'],
      placementRate: '90%',
    },
  },
  {
    id: 'bits-pilani',
    name: 'BITS Pilani',
    hindiName: 'बिट्स पिलानी',
    logo: 'https://placehold.co/60x60/F59E0B/ffffff?text=BITS',
    location: 'Pilani, Rajasthan',
    career: 'Engineering',
    state: 'Rajasthan',
    minMarksGeneral: 85,
    type: 'Private',
    hostel: true,
    rating: 5,
    applyLink: 'https://www.bits-pilani.ac.in/',
    description: 'Birla Institute of Technology and Science, Pilani is a premier private engineering institute known for its rigorous academics, flexible curriculum, and strong alumni network.',
    hindiDescription: 'बिरला इंस्टीट्यूट ऑफ टेक्नोलॉजी एंड साइंस, पिलानी एक प्रमुख निजी इंजीनियरिंग संस्थान है जो अपनी कठोर शिक्षा, लचीले पाठ्यक्रम और मजबूत पूर्व छात्र नेटवर्क के लिए जाना जाता है।',
    acceptedExams: [
      {
        examName: 'BITSAT',
        cutoffs: [
          { category: 'General', cutoffScore: 300 }, // Mock score
        ],
      },
    ],
    fees: {
      total: '₹ 18,00,000 - ₹ 22,00,000',
      perYear: '₹ 4,50,000 - ₹ 5,50,000',
      details: 'Includes tuition and other institutional charges.',
    },
    courses: [
      { name: 'B.E. Computer Science', duration: '4 years' },
      { name: 'B.E. Electronics & Instrumentation', duration: '4 years' },
    ],
    contactEmail: 'admn@pilani.bits-pilani.ac.in',
    contactPhone: '+91-1596-245073',
    infrastructure: [
      'Modern labs',
      'Digital library',
      'Sports complex',
      'Student activity centers',
      'Hostel facilities',
    ],
    placements: {
      averageSalary: '₹ 18 LPA',
      highestSalary: '₹ 80 LPA',
      companies: ['Goldman Sachs', 'Oracle', 'Qualcomm', 'Deloitte'],
      placementRate: '92%',
    },
  },
  {
    id: 'manipal-mahe',
    name: 'Manipal Academy of Higher Education (MAHE)',
    hindiName: 'मणिपाल उच्च शिक्षा अकादमी (एमएएचई)',
    logo: 'https://placehold.co/60x60/3B82F6/ffffff?text=MAHE',
    location: 'Manipal, Karnataka',
    career: 'Medical',
    state: 'Karnataka',
    minMarksGeneral: 80,
    type: 'Private',
    hostel: true,
    rating: 4.5,
    applyLink: 'https://manipal.edu/',
    description: 'MAHE is a leading private university offering a wide range of programs in health sciences, engineering, management, and humanities. It is known for its international collaborations and campus infrastructure.',
    hindiDescription: 'एमएएचई एक प्रमुख निजी विश्वविद्यालय है जो स्वास्थ्य विज्ञान, इंजीनियरिंग, प्रबंधन और मानविकी में कार्यक्रमों की एक विस्तृत श्रृंखला प्रदान करता है। यह अपने अंतरराष्ट्रीय सहयोग और परिसर के बुनियादी ढांचे के लिए जाना जाता है।',
    acceptedExams: [
      {
        examName: 'NEET UG',
        cutoffs: [
          { category: 'General', cutoffRank: 50000 },
        ],
      },
      {
        examName: 'MET', // Manipal Entrance Test
        cutoffs: [
          { category: 'General', cutoffScore: 150 }, // Mock score
        ],
      },
    ],
    fees: {
      total: '₹ 60,00,000 - ₹ 70,00,000 (MBBS)',
      perYear: '₹ 12,00,000 - ₹ 14,00,000 (MBBS)',
      details: 'Fees vary significantly by program. Medical courses are generally higher.',
    },
    courses: [
      { name: 'MBBS', duration: '5.5 years' },
      { name: 'B.Tech Computer Science', duration: '4 years' },
    ],
    contactEmail: 'admissions@manipal.edu',
    contactPhone: '+91-9243777733',
    infrastructure: [
      'Teaching hospitals',
      'Simulation labs',
      'Research centers',
      'Sports facilities',
      'Hostels',
    ],
    placements: {
      averageSalary: '₹ 6 LPA (for engineering)',
      highestSalary: '₹ 25 LPA (for engineering)',
      companies: ['Siemens Healthineers', 'Infosys', 'TCS'],
      placementRate: '85%',
    },
  },
  {
    id: 'vit-vellore',
    name: 'Vellore Institute of Technology (VIT Vellore)',
    hindiName: 'वेल्लोर प्रौद्योगिकी संस्थान (वीआईटी वेल्लोर)',
    logo: 'https://placehold.co/60x60/6D28D9/ffffff?text=VIT',
    location: 'Vellore, Tamil Nadu',
    career: 'Engineering',
    state: 'Tamil Nadu',
    minMarksGeneral: 75,
    type: 'Private',
    hostel: true,
    rating: 4.5,
    applyLink: 'https://vit.ac.in/',
    description: 'VIT Vellore is a popular private engineering institute known for its diverse student body, good infrastructure, and decent placements. It offers a wide range of engineering programs.',
    hindiDescription: 'वीआईटी वेल्लोर एक लोकप्रिय निजी इंजीनियरिंग संस्थान है जो अपने विविध छात्र समुदाय, अच्छे बुनियादी ढांचे और अच्छे प्लेसमेंट के लिए जाना जाता है। यह इंजीनियरिंग कार्यक्रमों की एक विस्तृत श्रृंखला प्रदान करता है।',
    acceptedExams: [
      {
        examName: 'VITEEE',
        cutoffs: [
          { category: 'General', cutoffRank: 15000 },
        ],
      },
      {
        examName: 'JEE Main',
        cutoffs: [
          { category: 'General', cutoffRank: 120000 },
        ],
      },
    ],
    fees: {
      total: '₹ 7,00,000 - ₹ 10,00,000',
      perYear: '₹ 1,75,000 - ₹ 2,50,000',
      details: 'Fees vary by program and category.',
    },
    courses: [
      { name: 'B.Tech Computer Science', duration: '4 years' },
      { name: 'B.Tech Mechanical Engineering', duration: '4 years' },
    ],
    contactEmail: 'admissions@vit.ac.in',
    contactPhone: '+91-416-2243091',
    infrastructure: [
      'Modern campus',
      'Research centers',
      'Sports facilities',
      'Hostels',
      'Food courts',
    ],
    placements: {
      averageSalary: '₹ 8 LPA',
      highestSalary: '₹ 60 LPA',
      companies: ['Infosys', 'Wipro', 'Cognizant', 'Accenture'],
      placementRate: '90%',
    },
  },
  {
    id: 'jipmer-puducherry',
    name: 'JIPMER Puducherry',
    hindiName: 'जिपमर पुडुचेरी',
    logo: 'https://placehold.co/60x60/9D174D/ffffff?text=JIP',
    location: 'Puducherry',
    career: 'Medical',
    state: 'Puducherry',
    minMarksGeneral: 97,
    type: 'Govt',
    hostel: true,
    rating: 4.8,
    applyLink: 'https://www.jipmer.edu.in/',
    description: 'Jawaharlal Institute of Postgraduate Medical Education and Research (JIPMER) is a premier medical institution in India, known for its quality medical education, patient care, and research. It is an institute of national importance.',
    hindiDescription: 'जवाहरलाल इंस्टीट्यूट ऑफ पोस्टग्रेजुएट मेडिकल एजुकेशन एंड रिसर्च (जिपमर) भारत में एक प्रमुख चिकित्सा संस्थान है, जो अपनी गुणवत्तापूर्ण चिकित्सा शिक्षा, रोगी देखभाल और अनुसंधान के लिए जाना जाता है। यह राष्ट्रीय महत्व का संस्थान है।',
    acceptedExams: [
      {
        examName: 'NEET UG',
        cutoffs: [
          { category: 'General', cutoffRank: 200 },
          { category: 'OBC', cutoffRank: 600 },
          { category: 'SC', cutoffRank: 1500 },
          { category: 'ST', cutoffRank: 2500 },
        ],
      },
    ],
    fees: {
      total: '₹ 15,000 - ₹ 60,000',
      perYear: '₹ 3,000 - ₹ 12,000',
      details: 'Very low subsidized fees for medical courses.',
    },
    courses: [
      { name: 'MBBS', duration: '5.5 years' },
      { name: 'B.Sc. Allied Health Sciences', duration: '4 years' },
    ],
    contactEmail: 'academic@jipmer.edu.in',
    contactPhone: '+91-413-2298288',
    infrastructure: [
      'Teaching hospital',
      'Research labs',
      'Central library',
      'Hostel facilities',
      'Sports complex',
    ],
    placements: {
      averageSalary: 'N/A (Primarily for higher studies/residency)',
      highestSalary: 'N/A',
      companies: ['JIPMER (internal residency)', 'Government Hospitals'],
      placementRate: '100% (for residency/higher studies)',
    },
  },
];

const API_BASE_URL = 'http://localhost:4000'; // Define your API base URL

function CollegeDetailPage({ navigateTo, collegeId, quizLanguage }) {
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCollegeDetails = async () => {
      if (!collegeId) {
        setError('College ID is missing.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // Fetch college details from the backend
        const response = await fetch(`${API_BASE_URL}/api/colleges/${collegeId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch college details');
        }
        const data = await response.json();
        setCollege(data);
      } catch (err) {
        console.error('Error fetching college details:', err);
        setError(err.message || 'Error loading college details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCollegeDetails();
  }, [collegeId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="text-center text-lg font-semibold text-blue-600">
          {quizLanguage === 'hindi' ? 'कॉलेज विवरण लोड हो रहा है...' : 'Loading college details...'}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
        <div className="text-center text-red-600 font-semibold p-6 bg-white rounded-lg shadow-md">
          <p>{quizLanguage === 'hindi' ? 'त्रुटि: ' : 'Error: '} {error}</p>
          <button
            onClick={() => navigateTo('collegeFinder')}
            className="mt-4 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            {quizLanguage === 'hindi' ? 'कॉलेज फाइंडर पर वापस जाएं' : 'Back to College Finder'}
          </button>
        </div>
      </div>
    );
  }

  if (!college) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
        <div className="text-center text-gray-600 font-semibold p-6 bg-white rounded-lg shadow-md">
          <p>{quizLanguage === 'hindi' ? 'कॉलेज नहीं मिला।' : 'College not found.'}</p>
          <button
            onClick={() => navigateTo('collegeFinder')}
            className="mt-4 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            {quizLanguage === 'hindi' ? 'कॉलेज फाइंडर पर वापस जाएं' : 'Back to College Finder'}
          </button>
        </div>
      </div>
    );
  }

  const currentCollegeName = quizLanguage === 'hindi' ? college.hindiName : college.name;
  const currentDescription = quizLanguage === 'hindi' ? college.hindiDescription : college.description;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8 font-inter">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Back Button */}
        <div className="p-4">
          <button
            onClick={() => navigateTo('collegeFinder')}
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200 font-medium"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            {quizLanguage === 'hindi' ? 'सभी कॉलेज पर वापस जाएं' : 'Back to All Colleges'}
          </button>
        </div>

        {/* College Header */}
        <div className="relative p-6 sm:p-8 bg-blue-600 text-white flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
          {college.logo && (
            <img
              src={college.logo}
              alt={`${currentCollegeName} Logo`}
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-md flex-shrink-0"
              onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/60x60/3b82f6/ffffff?text=${currentCollegeName.split(' ').map(n => n[0]).join('')}`; }}
            />
          )}
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 leading-tight">{currentCollegeName}</h1>
            <p className="text-blue-100 text-lg sm:text-xl flex items-center justify-center sm:justify-start">
              <MapPinIcon className="h-6 w-6 mr-2 text-blue-200" /> {college.location}
            </p>
            <div className="flex items-center justify-center sm:justify-start mt-2">
              <StarIcon className="h-5 w-5 text-yellow-400 mr-1" />
              <span className="text-lg font-semibold">{college.rating} / 5</span>
            </div>
          </div>
        </div>

        {/* College Details Section */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Overview */}
          <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-100">
            <h2 className="text-2xl font-bold text-blue-800 mb-4 flex items-center">
              <LightBulbIcon className="h-7 w-7 mr-3 text-blue-600" /> {quizLanguage === 'hindi' ? 'अवलोकन' : 'Overview'}
            </h2>
            <p className="text-gray-700 leading-relaxed text-base">{currentDescription}</p>
          </div>

          {/* Key Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-green-50 p-6 rounded-lg shadow-sm border border-green-100">
              <h3 className="text-xl font-bold text-green-800 mb-3 flex items-center">
                <AcademicCapIconSolid className="h-6 w-6 mr-2 text-green-600" /> {quizLanguage === 'hindi' ? 'करियर स्ट्रीम' : 'Career Stream'}
              </h3>
              <p className="text-gray-700 text-base">{college.career}</p>
            </div>
            <div className="bg-yellow-50 p-6 rounded-lg shadow-sm border border-yellow-100">
              <h3 className="text-xl font-bold text-yellow-800 mb-3 flex items-center">
                <BuildingOfficeIcon className="h-6 w-6 mr-2 text-yellow-600" /> {quizLanguage === 'hindi' ? 'प्रकार' : 'Type'}
              </h3>
              <p className="text-gray-700 text-base">{college.type}</p>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg shadow-sm border border-purple-100">
              <h3 className="text-xl font-bold text-purple-800 mb-3 flex items-center">
                {/* HomeIcon is not imported, replacing with BuildingOfficeIcon as a placeholder */}
                <BuildingOfficeIcon className="h-6 w-6 mr-2 text-purple-600" /> {quizLanguage === 'hindi' ? 'छात्रावास' : 'Hostel'}
              </h3>
              <p className="text-gray-700 text-base">{college.hostel ? (quizLanguage === 'hindi' ? 'हाँ' : 'Yes') : (quizLanguage === 'hindi' ? 'नहीं' : 'No')}</p>
            </div>
            <div className="bg-red-50 p-6 rounded-lg shadow-sm border border-red-100">
              <h3 className="text-xl font-bold text-red-800 mb-3 flex items-center">
                <MapPinIcon className="h-6 w-6 mr-2 text-red-600" /> {quizLanguage === 'hindi' ? 'राज्य' : 'State'}
              </h3>
              <p className="text-gray-700 text-base">{college.state}</p>
            </div>
          </div>

          {/* Accepted Exams & Cutoffs */}
          {college.acceptedExams && college.acceptedExams.length > 0 && (
            <div className="bg-indigo-50 p-6 rounded-lg shadow-sm border border-indigo-100">
              <h2 className="text-2xl font-bold text-indigo-800 mb-4 flex items-center">
                <ChartBarIcon className="h-7 w-7 mr-3 text-indigo-600" /> {quizLanguage === 'hindi' ? 'स्वीकृत परीक्षाएँ और कटऑफ' : 'Accepted Exams & Cutoffs'}
              </h2>
              <div className="space-y-4">
                {college.acceptedExams.map((exam, index) => (
                  <div key={index} className="bg-indigo-100 p-4 rounded-md border border-indigo-200">
                    <h3 className="text-xl font-semibold text-indigo-700 mb-2">{exam.examName}</h3>
                    {exam.cutoffs && exam.cutoffs.length > 0 ? (
                      <ul className="list-disc pl-5 text-gray-700">
                        {exam.cutoffs.map((cutoff, idx) => (
                          <li key={idx}>
                            <strong>{cutoff.category}:</strong> {cutoff.cutoffRank ? `${quizLanguage === 'hindi' ? 'रैंक' : 'Rank'} ${cutoff.cutoffRank}` : ''}
                            {cutoff.cutoffScore ? `${quizLanguage === 'hindi' ? 'स्कोर' : 'Score'} ${cutoff.cutoffScore}` : ''}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-600">{quizLanguage === 'hindi' ? 'कोई कटऑफ डेटा उपलब्ध नहीं है।' : 'No cutoff data available.'}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fees Structure */}
          {college.fees && (
            <div className="bg-orange-50 p-6 rounded-lg shadow-sm border border-orange-100">
              <h2 className="text-2xl font-bold text-orange-800 mb-4 flex items-center">
                <CurrencyDollarIcon className="h-7 w-7 mr-3 text-orange-600" /> {quizLanguage === 'hindi' ? 'शुल्क संरचना' : 'Fees Structure'}
              </h2>
              <p className="text-gray-700 text-base mb-2">
                <strong>{quizLanguage === 'hindi' ? 'कुल शुल्क:' : 'Total Fees:'}</strong> {college.fees.total || (quizLanguage === 'hindi' ? 'उपलब्ध नहीं' : 'N/A')}
              </p>
              <p className="text-gray-700 text-base mb-2">
                <strong>{quizLanguage === 'hindi' ? 'प्रति वर्ष:' : 'Per Year:'}</strong> {college.fees.perYear || (quizLanguage === 'hindi' ? 'उपलब्ध नहीं' : 'N/A')}
              </p>
              {college.fees.details && (
                <p className="text-gray-600 text-sm italic">{college.fees.details}</p>
              )}
            </div>
          )}

          {/* Courses Offered */}
          {college.courses && college.courses.length > 0 && (
            <div className="bg-cyan-50 p-6 rounded-lg shadow-sm border border-cyan-100">
              <h2 className="text-2xl font-bold text-cyan-800 mb-4 flex items-center">
                <AcademicCapIcon className="h-7 w-7 mr-3 text-cyan-600" /> {quizLanguage === 'hindi' ? 'प्रस्तावित पाठ्यक्रम' : 'Courses Offered'}
              </h2>
              <ul className="list-disc pl-5 text-gray-700 space-y-2">
                {college.courses.map((course, index) => (
                  <li key={index} className="text-base">
                    <strong>{course.name}</strong> ({course.duration})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Infrastructure */}
          {college.infrastructure && college.infrastructure.length > 0 && (
            <div className="bg-teal-50 p-6 rounded-lg shadow-sm border border-teal-100">
              <h2 className="text-2xl font-bold text-teal-800 mb-4 flex items-center">
                <BuildingOfficeIcon className="h-7 w-7 mr-3 text-teal-600" /> {quizLanguage === 'hindi' ? 'बुनियादी ढांचा' : 'Infrastructure'}
              </h2>
              <ul className="list-disc pl-5 text-gray-700 space-y-2">
                {college.infrastructure.map((item, index) => (
                  <li key={index} className="text-base">{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Placements */}
          {college.placements && (
            <div className="bg-rose-50 p-6 rounded-lg shadow-sm border border-rose-100">
              <h2 className="text-2xl font-bold text-rose-800 mb-4 flex items-center">
                <ChartBarIcon className="h-7 w-7 mr-3 text-rose-600" /> {quizLanguage === 'hindi' ? 'प्लेसमेंट' : 'Placements'}
              </h2>
              <p className="text-gray-700 text-base mb-2">
                <strong>{quizLanguage === 'hindi' ? 'औसत वेतन:' : 'Average Salary:'}</strong> {college.placements.averageSalary || (quizLanguage === 'hindi' ? 'उपलब्ध नहीं' : 'N/A')}
              </p>
              <p className="text-gray-700 text-base mb-2">
                <strong>{quizLanguage === 'hindi' ? 'उच्चतम वेतन:' : 'Highest Salary:'}</strong> {college.placements.highestSalary || (quizLanguage === 'hindi' ? 'उपलब्ध नहीं' : 'N/A')}
              </p>
              {college.placements.placementRate && (
                <p className="text-gray-700 text-base mb-2">
                  <strong>{quizLanguage === 'hindi' ? 'प्लेसमेंट दर:' : 'Placement Rate:'}</strong> {college.placements.placementRate}
                </p>
              )}
              {college.placements.companies && college.placements.companies.length > 0 && (
                <p className="text-gray-700 text-base">
                  <strong>{quizLanguage === 'hindi' ? 'शीर्ष कंपनियाँ:' : 'Top Companies:'}</strong> {college.placements.companies.join(', ')}
                </p>
              )}
            </div>
          )}

          {/* Contact & Apply */}
          <div className="bg-gray-50 p-6 rounded-lg shadow-sm border border-gray-100 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{quizLanguage === 'hindi' ? 'संपर्क और आवेदन करें' : 'Contact & Apply'}</h2>
            <div className="flex flex-wrap justify-center gap-4">
              {college.applyLink && (
                <a href={college.applyLink} target="_blank" rel="noopener noreferrer" className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200">
                  <GlobeAltIcon className="h-5 w-5 mr-2" /> {quizLanguage === 'hindi' ? 'कॉलेज वेबसाइट' : 'College Website'}
                </a>
              )}
              {college.contactEmail && (
                <a href={`mailto:${college.contactEmail}`} className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors duration-200">
                  <EnvelopeIcon className="h-5 w-5 mr-2" /> {college.contactEmail}
                </a>
              )}
              {college.contactPhone && (
                <a href={`tel:${college.contactPhone}`} className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors duration-200">
                  <PhoneIcon className="h-5 w-5 mr-2" /> {college.contactPhone}
                </a>
              )}
              {college.applyLink && ( // Re-adding apply now button here for prominence
                <a href={college.applyLink} target="_blank" rel="noopener noreferrer" className="flex items-center px-4 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors duration-200">
                  <AcademicCapIcon className="h-5 w-5 mr-2" /> {quizLanguage === 'hindi' ? 'अभी आवेदन करें' : 'Apply Now'}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 text-center p-6 bg-gray-100 border-t border-gray-200">
          <button
            onClick={() => navigateTo('collegeFinder')}
            className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200 flex items-center justify-center mx-auto"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            {quizLanguage === 'hindi' ? 'कॉलेज फाइंडर पर वापस जाएं' : 'Back to College Finder'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CollegeDetailPage;
