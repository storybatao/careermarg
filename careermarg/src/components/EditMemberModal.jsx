import React, { useState, useEffect } from 'react';
import { User, Save } from 'lucide-react';

const EditMemberModal = ({ member, roles, onClose, onMemberUpdated }) => {
    const [selectedRole, setSelectedRole] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Pre-fill the dropdown with the member's current role
        if (member && member.role) {
            setSelectedRole(member.role._id);
        }
    }, [member]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        if (!selectedRole) {
            setError('Please select a role for the team member.');
            setLoading(false);
            return;
        }

        if (!selectedRole) {
            setError('Please select a role.');
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`http://localhost:4000/api/employer/team/${member._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ roleId: selectedRole })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to update team member.');
            }

            onMemberUpdated(data); // Pass the updated member back to the parent
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!member) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b">
                    <h2 className="text-xl font-bold flex items-center"><User className="mr-2" /> Edit Team Member</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-4">
                        <p className="text-sm"><strong>Name:</strong> {member.name}</p>
                        <p className="text-sm"><strong>Email:</strong> {member.email}</p>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="roleSelect" className="block mb-2 text-sm font-medium">Assign New Role</label>
                        <select
                            id="roleSelect"
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                            <option value="">-- Select a Role --</option>
                            {roles.map(role => (
                                <option key={role._id} value={role._id}>{role.name}</option>
                            ))}
                        </select>
                    </div>

                    {error && <p className="text-sm text-center text-red-500 mb-4">{error}</p>}

                    <div className="flex justify-end pt-4 mt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 flex items-center">
                            <Save size={16} className="mr-2" />
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditMemberModal;