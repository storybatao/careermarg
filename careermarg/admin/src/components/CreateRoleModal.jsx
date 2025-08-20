import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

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

const CreateRoleModal = ({ roleToEdit, onClose, onRoleSaved }) => {
    const [name, setName] = useState('');
    const [permissions, setPermissions] = useState({
        dashboard: { view: false },
        users: { view: false, edit: false },
        careers: { view: false, create: false, edit: false, delete: false },
        colleges: { view: false, create: false, edit: false, delete: false },
        scholarships: { view: false, create: false, edit: false, delete: false },
        jobs: { view: false, create: false, edit: false, delete: false },
        blogs: { view: false, create: false, edit: false, delete: false },
        podcasts: { view: false, create: false, edit: false, delete: false },
        marketing: { view: false, manage: false }, // *** NEW CODE ADDED HERE ***
        roles: { view: false, create: false, edit: false, delete: false },
        employers: { view: false, verify: false, delete: false },
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const isEditing = Boolean(roleToEdit);

    useEffect(() => {
        if (isEditing) {
            setName(roleToEdit.name);
            // Deep merge to ensure new permissions are not lost
            setPermissions(prev => {
                const updated = { ...prev };
                for (const category in updated) {
                    if (roleToEdit.permissions[category]) {
                        for (const p in updated[category]) {
                            updated[category][p] = roleToEdit.permissions[category][p] || false;
                        }
                    }
                }
                return updated;
            });
        }
    }, [roleToEdit, isEditing]);

    const handlePermissionChange = (category, permission) => {
        setPermissions(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [permission]: !prev[category][permission],
            },
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');

        const url = isEditing
            ? `${API_BASE_URL}/api/admin/roles/${roleToEdit._id}`
            : `${API_BASE_URL}/api/admin/roles`;
        
        const method = isEditing ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, permissions }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            onRoleSaved(data);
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
                    <h2 className="text-xl font-bold">{isEditing ? 'Edit Role' : 'Create New Role'}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-4">
                        <label className="block mb-2 text-sm font-medium">Role Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border rounded-md"
                            disabled={name === 'Super Admin'}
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
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md">Cancel</button>
                        <button type="submit" disabled={loading || name === 'Super Admin'} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md disabled:bg-gray-400">
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateRoleModal;