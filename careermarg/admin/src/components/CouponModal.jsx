import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const CouponModal = ({ couponToEdit, onClose, onCouponSaved }) => {
    const [formData, setFormData] = useState({
        code: '',
        discountPercentage: '',
        expiryDate: '',
        usageLimit: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const isEditing = Boolean(couponToEdit);

    useEffect(() => {
        if (isEditing) {
            setFormData({
                code: couponToEdit.code,
                discountPercentage: couponToEdit.discountPercentage,
                expiryDate: new Date(couponToEdit.expiryDate).toISOString().split('T')[0], // Format for date input
                usageLimit: couponToEdit.usageLimit,
            });
        }
    }, [couponToEdit, isEditing]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');

        try {
            const url = isEditing
                ? `${API_BASE_URL}/api/admin/coupons/${couponToEdit._id}`
                : `${API_BASE_URL}/api/admin/coupons`;
            
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to save coupon.');

            onCouponSaved(data);
            onClose();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-white p-6 rounded-lg w-full max-w-lg shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{isEditing ? 'Edit Coupon' : 'Create New Coupon'}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Coupon Code</label>
                        <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full p-2 border rounded" required disabled={isEditing} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Discount Percentage (%)</label>
                        <input type="number" name="discountPercentage" value={formData.discountPercentage} onChange={handleChange} min="1" max="100" className="w-full p-2 border rounded" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Expiry Date</label>
                        <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="w-full p-2 border rounded" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Usage Limit</label>
                        <input type="number" name="usageLimit" value={formData.usageLimit} onChange={handleChange} min="1" className="w-full p-2 border rounded" required />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-blue-400">
                            {loading ? 'Saving...' : 'Save Coupon'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CouponModal;