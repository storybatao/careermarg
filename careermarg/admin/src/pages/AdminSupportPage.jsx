import React, { useState, useEffect, useCallback } from 'react';
import { LifeBuoy, Send, ArrowLeft, CheckCircle, Clock, XCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:4000';

// Main Page Component
const AdminSupportPage = () => {
    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchAllTickets = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/support/tickets`, {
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
        fetchAllTickets();
    }, [fetchAllTickets]);

    const fetchTicketDetails = async (ticketId) => {
        setLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/support/tickets/${ticketId}`, {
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
    
    const handleAdminReply = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedTicket) return;
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/support/tickets/${selectedTicket._id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ message: newMessage })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to send message.');
            setMessages(prev => [...prev, data]);
            setNewMessage('');
            fetchAllTickets(); // Refresh ticket list to show updated status
        } catch (err) {
            setError(err.message);
        }
    };
    
    const handleStatusChange = async (newStatus) => {
        if (!selectedTicket) return;
        const token = localStorage.getItem('adminToken');
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/support/tickets/${selectedTicket._id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to update status.');
            setSelectedTicket(data); // Update the ticket in state
            fetchAllTickets(); // Refresh the main list
        } catch (err) {
            setError(err.message);
        }
    };


    if (loading && !selectedTicket) return <div className="p-8 text-center">Loading support tickets...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    // View for a single selected ticket
    if (selectedTicket) {
        return (
            <div className="bg-white p-8 rounded-xl shadow-sm border h-full flex flex-col">
                <div className="flex justify-between items-start">
                    <div>
                        <button onClick={() => { setSelectedTicket(null); fetchAllTickets(); }} className="flex items-center text-blue-600 mb-4"><ArrowLeft size={18} className="mr-2"/> Back to All Tickets</button>
                        <h2 className="text-2xl font-bold mb-1">{selectedTicket.subject}</h2>
                        <p className="text-sm text-gray-500">From: {selectedTicket.employerId.companyName}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                         <span className={`font-semibold px-3 py-1 rounded-full text-xs ${selectedTicket.status === 'Open' ? 'bg-green-100 text-green-800' : selectedTicket.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{selectedTicket.status}</span>
                         <select onChange={(e) => handleStatusChange(e.target.value)} value={selectedTicket.status} className="p-1 border rounded-md text-xs bg-white">
                             <option>Open</option>
                             <option>In Progress</option>
                             <option>Closed</option>
                         </select>
                    </div>
                </div>
                <div className="flex-grow border-t border-b my-4 py-4 overflow-y-auto space-y-4">
                    {messages.map(msg => (
                        <div key={msg._id} className={`flex ${msg.sender === 'Admin' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-3 rounded-lg max-w-xl ${msg.sender === 'Admin' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                <p className="text-sm">{msg.content}</p>
                                <p className="text-xs opacity-75 mt-1">{new Date(msg.createdAt).toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <form onSubmit={handleAdminReply} className="flex space-x-2 mt-4">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your reply..." className="w-full p-2 border rounded" />
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded flex items-center"><Send size={16} className="mr-2"/> Reply</button>
                </form>
            </div>
        );
    }
    
    // Main view for listing all tickets
    return (
        <div>
            <div className="flex justify-between items-center pb-6 border-b">
                <h1 className="text-3xl font-bold text-gray-800">Support Tickets</h1>
            </div>
            <div className="mt-4 overflow-x-auto bg-white border rounded-xl shadow-sm">
                <table className="min-w-full text-sm text-left">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">Employer</th>
                            <th className="px-6 py-3">Subject</th>
                            <th className="px-6 py-3">Category</th>
                            <th className="px-6 py-3">Last Update</th>
                            <th className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.map(ticket => (
                            <tr key={ticket._id} onClick={() => fetchTicketDetails(ticket._id)} className="border-b hover:bg-gray-50 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900">{ticket.employerId.companyName}</td>
                                <td className="px-6 py-4">{ticket.subject}</td>
                                <td className="px-6 py-4">{ticket.category}</td>
                                <td className="px-6 py-4 text-gray-500">{new Date(ticket.lastMessageAt).toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    <span className={`font-semibold px-3 py-1 rounded-full text-xs ${ticket.status === 'Open' ? 'bg-green-100 text-green-800' : ticket.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{ticket.status}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {tickets.length === 0 && <p className="text-center py-8 text-gray-500">No support tickets found.</p>}
            </div>
        </div>
    );
};

export default AdminSupportPage;