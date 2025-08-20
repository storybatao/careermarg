import React, { useState, useEffect, useCallback } from 'react';
import CreateRoleModal from '../components/CreateRoleModal';
import InviteMemberModal from '../components/InviteMemberModal';
import EditMemberModal from '../components/EditMemberModal';
import { Edit, Trash2 } from 'lucide-react';

const EmployerTeamAndRoles = () => {
    const [roles, setRoles] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [editingRole, setEditingRole] = useState(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');

        try {
            const [rolesRes, teamRes] = await Promise.all([
                fetch('http://localhost:4000/api/employer/roles', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('http://localhost:4000/api/employer/team', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (!rolesRes.ok || !teamRes.ok) {
                const errorData = !rolesRes.ok ? await rolesRes.json() : await teamRes.json();
                throw new Error(errorData.message || 'Failed to fetch data.');
            }

            const rolesData = await rolesRes.json();
            const teamData = await teamRes.json();

            setRoles(rolesData);
            setTeamMembers(teamData);

        } catch (err)
        {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleRoleCreated = (newRole) => {
        setRoles(prevRoles => [...prevRoles, newRole]);
    };

    const handleRoleUpdated = (updatedRole) => {
        setRoles(prevRoles => prevRoles.map(role => role._id === updatedRole._id ? updatedRole : role));
    };

    const handleDeleteRole = async (roleId) => {
        if (!window.confirm('Are you sure you want to delete this role? This cannot be undone.')) return;
        
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`http://localhost:4000/api/employer/roles/${roleId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            
            setRoles(prevRoles => prevRoles.filter(role => role._id !== roleId));
            alert('Role deleted successfully!');
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    const handleMemberInvited = (newMember) => {
        setTeamMembers(prevMembers => [...prevMembers, newMember]);
    };

    const handleMemberUpdated = (updatedMember) => {
        setTeamMembers(prevMembers => prevMembers.map(member => member._id === updatedMember._id ? updatedMember : member));
    };

    const handleDeleteMember = async (memberId) => {
        if (!window.confirm('Are you sure you want to remove this team member?')) return;

        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`http://localhost:4000/api/employer/team/${memberId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            setTeamMembers(prevMembers => prevMembers.filter(member => member._id !== memberId));
            alert('Team member removed successfully!');
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) return <div className="text-center p-10">Loading...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <>
            {(isRoleModalOpen || editingRole) && (
                <CreateRoleModal
                    roleToEdit={editingRole}
                    onClose={() => {
                        setIsRoleModalOpen(false);
                        setEditingRole(null);
                    }}
                    onRoleCreated={handleRoleCreated}
                    onRoleUpdated={handleRoleUpdated}
                />
            )}
            {isInviteModalOpen && (
                <InviteMemberModal
                    roles={roles}
                    onClose={() => setIsInviteModalOpen(false)}
                    onMemberInvited={handleMemberInvited}
                />
            )}
            {editingMember && (
                <EditMemberModal
                    member={editingMember}
                    roles={roles}
                    onClose={() => setEditingMember(null)}
                    onMemberUpdated={handleMemberUpdated}
                />
            )}

            <div>
                {/* Header Section */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                    <h1 className="text-3xl font-bold text-gray-800">Team & Roles</h1>
                    <button 
                        onClick={() => setIsInviteModalOpen(true)}
                        className="px-5 py-2 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
                    >
                        + Invite Team Member
                    </button>
                </div>

                {/* Roles Section */}
                <div className="mt-8">
                    <h2 className="text-xl font-semibold text-gray-800">Manage Roles</h2>
                    <div className="p-6 mt-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {roles.map(role => (
                                <div key={role._id} className="relative p-4 border rounded-lg bg-gray-50 group">
                                    <h3 className="font-bold">{role.name}</h3>
                                    <p className="text-sm text-gray-500">Custom permissions</p>
                                    {/* --- STYLE CHANGE: Added rounded backgrounds on hover for role action icons --- */}
                                    <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => setEditingRole(role)} title="Edit Role" className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-blue-600">
                                            <Edit size={16} />
                                        </button>
                                        <button onClick={() => handleDeleteRole(role._id)} title="Delete Role" className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-red-600">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <button 
                                onClick={() => setIsRoleModalOpen(true)}
                                className="flex items-center justify-center p-4 text-blue-600 border-2 border-dashed rounded-lg hover:bg-blue-50 hover:border-blue-500"
                            >
                                + Create New Role
                            </button>
                        </div>
                    </div>
                </div>

                {/* Team Members Section */}
                <div className="mt-8">
                    <h2 className="text-xl font-semibold text-gray-800">Team Members</h2>
                    <div className="mt-4 overflow-x-auto bg-white border border-gray-200 rounded-xl shadow-sm">
                        <table className="min-w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Full Name</th>
                                    <th scope="col" className="px-6 py-3">Email</th>
                                    <th scope="col" className="px-6 py-3">Role</th>
                                    <th scope="col" className="px-6 py-3">Joined On</th>
                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teamMembers.map(member => (
                                    <tr key={member._id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{member.name}</td>
                                        <td className="px-6 py-4">{member.email}</td>
                                        <td className="px-6 py-4">{member.role ? member.role.name : 'N/A'}</td>
                                        <td className="px-6 py-4">{new Date(member.createdAt).toLocaleDateString()}</td>
                                        {/* --- STYLE CHANGE: Replaced text links with modern buttons --- */}
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button onClick={() => setEditingMember(member)} className="flex items-center px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200 transition-colors">
                                                    <Edit size={14} className="mr-1"/> Edit
                                                </button>
                                                <button onClick={() => handleDeleteMember(member._id)} className="flex items-center px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full hover:bg-red-200 transition-colors">
                                                    <Trash2 size={14} className="mr-1"/> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EmployerTeamAndRoles;