import React, { useState, useEffect } from 'react';
import { 
  Briefcase, DollarSign, MapPin, Tag, FileText, 
  Users, Clock, Hash, Link as LinkIcon, Save, Phone, Mail 
} from 'lucide-react';

// Enhanced InputField with validation feedback
const InputField = ({ 
  label, name, type = 'text', value, onChange, 
  placeholder, required = false, icon: Icon, className = '',
  error = null
}) => (
  <div className={className}>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {Icon && <Icon size={16} className="inline-block mr-2 text-gray-500" />}
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <input
      type={type}
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className={`w-full px-4 py-2 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all duration-200`}
    />
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);

// Enhanced TextAreaField with validation feedback
const TextAreaField = ({ 
  label, name, value, onChange, placeholder, 
  required = false, rows = 4, icon: Icon, className = '',
  error = null
}) => (
  <div className={className}>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {Icon && <Icon size={16} className="inline-block mr-2 text-gray-500" />}
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <textarea
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      rows={rows}
      className={`w-full px-4 py-2 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all duration-200`}
    ></textarea>
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);

// Enhanced SelectField with validation feedback
const SelectField = ({ 
  label, name, value, onChange, options, 
  placeholder, required = false, icon: Icon, className = '',
  error = null
}) => (
  <div className={className}>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {Icon && <Icon size={16} className="inline-block mr-2 text-gray-500" />}
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className={`w-full px-4 py-2 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white`}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map(option => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
    {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
  </div>
);

const PostJobPage = ({ navigateTo }) => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    description: '',
    location: '',
    salaryRange: '',
    employmentType: '',
    experienceLevel: '',
    skillsRequired: '',
    responsibilities: '',
    applicationDeadline: '',
    vacancies: '1',
    companyWebsite: '',
    contactEmail: '',
    hrMobileNumber: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const API_BASE_URL = 'http://localhost:4000'; // *** NEW CODE ADDED HERE ***

  // Validate form fields
  const validateField = (name, value) => {
    let error = '';
    
    if (!value && ['jobTitle', 'description', 'location', 'employmentType', 
                   'experienceLevel', 'applicationDeadline', 'contactEmail', 
                   'hrMobileNumber'].includes(name)) {
      error = 'This field is required';
    } else if (name === 'contactEmail' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error = 'Please enter a valid email address';
    } else if (name === 'hrMobileNumber' && value && !/^[0-9]{10,15}$/.test(value)) {
      error = 'Please enter a valid phone number (10-15 digits)';
    } else if (name === 'companyWebsite' && value && 
               !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(value)) {
      error = 'Please enter a valid website URL';
    } else if (name === 'applicationDeadline' && value && new Date(value) <= new Date()) {
      error = 'Deadline must be in the future';
    } else if (name === 'vacancies' && value && (isNaN(value) || value < 1 || value > 1000)) {
      error = 'Please enter a number between 1 and 1000';
    }
    
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Validate the changed field
    const error = validateField(name, value);
    setFieldErrors(prev => ({
      ...prev,
      [name]: error
    }));
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;
    
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        errors[key] = error;
        isValid = false;
      }
    });
    
    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');
    
    if (!validateForm()) {
      setLoading(false);
      setError('Please fix the errors in the form');
      return;
    }

    const token = localStorage.getItem('employerToken');
    if (!token) {
      setError('Authentication required. Please log in.');
      setLoading(false);
      navigateTo('employerLogin');
      return;
    }

    try {
      // Prepare the data for submission
      const submissionData = {
        ...formData,
        skillsRequired: formData.skillsRequired.split(',').map(s => s.trim()),
        responsibilities: formData.responsibilities.split(',').map(r => r.trim())
      };

      const response = await fetch(`${API_BASE_URL}/api/employer/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle field-specific errors from the server
        if (data.errors) {
          setFieldErrors(data.errors);
          throw new Error('Please fix the highlighted errors');
        }
        throw new Error(data.message || 'Failed to post job.');
      }

      // *** NEW CODE ADDED HERE: Create the Team Hub channel after successful job posting ***
      try {
        const slugify = (text) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
        const channelName = `#job-${slugify(formData.jobTitle)}`;
        
        await fetch(`${API_BASE_URL}/api/employer/hub/channels`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
                jobId: data.jobId,
                channelName: channelName,
                teamMemberIds: [] // Initially empty, members can be added later
            }),
        });
        console.log(`Team Hub channel '${channelName}' created successfully.`);
      } catch (channelError) {
        console.error('Background Error: Failed to create Team Hub channel:', channelError);
        // We do not show this error to the user, as the primary action (job posting) was successful.
      }
      // *** END OF NEW CODE ***

      setSuccessMessage('Job posted successfully! It is pending review by an admin.');
      // Reset form
      setFormData({
        jobTitle: '',
        description: '',
        location: '',
        salaryRange: '',
        employmentType: '',
        experienceLevel: '',
        skillsRequired: '',
        responsibilities: '',
        applicationDeadline: '',
        vacancies: '1',
        companyWebsite: '',
        contactEmail: '',
        hrMobileNumber: '',
      });
      setFieldErrors({});

    } catch (err) {
      setError(err.message);
      console.error('Error posting job:', err);
    } finally {
      setLoading(false);
    }
  };

  // Set minimum date for deadline (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center space-x-3 mb-6 pb-4 border-b border-gray-200">
        <Briefcase size={28} className="text-blue-600" />
        <span>Post a New Job</span>
      </h2>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
          <strong className="font-bold">Success!</strong>
          <span className="block sm:inline ml-2">{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField 
            label="Job Title" 
            name="jobTitle" 
            value={formData.jobTitle} 
            onChange={handleChange} 
            placeholder="e.g., Software Engineer" 
            required 
            icon={Briefcase}
            error={fieldErrors.jobTitle}
          />
          <InputField 
            label="Location" 
            name="location" 
            value={formData.location} 
            onChange={handleChange} 
            placeholder="e.g., Bengaluru, India (Remote options)" 
            required 
            icon={MapPin}
            error={fieldErrors.location}
          />
          <InputField 
            label="Salary Range (Annual)" 
            name="salaryRange" 
            value={formData.salaryRange} 
            onChange={handleChange} 
            placeholder="e.g., ₹8L - ₹12L" 
            icon={DollarSign}
            error={fieldErrors.salaryRange}
          />
          <SelectField
            label="Employment Type"
            name="employmentType"
            value={formData.employmentType}
            onChange={handleChange}
            options={['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']}
            placeholder="Select Employment Type"
            required
            icon={Tag}
            error={fieldErrors.employmentType}
          />
          <SelectField
            label="Experience Level"
            name="experienceLevel"
            value={formData.experienceLevel}
            onChange={handleChange}
            options={['Entry-level', 'Associate', 'Mid-level', 'Senior-level', 'Director', 'Executive']}
            placeholder="Select Experience Level"
            required
            icon={Users}
            error={fieldErrors.experienceLevel}
          />
          <InputField 
            label="Application Deadline" 
            name="applicationDeadline" 
            type="date" 
            value={formData.applicationDeadline} 
            onChange={handleChange} 
            min={today}
            required 
            icon={Clock}
            error={fieldErrors.applicationDeadline}
          />
          <InputField 
            label="Number of Vacancies" 
            name="vacancies" 
            type="number" 
            value={formData.vacancies} 
            onChange={handleChange} 
            placeholder="e.g., 5" 
            min="1"
            max="1000"
            icon={Hash}
            error={fieldErrors.vacancies}
          />
          <InputField 
            label="Company Website (Optional)" 
            name="companyWebsite" 
            type="url" 
            value={formData.companyWebsite} 
            onChange={handleChange} 
            placeholder="https://yourcompany.com" 
            icon={LinkIcon}
            error={fieldErrors.companyWebsite}
          />
          <InputField 
            label="Contact Email for Applicants" 
            name="contactEmail" 
            type="email" 
            value={formData.contactEmail} 
            onChange={handleChange} 
            placeholder="hr@yourcompany.com" 
            required 
            icon={Mail}
            error={fieldErrors.contactEmail}
          />
          <InputField 
            label="HR Mobile Number" 
            name="hrMobileNumber" 
            type="tel"
            value={formData.hrMobileNumber} 
            onChange={handleChange} 
            placeholder="e.g., 9876543210" 
            required 
            icon={Phone}
            error={fieldErrors.hrMobileNumber}
          />
        </div>

        <TextAreaField 
          label="Job Description" 
          name="description" 
          value={formData.description} 
          onChange={handleChange} 
          placeholder="Provide a detailed description of the job role..." 
          required 
          rows={6} 
          icon={FileText}
          error={fieldErrors.description}
        />
        <TextAreaField 
          label="Skills Required (Comma-separated)" 
          name="skillsRequired" 
          value={formData.skillsRequired} 
          onChange={handleChange} 
          placeholder="e.g., React, Node.js, MongoDB, AWS" 
          rows={3} 
          icon={Tag}
          error={fieldErrors.skillsRequired}
        />
        <TextAreaField 
          label="Key Responsibilities (Comma-separated)" 
          name="responsibilities" 
          value={formData.responsibilities} 
          onChange={handleChange} 
          placeholder="e.g., Develop new features, Maintain existing code, Collaborate with team" 
          rows={3} 
          icon={FileText}
          error={fieldErrors.responsibilities}
        />

        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300 transition-colors duration-200 flex items-center space-x-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Posting...</span>
              </>
            ) : (
              <>
                <Save size={20} />
                <span>Post Job</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJobPage;