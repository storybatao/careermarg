import React, { useState, useEffect, useCallback } from 'react';
import { LifeBuoy, PlusCircle, ArrowLeft, Send, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// Modal for creating a new ticket
const NewTicketModal = ({ onClose, onTicketCreated }) => {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [category, setCategory] = useState(''); // *** NEW CODE ADDED HERE ***
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/support/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ subject, message, category }) // *** NEW CODE ADDED HERE ***
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to create ticket.');
            onTicketCreated(data);
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-lg shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Create New Support Ticket</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* *** NEW CODE ADDED HERE: Category Dropdown *** */}
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2 border rounded bg-white" required>
                        <option value="" disabled>Select a category</option>
                        <option>Technical Issue</option>
                        <option>Billing Inquiry</option>
                        <option>Feature Request</option>
                        <option>General Question</option>
                    </select>
                    {/* *** END OF NEW CODE *** */}
                    <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full p-2 border rounded" required />
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your issue..." className="w-full p-2 border rounded" rows="5" required></textarea>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-blue-400">{loading ? 'Submitting...' : 'Submit Ticket'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Main Page Component
const HelpAndSupportPage = () => {
    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchTickets = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/support/tickets`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch support tickets.');
            const data = await response.json();
            setTickets(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    const fetchTicketDetails = async (ticketId) => {
        setLoading(true);
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/support/tickets/${ticketId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to fetch ticket details.');
            const data = await response.json();
            setSelectedTicket(data.ticket);
            setMessages(data.messages);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedTicket) return;
        const token = localStorage.getItem('employerToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/employer/support/tickets/${selectedTicket._id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ message: newMessage })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to send message.');
            setMessages(prev => [...prev, data]);
            setNewMessage('');
            fetchTickets(); // Refresh ticket list to update status and last message time
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading && !selectedTicket) return <div className="p-8 text-center">Loading tickets...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    // View for a single selected ticket
    if (selectedTicket) {
        return (
            <div className="bg-white p-8 rounded-xl shadow-sm border h-full flex flex-col">
                <button onClick={() => setSelectedTicket(null)} className="flex items-center text-blue-600 mb-4"><ArrowLeft size={18} className="mr-2"/> Back to All Tickets</button>
                <h2 className="text-2xl font-bold mb-1">{selectedTicket.subject}</h2>
                <span className={`text-sm font-semibold px-2 py-0.5 rounded-full self-start ${selectedTicket.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{selectedTicket.status}</span>
                <div className="flex-grow border-t border-b my-4 py-4 overflow-y-auto space-y-4">
                    {messages.map(msg => (
                        <div key={msg._id} className={`flex ${msg.sender === 'Employer' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-3 rounded-lg max-w-md ${msg.sender === 'Employer' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                <p className="text-sm">{msg.content}</p>
                                <p className="text-xs opacity-75 mt-1">{new Date(msg.createdAt).toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <form onSubmit={handleSendMessage} className="flex space-x-2 mt-4">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your reply..." className="w-full p-2 border rounded" />
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded flex items-center"><Send size={16} className="mr-2"/> Reply</button>
                </form>
            </div>
        );
    }
    
    // Main view for listing all tickets
    return (
        <div className="bg-white p-8 rounded-xl shadow-sm border">
            {isModalOpen && <NewTicketModal onClose={() => setIsModalOpen(false)} onTicketCreated={() => fetchTickets()} />}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center"><LifeBuoy size={24} className="mr-3 text-blue-600"/> Help & Support</h2>
                <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-lg flex items-center"><PlusCircle size={18} className="mr-2"/> Create New Ticket</button>
            </div>
            <div className="space-y-3">
                {tickets.length > 0 ? tickets.map(ticket => (
                    <div key={ticket._id} onClick={() => fetchTicketDetails(ticket._id)} className="p-4 border rounded-lg flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                        <div>
                            <p className="font-bold text-gray-800">{ticket.subject}</p>
                            <p className="text-sm text-gray-500">Last Update: {new Date(ticket.lastMessageAt).toLocaleString()}</p>
                        </div>
                        <span className={`font-semibold px-3 py-1 rounded-full text-xs ${ticket.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{ticket.status}</span>
                    </div>
                )) : (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                        <p>You have not created any support tickets yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HelpAndSupportPage;