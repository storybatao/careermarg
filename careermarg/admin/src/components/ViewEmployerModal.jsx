import React, { useState, useEffect } from 'react';

const DetailRow = ({ label, value }) => (
    <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value || 'Not Provided'}</dd>
    </div>
);

const ViewEmployerModal = ({ employerId, onClose }) => {
    const [employer, setEmployer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEmployerDetails = async () => {
            if (!employerId) return;
            setLoading(true);
            setError('');
            const token = localStorage.getItem('adminToken');

            try {
                const response = await fetch(`http://localhost:4000/api/admin/employers/${employerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch employer details.');
                }
                const data = await response.json();
                setEmployer(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEmployerDetails();
    }, [employerId]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-2xl p-6 bg-white rounded-lg shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b">
                    <h2 className="text-xl font-bold">Employer Details</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>
                <div className="mt-4">
                    {loading && <p>Loading details...</p>}
                    {error && <p className="text-red-500">{error}</p>}
                    {employer && (
                        <dl>
                            <DetailRow label="Company Name" value={employer.companyName} />
                            <DetailRow label="Contact Email" value={employer.email} />
                            <DetailRow label="Mobile Number" value={employer.mobileNumber} />
                            <DetailRow label="Company Website" value={employer.companyWebsite} />
                            <DetailRow label="Status" value={employer.status} />
                            <DetailRow label="Registered On" value={new Date(employer.createdAt).toLocaleString()} />
                            <div className="py-2">
                                <dt className="text-sm font-medium text-gray-500">Description</dt>
                                <dd className="mt-1 text-sm text-gray-900">{employer.companyDescription || 'Not Provided'}</dd>
                            </div>
                        </dl>
                    )}
                </div>
                <div className="flex justify-end pt-4 mt-4 border-t">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewEmployerModal;

