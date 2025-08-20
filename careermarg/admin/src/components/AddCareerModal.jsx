import React, { useState, useEffect } from 'react';

// A reusable component for input fields that add items to a list (like tags)
const DynamicListInput = ({ label, items, setItems, placeholder }) => {
    const [inputValue, setInputValue] = useState('');

    const handleAddItem = () => {
        if (inputValue.trim() && !items.includes(inputValue.trim())) {
            setItems([...items, inputValue.trim()]);
            setInputValue('');
        }
    };

    const handleRemoveItem = (itemToRemove) => {
        setItems(items.filter(item => item !== itemToRemove));
    };

    return (
        <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">{label}</label>
            <div className="flex">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddItem(); } }}
                    className="flex-grow px-3 py-2 border border-gray-300 rounded-l-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder={placeholder}
                />
                <button type="button" onClick={handleAddItem} className="px-4 py-2 font-semibold text-white bg-blue-500 rounded-r-md hover:bg-blue-600">
                    Add
                </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
                {items.map((item, index) => (
                    <div key={index} className="flex items-center px-2 py-1 text-sm text-blue-800 bg-blue-100 rounded-full">
                        <span>{item}</span>
                        <button type="button" onClick={() => handleRemoveItem(item)} className="ml-2 font-bold text-blue-600">&times;</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

// A component to manage the Career Path section
const CareerPathInput = ({ careerPath, setCareerPath }) => {
    const addLevel = () => {
        setCareerPath([...careerPath, { level: '', salaryRange: '', skillsNeeded: [], rolesResponsibilities: [] }]);
    };

    const removeLevel = (index) => {
        setCareerPath(careerPath.filter((_, i) => i !== index));
    };

    const handleLevelChange = (index, field, value) => {
        const updatedPath = [...careerPath];
        updatedPath[index][field] = value;
        setCareerPath(updatedPath);
    };
    
    const handleSkillOrResponsibilityChange = (levelIndex, field, newItems) => {
        const updatedPath = [...careerPath];
        updatedPath[levelIndex][field] = newItems;
        setCareerPath(updatedPath);
    };

    return (
        <div>
            <h3 className="mb-4 text-lg font-semibold">Career Path</h3>
            <div className="space-y-4">
                {careerPath.map((level, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold">Level {index + 1}</h4>
                            <button type="button" onClick={() => removeLevel(index)} className="px-3 py-1 text-xs font-medium text-white bg-red-500 rounded-md hover:bg-red-600">Remove</button>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <input value={level.level} onChange={(e) => handleLevelChange(index, 'level', e.target.value)} placeholder="Level Title (e.g., Junior Developer)" className="w-full px-3 py-2 border rounded-md" />
                            <input value={level.salaryRange} onChange={(e) => handleLevelChange(index, 'salaryRange', e.target.value)} placeholder="Salary Range (e.g., ₹5L - ₹8L)" className="w-full px-3 py-2 border rounded-md" />
                            <div className="md:col-span-2">
                                <DynamicListInput label="Skills Needed" items={level.skillsNeeded} setItems={(items) => handleSkillOrResponsibilityChange(index, 'skillsNeeded', items)} placeholder="Add a skill for this level" />
                            </div>
                            <div className="md:col-span-2">
                                <DynamicListInput label="Roles & Responsibilities" items={level.rolesResponsibilities} setItems={(items) => handleSkillOrResponsibilityChange(index, 'rolesResponsibilities', items)} placeholder="Add a responsibility for this level" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <button type="button" onClick={addLevel} className="w-full px-4 py-2 mt-4 font-semibold text-blue-600 border-2 border-dashed rounded-md hover:bg-blue-50">
                + Add Career Path Level
            </button>
        </div>
    );
};


// *** NEW CODE ADDED HERE: Updated component signature ***
const AddCareerModal = ({ onClose, onCareerSaved, careerToEdit }) => {
    const [formData, setFormData] = useState({
        name: '', hindiName: '', tagline: '', hindiTagline: '',
        description: '', hindiDescription: '',
        averageSalary: '', entryLevelSalary: '', midCareerSalary: '', seniorLevelSalary: '',
        growthRate: '', image: '', stream: '', type: '', icon: '',
        educationRequirements: [], skillsRequired: [], responsibilities: [],
        careerPath: [],
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // *** NEW CODE ADDED HERE: Logic to handle Edit vs. Create mode ***
    const isEditing = Boolean(careerToEdit);

    useEffect(() => {
        if (isEditing) {
            // If editing, populate the form with the existing career data
            setFormData({
                name: careerToEdit.name || '',
                hindiName: careerToEdit.hindiName || '',
                tagline: careerToEdit.tagline || '',
                hindiTagline: careerToEdit.hindiTagline || '',
                description: careerToEdit.description || '',
                hindiDescription: careerToEdit.hindiDescription || '',
                averageSalary: careerToEdit.averageSalary || '',
                entryLevelSalary: careerToEdit.entryLevelSalary || '',
                midCareerSalary: careerToEdit.midCareerSalary || '',
                seniorLevelSalary: careerToEdit.seniorLevelSalary || '',
                growthRate: careerToEdit.growthRate || '',
                image: careerToEdit.image || '',
                stream: careerToEdit.stream || '',
                type: careerToEdit.type || '',
                icon: careerToEdit.icon || '',
                educationRequirements: careerToEdit.educationRequirements || [],
                skillsRequired: careerToEdit.skillsRequired || [],
                responsibilities: careerToEdit.responsibilities || [],
                careerPath: careerToEdit.careerPath || [],
            });
        }
    }, [careerToEdit, isEditing]);

    const professionalIcons = ['🏆', '📈', '💻', '🎨', '🔬', '⚖️', '🩺', '🏗️', '✈️', '🏦', '🧑‍🏫', '📝'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleListChange = (fieldName, newItems) => {
        setFormData(prev => ({ ...prev, [fieldName]: newItems }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!formData.name.trim()) {
            setError('Career Name is required.');
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('adminToken');
            // *** NEW CODE ADDED HERE: Dynamic URL and Method for Edit/Create ***
            const url = isEditing 
                ? `http://localhost:4000/api/admin/content/careers/${careerToEdit._id}`
                : 'http://localhost:4000/api/admin/content/careers';
            
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to save career.');
            
            onCareerSaved(data); // Use the new generic prop
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-4xl p-6 bg-white rounded-lg shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b">
                    {/* *** NEW CODE ADDED HERE: Dynamic Title *** */}
                    <h2 className="text-xl font-bold">{isEditing ? 'Edit Career' : 'Add New Career'}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="mt-4 space-y-6">
                    {/* --- Basic Information --- */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="mb-4 text-lg font-semibold">Basic Information</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <input name="name" value={formData.name} onChange={handleChange} placeholder="Career Name (e.g., Graphic Designer)" className="w-full px-3 py-2 border rounded-md" />
                            <input name="hindiName" value={formData.hindiName} onChange={handleChange} placeholder="Career Name (in Hindi)" className="w-full px-3 py-2 border rounded-md" />
                            <input name="tagline" value={formData.tagline} onChange={handleChange} placeholder="Tagline (e.g., Creating visual concepts)" className="w-full px-3 py-2 border rounded-md md:col-span-2" />
                            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="English Description" className="w-full px-3 py-2 border rounded-md md:col-span-2" rows="3"></textarea>
                            <input name="image" value={formData.image} onChange={handleChange} placeholder="Image URL" className="w-full px-3 py-2 border rounded-md" />
                             <div>
                                <label className="block mb-2 text-sm font-medium">Icon</label>
                                <div className="flex flex-wrap gap-2 p-2 border rounded-md">
                                    {professionalIcons.map(icon => (
                                        <button type="button" key={icon} onClick={() => setFormData({...formData, icon})} className={`p-2 text-2xl rounded-md ${formData.icon === icon ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-100'}`}>
                                            {icon}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- Salary & Growth --- */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="mb-4 text-lg font-semibold">Salary & Growth</h3>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <input name="averageSalary" type="number" value={formData.averageSalary} onChange={handleChange} placeholder="Average Salary" className="w-full px-3 py-2 border rounded-md" />
                            <input name="entryLevelSalary" type="number" value={formData.entryLevelSalary} onChange={handleChange} placeholder="Entry Level Salary" className="w-full px-3 py-2 border rounded-md" />
                            <input name="midCareerSalary" type="number" value={formData.midCareerSalary} onChange={handleChange} placeholder="Mid-Career Salary" className="w-full px-3 py-2 border rounded-md" />
                            <input name="seniorLevelSalary" type="number" value={formData.seniorLevelSalary} onChange={handleChange} placeholder="Senior Level Salary" className="w-full px-3 py-2 border rounded-md" />
                            <input name="growthRate" type="number" value={formData.growthRate} onChange={handleChange} placeholder="Growth Rate (%)" className="w-full px-3 py-2 border rounded-md" />
                        </div>
                    </div>

                    {/* --- Requirements & Responsibilities --- */}
                    <div className="p-4 border rounded-lg">
                        <h3 className="mb-4 text-lg font-semibold">Requirements & Responsibilities</h3>
                        <div className="space-y-4">
                           <DynamicListInput label="Education Requirements" items={formData.educationRequirements} setItems={(items) => handleListChange('educationRequirements', items)} placeholder="Add an education requirement" />
                           <DynamicListInput label="Key Skills Required" items={formData.skillsRequired} setItems={(items) => handleListChange('skillsRequired', items)} placeholder="Add a required skill" />
                           <DynamicListInput label="Responsibilities" items={formData.responsibilities} setItems={(items) => handleListChange('responsibilities', items)} placeholder="Add a responsibility" />
                        </div>
                    </div>
                    
                    {/* --- Career Path --- */}
                    <div className="p-4 border rounded-lg">
                        <CareerPathInput careerPath={formData.careerPath} setCareerPath={(path) => handleListChange('careerPath', path)} />
                    </div>

                     {/* --- Stream & Type --- */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <select name="stream" value={formData.stream} onChange={handleChange} className="w-full px-3 py-2 border rounded-md"><option value="">Select Stream</option><option>Science</option><option>Commerce</option><option>Arts</option><option>Any</option></select>
                        <select name="type" value={formData.type} onChange={handleChange} className="w-full px-3 py-2 border rounded-md"><option value="">Select Type</option><option>Private</option><option>Govt</option><option>Freelance</option><option>Private/Freelance</option><option>Govt/Private</option></select>
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex justify-end pt-4 mt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 mr-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                        {/* *** NEW CODE ADDED HERE: Dynamic Button Text *** */}
                        <button type="submit" disabled={loading} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300">
                            {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Career'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCareerModal;