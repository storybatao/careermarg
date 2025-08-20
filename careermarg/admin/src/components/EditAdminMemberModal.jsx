import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const EditAdminMemberModal = ({ member, roles, onClose, onMemberUpdated }) => {
    const [name, setName] = useState('');
    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (member) {
            setName(member.name);
            setSelectedRoleId(member.role?._id || '');
        }
    }, [member]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`${API_BASE_URL}/api/admin/roles/team/${member._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, roleId: selectedRoleId }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to update member.');

            onMemberUpdated(data);
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const assignableRoles = roles.filter(role => role.name !== 'Super Admin' || member.role.name === 'Super Admin');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b">
                    <h2 className="text-xl font-bold">Edit Team Member</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block mb-2 text-sm font-medium">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium">Email Address</label>
                        <input
                            type="email"
                            value={member.email}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                            disabled
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium">Assign Role</label>
                        <select
                            value={selectedRoleId}
                            onChange={(e) => setSelectedRoleId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            disabled={member.role?.name === 'Super Admin'}
                        >
                            <option value="" disabled>Select a role</option>
                            {assignableRoles.map(role => (
                                <option key={role._id} value={role._id}>{role.name}</option>
                            ))}
                        </select>
                         {member.role?.name === 'Super Admin' && <p className="text-xs text-gray-500 mt-1">The Super Admin role cannot be changed.</p>}
                    </div>
                    {error && <p className="text-sm text-red-500">{error}</p>}
                    <div className="flex justify-end pt-4 mt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md">
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditAdminMemberModal;