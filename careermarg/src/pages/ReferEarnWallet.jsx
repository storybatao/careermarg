import React, { useState } from 'react';
import { ShareIcon, CurrencyRupeeIcon, GiftIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

// Mock data for wallet balance and referral history
const mockWalletData = {
  balance: 500, // Static wallet balance
  referralCode: 'CAREERGENIE123',
  referralHistory: [
    { id: 1, name: 'Rahul Sharma', status: 'Joined', date: '2024-06-01', amount: 50 },
    { id: 2, name: 'Priya Singh', status: 'Quiz Completed', date: '2024-06-05', amount: 75 },
    { id: 3, name: 'Amit Kumar', status: 'Pending Join', date: '2024-06-10', amount: 0 },
  ],
};

// ReferEarnWallet component
function ReferEarnWallet() {
  const [walletData, setWalletData] = useState(mockWalletData);
  const [showToast, setShowToast] = useState(false);

  // Function to copy referral code to clipboard
  const copyToClipboard = () => {
    // Using document.execCommand for clipboard copy due to iframe restrictions
    const textField = document.createElement('textarea');
    textField.innerText = walletData.referralCode;
    document.body.appendChild(textField);
    textField.select();
    try {
      document.execCommand('copy');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000); // Hide toast after 3 seconds
    } catch (err) {
      console.error('Failed to copy referral code: ', err);
      // Fallback for older browsers or if execCommand fails
      alert('Referral code copied to clipboard: ' + walletData.referralCode);
    }
    document.body.removeChild(textField);
  };

  // Handle "Withdraw" button click (disabled for now as per requirements)
  const handleWithdraw = () => {
    alert('Withdrawal feature is currently disabled. Coming Soon!');
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Refer & Earn Wallet</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Apne dosto ko CareerMarg par refer karein aur paise kamayein!
        </p>

        {/* Wallet Balance Section */}
        <div className="bg-blue-50 p-6 rounded-xl shadow-inner text-center mb-10">
          <h3 className="text-xl font-semibold text-blue-800 mb-3">Aapka Wallet Balance</h3>
          <p className="text-5xl font-bold text-blue-600 flex items-center justify-center">
            <CurrencyRupeeIcon className="h-10 w-10 mr-2" /> {walletData.balance}
          </p>
          <button
            onClick={handleWithdraw}
            className="mt-6 px-8 py-3 bg-gray-400 text-white font-semibold rounded-lg cursor-not-allowed opacity-75"
            disabled // As per requirements, this is disabled for now
          >
            Withdraw (Coming Soon)
          </button>
        </div>

        {/* Referral Code Section */}
        <div className="bg-green-50 p-6 rounded-xl shadow-inner text-center mb-10">
          <h3 className="text-xl font-semibold text-green-800 mb-3">Apna Referral Code Share Karein</h3>
          <div className="flex items-center justify-center space-x-3 bg-white border border-green-300 rounded-full p-3 shadow-sm max-w-md mx-auto">
            <p className="text-2xl font-bold text-green-700 tracking-wider flex-grow">{walletData.referralCode}</p>
            <button
              onClick={copyToClipboard}
              className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors duration-200"
              title="Copy to Clipboard"
            >
              <ClipboardDocumentIcon className="h-6 w-6" />
            </button>
          </div>
          <p className="text-gray-600 text-sm mt-4">Ye code apne dosto ke saath share karein.</p>
          <button
            onClick={() => alert('Share functionality will be integrated here!')}
            className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
          >
            <ShareIcon className="h-5 w-5 mr-2" /> Share Now
          </button>
        </div>

        {/* How it Works / Referral Benefits */}
        <div className="mb-10 p-6 bg-purple-50 rounded-xl shadow-inner">
          <h3 className="text-xl font-semibold text-purple-800 mb-4">Refer & Earn Kaise Kaam Karta Hai?</h3>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>Apna unique referral code apne dosto ke saath share karein.</li>
            <li>Jab aapka dost is code se sign up karega, usko ₹50 ka bonus milega.</li>
            <li>Jab aapka dost quiz complete karega, aapko ₹75 milenge.</li>
            <li>Aapki earnings aapke wallet mein add hoti rahengi.</li>
          </ul>
        </div>

        {/* Referral History Section */}
        <div className="p-6 bg-gray-50 rounded-xl shadow-inner">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Referral History</h3>
          {walletData.referralHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-sm">
                <thead className="bg-gray-200">
                  <tr>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-700 uppercase tracking-wider rounded-tl-lg">Referral Name</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-700 uppercase tracking-wider rounded-tr-lg">Amount Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {walletData.referralHistory.map((referral) => (
                    <tr key={referral.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-800">{referral.name}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                          ${referral.status === 'Joined' ? 'bg-blue-100 text-blue-800' : ''}
                          ${referral.status === 'Quiz Completed' ? 'bg-green-100 text-green-800' : ''}
                          ${referral.status === 'Pending Join' ? 'bg-yellow-100 text-yellow-800' : ''}
                        `}>
                          {referral.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-600">{referral.date}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                        {referral.amount > 0 ? `₹${referral.amount}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-600 text-sm">
              Abhi koi referral history nahi hai. Apne dosto ko refer karna shuru karein!
            </div>
          )}
        </div>

        {/* Toast Notification */}
        {showToast && (
          <div className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
            Referral code copied!
          </div>
        )}
      </div>
    </div>
  );
}

export default ReferEarnWallet;
