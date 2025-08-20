import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react'; // Added for a better icon

const PermissionCheckbox = ({ label, isChecked, onChange }) => (
    <label className="flex items-center space-x-2 text-sm">
        <input
            type="checkbox"
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            checked={isChecked}
            onChange={onChange}
        />
        <span className="capitalize">{label}</span>
    </label>
);

const CreateRoleModal = ({ onClose, onRoleCreated, onRoleUpdated, roleToEdit }) => {
    const [roleName, setRoleName] = useState('');
    const [permissions, setPermissions] = useState({
        dashboard: { view: false },
        jobs: { view: false, create: false, edit: false, delete: false },
        applications: { view: false, edit: false, status: false, email: false },
        talentPool: { view: false },
        team: { view: false, invite: false, edit: false, delete: false },
        hub: { view: false }, // *** NEW CODE ADDED HERE ***
        companyProfile: { view: false, edit: false },
        settings: { view: false, edit: false },
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // --- ADDED: Determine if the modal is in "Edit Mode" ---
    const isEditMode = Boolean(roleToEdit);

    // --- ADDED: useEffect to pre-fill the form when editing a role ---
    useEffect(() => {
        if (isEditMode && roleToEdit) {
            setRoleName(roleToEdit.name);
            // Deep merge existing permissions with the master list to handle any new permission options
            setPermissions(prev => ({
                ...prev,
                ...Object.keys(prev).reduce((acc, category) => {
                    acc[category] = {
                        ...prev[category],
                        ...(roleToEdit.permissions?.[category] || {})
                    };
                    return acc;
                }, {})
            }));
        }
    }, [roleToEdit, isEditMode]);


    const handlePermissionChange = (category, permission) => {
        setPermissions(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [permission]: !prev[category][permission]
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!roleName.trim()) {
            setError('Role name is required.');
            setLoading(false);
            return;
        }

        // --- MODIFIED: API endpoint and method are now dynamic ---
        const token = localStorage.getItem('employerToken');
        const url = isEditMode 
            ? `http://localhost:4000/api/employer/roles/${roleToEdit._id}` 
            : 'http://localhost:4000/api/employer/roles';
        const method = isEditMode ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: roleName, permissions })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to ${isEditMode ? 'update' : 'create'} role.`);
            }

            // --- MODIFIED: Call the appropriate callback function ---
            if (isEditMode) {
                onRoleUpdated(data); // Callback for updating a role
            } else {
                onRoleCreated(data); // Callback for creating a role
            }
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const permissionCategories = Object.keys(permissions);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-2xl p-6 bg-white rounded-lg shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b">
                    {/* --- MODIFIED: Title is now dynamic --- */}
                    <h2 className="text-xl font-bold">{isEditMode ? 'Edit Role' : 'Create New Role'}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-4">
                        <label htmlFor="roleName" className="block mb-2 text-sm font-medium">Role Name</label>
                        <input
                            id="roleName"
                            type="text"
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            placeholder="e.g., Hiring Manager"
                        />
                    </div>

                    <div className="mb-4">
                        <h3 className="mb-2 text-sm font-medium">Permissions</h3>
                        <div className="grid grid-cols-2 gap-4 p-4 border rounded-md md:grid-cols-3 lg:grid-cols-4 max-h-64 overflow-y-auto">
                            {permissionCategories.map(category => (
                                <div key={category} className="p-2 border rounded">
                                    <h4 className="font-semibold capitalize">{category.replace(/([A-Z])/g, ' $1')}</h4>
                                    <div className="mt-2 space-y-1">
                                        {Object.keys(permissions[category]).map(permission => (
                                            <PermissionCheckbox
                                                key={`${category}-${permission}`}
                                                label={permission}
                                                isChecked={permissions[category][permission]}
                                                onChange={() => handlePermissionChange(category, permission)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {error && <p className="text-sm text-center text-red-500 mb-4">{error}</p>}

                    <div className="flex justify-end pt-4 mt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 flex items-center">
                            <Save size={16} className="mr-2"/>
                            {/* --- MODIFIED: Button text is now dynamic --- */}
                            {loading ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateRoleModal;