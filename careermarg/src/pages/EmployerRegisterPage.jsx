import React, { useState } from 'react';

const EmployerRegisterPage = ({ navigateTo }) => {
    const [formData, setFormData] = useState({
        companyName: '',
        email: '',
        mobileNumber: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            // This request goes to your admin backend on port 4000
            const response = await fetch('http://localhost:4000/api/public/employer/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            setSuccessMessage(data.message);
            // Clear the form on success
            setFormData({ companyName: '', email: '', mobileNumber: '', password: '' });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-800">Employer Registration</h1>
                    <p className="mt-2 text-gray-600">Join our platform to find the best talent.</p>
                </div>

                {successMessage ? (
                    <div className="p-4 text-center text-green-800 bg-green-100 rounded-lg">
                        <h3 className="font-bold">Registration Successful!</h3>
                        <p>{successMessage}</p>
                        <div className="mt-4 flex justify-center space-x-4"> {/* Added flex container for buttons */}
                            <button onClick={() => navigateTo('home')} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700">
                                Back to Home
                            </button>
                            {/* NEW: Go to Login Button */}
                            <button onClick={() => navigateTo('employerLogin')} className="px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700">
                                Go to Login
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <InputField label="Company Name" name="companyName" type="text" value={formData.companyName} onChange={handleChange} required />
                        <InputField label="Official Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
                        <InputField label="Mobile Number" name="mobileNumber" type="tel" value={formData.mobileNumber} onChange={handleChange} required />
                        <InputField label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required />

                        {error && <p className="text-sm text-center text-red-600">{error}</p>}

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300"
                            >
                                {loading ? 'Registering...' : 'Register Now'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

// A helper component for consistent input fields
const InputField = ({ label, name, type, value, onChange, required }) => (
    <div>
        <label htmlFor={name} className="text-sm font-medium text-gray-700">{label}</label>
        <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full px-4 py-2 mt-2 text-base text-gray-700 bg-gray-200 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
    </div>
);

export default EmployerRegisterPage;
