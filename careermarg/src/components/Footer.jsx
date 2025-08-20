import React from 'react';

// Footer component for consistent site navigation and information
function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-10 mt-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* About Section */}
        <div>
          <h3 className="text-xl font-semibold mb-4 text-blue-300">CareerMarg</h3>
          <p className="text-gray-300 text-sm">
            Apna Perfect Career Discover Karo. Ek chhoti si quiz lo, aur career ka clear rasta pao – sab Hindi me.
            Your trusted partner for career guidance in India.
          </p>
        </div>

        {/* Quick Links Section */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-blue-300">Quick Links</h3>
          <ul className="space-y-2">
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Home</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">About Us</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Contact</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Privacy Policy</a></li>
          </ul>
        </div>

        {/* Tools Section */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-blue-300">Our Tools</h3>
          <ul className="space-y-2">
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Career Quiz</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Resume Builder</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">SOP Generator</a></li>
            <li><a href="#" className="text-gray-300 hover:text-blue-400 text-sm transition-colors duration-200">Scholarship Finder</a></li>
          </ul>
        </div>

        {/* Contact Section */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-blue-300">Contact Us</h3>
          <p className="text-gray-300 text-sm">
            Email: info@careermarg.com<br />
            Phone: +91 98765 43210<br />
            Address: Kanpur, Uttar Pradesh, India
          </p>
          <div className="flex space-x-4 mt-4">
            {/* Social Media Icons (Placeholder) */}
            <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              <i className="fab fa-facebook-f"></i> {/* Placeholder for Font Awesome icon */}
              <img src="https://placehold.co/24x24/ffffff/000000?text=FB" alt="Facebook" className="inline-block h-6 w-6 rounded-full" />
            </a>
            <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              <i className="fab fa-twitter"></i> {/* Placeholder for Font Awesome icon */}
              <img src="https://placehold.co/24x24/ffffff/000000?text=TW" alt="Twitter" className="inline-block h-6 w-6 rounded-full" />
            </a>
            <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              <i className="fab fa-linkedin-in"></i> {/* Placeholder for Font Awesome icon */}
              <img src="https://placehold.co/24x24/ffffff/000000?text=LI" alt="LinkedIn" className="inline-block h-6 w-6 rounded-full" />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} CareerMarg. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
