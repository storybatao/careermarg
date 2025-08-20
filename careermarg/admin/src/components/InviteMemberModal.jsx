import React, { useState } from 'react';

const InviteMemberModal = ({ roles, onClose, onMemberInvited }) => {
    const [name, setName] = useState(''); // *** NEW CODE ADDED HERE ***
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRoleId, setSelectedRoleId] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!name.trim() || !email.trim() || !password.trim() || !selectedRoleId) { // *** NEW CODE ADDED HERE ***
            setError('All fields are required.');
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch('http://localhost:4000/api/admin/roles/team/invite', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name, email, password, roleId: selectedRoleId }) // *** NEW CODE ADDED HERE ***
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to invite member.');
            }

            onMemberInvited(data); // Pass the new member back to the parent
            onClose(); // Close the modal

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Filter out the "Super Admin" role so it can't be assigned
    const assignableRoles = roles.filter(role => role.name !== 'Super Admin');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b">
                    <h2 className="text-xl font-bold">Invite New Team Member</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    {/* *** NEW CODE ADDED HERE: Name Input Field *** */}
                    <div>
                        <label htmlFor="name" className="block mb-2 text-sm font-medium">Full Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            placeholder="Enter member's full name"
                        />
                    </div>
                    {/* *** END OF NEW CODE *** */}
                    <div>
                        <label htmlFor="email" className="block mb-2 text-sm font-medium">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            placeholder="member@example.com"
                        />
                    </div>
                     <div>
                        <label htmlFor="password" className="block mb-2 text-sm font-medium">Temporary Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            placeholder="Enter a strong temporary password"
                        />
                    </div>
                    <div>
                        <label htmlFor="role" className="block mb-2 text-sm font-medium">Assign Role</label>
                        <select
                            id="role"
                            value={selectedRoleId}
                            onChange={(e) => setSelectedRoleId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        >
                            <option value="" disabled>Select a role</option>
                            {assignableRoles.map(role => (
                                <option key={role._id} value={role._id}>{role.name}</option>
                            ))}
                        </select>
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex justify-end pt-4 mt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300">
                            {loading ? 'Sending Invite...' : 'Send Invite'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InviteMemberModal;