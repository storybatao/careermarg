// File: src/pages/EmployerBillingPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Calendar, CheckCircle, Gift, ArrowRight, Download } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

const loadScript = (src) => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const EmployerBillingPage = ({ navigateTo }) => {
    const [plan, setPlan] = useState(null);
    const [history, setHistory] =useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [employer, setEmployer] = useState(null);
    const [couponCode, setCouponCode] = useState(''); // *** NEW CODE ADDED HERE ***

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        if (!token) {
            setError('Authentication required. Please log in.');
            setLoading(false);
            return;
        }
        try {
            const [planRes, historyRes, profileRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/employer/billing/plan`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/billing/history`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/api/employer/profile`, { headers: { 'Authorization': `Bearer ${token}` } }),
            ]);
            if (!planRes.ok || !historyRes.ok || !profileRes.ok) throw new Error('Failed to fetch billing or profile data.');
            const planData = await planRes.json();
            const historyData = await historyRes.json();
            const profileData = await profileRes.json();
            setPlan(planData);
            setHistory(historyData);
            setEmployer(profileData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleUpgrade = async () => {
        const scriptLoaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
        if (!scriptLoaded) {
            alert('Razorpay SDK failed to load. Please check your internet connection.');
            return;
        }
        const token = localStorage.getItem('employerToken');
        try {
            // *** NEW CODE ADDED HERE: Send coupon code to the backend ***
            const orderResponse = await fetch(`${API_BASE_URL}/api/employer/billing/create-order`, { 
                method: 'POST', 
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ couponCode })
            });
            // *** END OF NEW CODE ***

            if (!orderResponse.ok) {
                const errorData = await orderResponse.json();
                throw new Error(errorData.message || 'Failed to create payment order.');
            }
            const orderData = await orderResponse.json();
            const options = {
                key: orderData.key,
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'CareerMarg Premium Plan',
                description: 'Monthly Subscription for Enhanced Features',
                order_id: orderData.orderId,
                handler: async function (response) {
                    try {
                        const verifyResponse = await fetch(`${API_BASE_URL}/api/employer/billing/verify-payment`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                            body: JSON.stringify({ razorpay_payment_id: response.razorpay_payment_id, razorpay_order_id: response.razorpay_order_id, razorpay_signature: response.razorpay_signature })
                        });
                        const verificationData = await verifyResponse.json();
                        if (verifyResponse.ok) {
                            alert('Payment successful! Your plan has been upgraded.');
                            fetchData();
                        } else {
                            throw new Error(verificationData.message || 'Payment verification failed.');
                        }
                    } catch (verifyError) {
                        alert(`Error verifying payment: ${verifyError.message}`);
                    }
                },
                prefill: { name: employer?.companyName || 'Employer', email: employer?.email || '' },
                theme: { color: '#3B82F6' }
            };
            const paymentObject = new window.Razorpay(options);
            paymentObject.on('payment.failed', function (response) { alert(`Payment failed: ${response.error.description}`); });
            paymentObject.open();
        } catch (orderError) {
            alert(`Error: ${orderError.message}`);
        }
    };

    const handleDownloadInvoice = async (paymentId) => {
        try {
            const token = localStorage.getItem('employerToken');
            const response = await fetch(`${API_BASE_URL}/api/employer/billing/invoice/${paymentId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Invoice download failed.');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${paymentId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            alert(error.message);
        }
    };

    if (loading) return <div className="p-8 text-center text-blue-800 animate-pulse">Loading billing information...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!plan) return <div className="p-8 text-center text-gray-500">No plan information available.</div>;

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <CreditCard className="mr-3 text-blue-600" /> Billing & Subscription
                </h1>
                <p className="text-gray-600 mt-2">Manage your plan, view benefits, and track payments.</p>
            </header>

            <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                    <Gift className="mr-2 text-green-600" /> Current Plan
                </h2>
                <div className="flex flex-col md:flex-row justify-between items-start">
                    <div>
                        <p className="text-2xl font-bold text-gray-800">{plan.name}</p>
                        <p className="text-xl font-medium text-green-600">{plan.price}</p>
                    </div>
                    
                    {/* *** NEW CODE ADDED HERE: Coupon Input and Upgrade Button Wrapper *** */}
                    {plan.id === 'free' ? (
                        <div className="mt-4 md:mt-0 flex flex-col items-end space-y-3">
                             <input 
                                type="text"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                placeholder="Have a coupon code?"
                                className="px-4 py-2 border rounded-lg text-sm"
                            />
                            <button onClick={handleUpgrade} className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors flex items-center">
                                Upgrade to Premium <ArrowRight size={20} className="ml-2" />
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => alert('Subscription management via a customer portal is coming soon!')} className="mt-4 md:mt-0 px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 transition-colors">
                            Manage Subscription
                        </button>
                    )}
                    {/* *** END OF NEW CODE *** */}

                </div>
                <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-700 mb-2">Plan Features:</h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-600">
                        {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center">
                                <CheckCircle size={16} className="text-green-500 mr-2" /> {feature}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                    <Calendar className="mr-2 text-purple-600" /> Payment History
                </h2>
                {history.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transaction ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {history.map(item => (
                                    <tr key={item.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.amount}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleDownloadInvoice(item.id)} className="text-blue-600 hover:text-blue-800" title="Download Invoice">
                                                <Download size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-4">No payment history found.</p>
                )}
            </section>
        </div>
    );
};

export default EmployerBillingPage;