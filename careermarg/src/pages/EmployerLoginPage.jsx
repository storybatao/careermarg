import React, { useState } from 'react';

const EmployerLoginPage = ({ navigateTo }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // This request goes to your admin backend on port 4000
            const response = await fetch('http://localhost:4000/api/public/employer/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }
            
            // On successful login, store the employer's token
            localStorage.setItem('employerToken', data.token);
            
            // This is the crucial line: Navigate to the employer dashboard instead of showing an alert
            navigateTo('employerDashboard'); 

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-800">Employer Portal</h1>
                    <p className="mt-2 text-gray-600">Log in to manage your company profile and job postings.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <InputField label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
                    <InputField label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required />

                    {error && <p className="text-sm text-center text-red-600">{error}</p>}

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300"
                        >
                            {loading ? 'Logging In...' : 'Log In'}
                        </button>
                    </div>
                    <div className="text-sm text-center">
                        <a href="#" onClick={() => navigateTo('employerRegister')} className="font-medium text-blue-600 hover:text-blue-500">
                            Don't have an account? Register here.
                        </a>
                    </div>
                </form>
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

export default EmployerLoginPage;
