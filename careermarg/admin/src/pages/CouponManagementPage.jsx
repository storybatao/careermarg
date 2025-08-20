import React, { useState, useEffect, useCallback } from 'react';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import CouponModal from '../components/CouponModal';

const API_BASE_URL = 'http://localhost:4000';

const CouponManagementPage = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);

    const fetchCoupons = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/coupons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch coupons.');
            const data = await response.json();
            setCoupons(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCoupons();
    }, [fetchCoupons]);

    const handleOpenModal = (coupon = null) => {
        setEditingCoupon(coupon);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingCoupon(null);
        setIsModalOpen(false);
    };

    const handleCouponSaved = (savedCoupon) => {
        if (editingCoupon) {
            setCoupons(coupons.map(c => c._id === savedCoupon._id ? savedCoupon : c));
        } else {
            setCoupons([savedCoupon, ...coupons]);
        }
    };

    const handleDeleteCoupon = async (couponId) => {
        if (!window.confirm('Are you sure you want to delete this coupon?')) return;
        
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/coupons/${couponId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete coupon.');
            setCoupons(coupons.filter(c => c._id !== couponId));
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading coupons...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border">
            {isModalOpen && <CouponModal couponToEdit={editingCoupon} onClose={handleCloseModal} onCouponSaved={handleCouponSaved} />}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Coupon Management</h1>
                <button onClick={() => handleOpenModal()} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-lg flex items-center">
                    <PlusCircle size={18} className="mr-2"/> Create New Coupon
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">Code</th>
                            <th className="px-6 py-3">Discount</th>
                            <th className="px-6 py-3">Expiry Date</th>
                            <th className="px-6 py-3">Usage</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons.map(coupon => (
                            <tr key={coupon._id} className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono font-bold text-gray-900">{coupon.code}</td>
                                <td className="px-6 py-4">{coupon.discountPercentage}%</td>
                                <td className="px-6 py-4">{new Date(coupon.expiryDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{coupon.timesUsed} / {coupon.usageLimit}</td>
                                <td className="px-6 py-4">
                                    <span className={`font-semibold px-3 py-1 rounded-full text-xs ${coupon.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {coupon.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => handleOpenModal(coupon)} className="p-2 text-gray-500 hover:text-blue-600"><Edit size={16}/></button>
                                    <button onClick={() => handleDeleteCoupon(coupon._id)} className="p-2 text-gray-500 hover:text-red-600"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CouponManagementPage;