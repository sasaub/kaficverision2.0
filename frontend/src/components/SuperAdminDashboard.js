import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SuperAdminDashboard = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('cafes');
    const [cafes, setCafes] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddCafeModal, setShowAddCafeModal] = useState(false);
    const [showAddUserModal, setShowAddUserModal] = useState(false);
    const [newCafe, setNewCafe] = useState({
        name: '',
        description: '',
        address: '',
        phone: '',
        email: ''
    });
    const [newUser, setNewUser] = useState({
        username: '',
        password: '',
        name: '',
        role: 'waiter',
        cafe_id: ''
    });

    useEffect(() => {
        // Check if user is super admin
        if (!isAuthenticated || !user || user.role !== 'superadmin') {
            console.log('Not authenticated or not super admin, redirecting...');
            navigate('/super-admin-login');
            return;
        }
        
        fetchData();
    }, [isAuthenticated, user, navigate]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [cafesResponse, usersResponse] = await Promise.all([
                axios.get('/api/admin/cafes', { withCredentials: true }),
                axios.get('/api/admin/users', { withCredentials: true })
            ]);
            setCafes(cafesResponse.data);
            setUsers(usersResponse.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCafe = async (e) => {
        e.preventDefault();
        try {
            console.log('Adding cafe:', newCafe);
            const response = await axios.post('/api/admin/cafes', newCafe, { 
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            console.log('Cafe added successfully:', response.data);
            setShowAddCafeModal(false);
            setNewCafe({ name: '', description: '', address: '', phone: '', email: '' });
            fetchData();
        } catch (error) {
            console.error('Error adding cafe:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            alert(`Error adding cafe: ${error.response?.data?.error || error.message}`);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/admin/users', newUser, { withCredentials: true });
            setShowAddUserModal(false);
            setNewUser({ username: '', password: '', name: '', role: 'waiter', cafe_id: '' });
            fetchData();
        } catch (error) {
            console.error('Error adding user:', error);
        }
    };

    const handleDeleteCafe = async (cafeId) => {
        if (window.confirm('Are you sure you want to delete this cafe?')) {
            try {
                await axios.delete(`/api/admin/cafes/${cafeId}`, { withCredentials: true });
                fetchData();
            } catch (error) {
                console.error('Error deleting cafe:', error);
            }
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`/api/admin/users/${userId}`, { withCredentials: true });
                fetchData();
            } catch (error) {
                console.error('Error deleting user:', error);
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Super Admin Dashboard</h1>
                    
                    {/* Tabs */}
                    <div className="border-b border-gray-200 mb-6">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setActiveTab('cafes')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'cafes'
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Cafes
                            </button>
                            <button
                                onClick={() => setActiveTab('users')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'users'
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Users
                            </button>
                        </nav>
                    </div>

                    {/* Cafes Tab */}
                    {activeTab === 'cafes' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-semibold text-gray-900">Cafes Management</h2>
                                <button
                                    onClick={() => setShowAddCafeModal(true)}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                                >
                                    Add New Cafe
                                </button>
                            </div>

                            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                                <ul className="divide-y divide-gray-200">
                                    {cafes.map((cafe) => (
                                        <li key={cafe.id} className="px-6 py-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-lg font-medium text-gray-900">{cafe.name}</h3>
                                                    <p className="text-sm text-gray-500">{cafe.description}</p>
                                                    <p className="text-sm text-gray-500">{cafe.address}</p>
                                                    <div className="mt-2 flex space-x-4 text-sm text-gray-500">
                                                        <span>Menu Items: {cafe.stats?.menuItems || 0}</span>
                                                        <span>Orders: {cafe.stats?.orders || 0}</span>
                                                        <span>Tables: {cafe.stats?.tables || 0}</span>
                                                        <span>Waiters: {cafe.stats?.waiters || 0}</span>
                                                    </div>
                                                </div>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleDeleteCafe(cafe.id)}
                                                        className="text-red-600 hover:text-red-800"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Users Tab */}
                    {activeTab === 'users' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-semibold text-gray-900">Users Management</h2>
                                <button
                                    onClick={() => setShowAddUserModal(true)}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                                >
                                    Add New User
                                </button>
                            </div>

                            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                                <ul className="divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <li key={user.id} className="px-6 py-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-lg font-medium text-gray-900">{user.name}</h3>
                                                    <p className="text-sm text-gray-500">@{user.username}</p>
                                                    <p className="text-sm text-gray-500">Role: {user.role}</p>
                                                    <p className="text-sm text-gray-500">Cafe: {user.cafe?.name || 'N/A'}</p>
                                                </div>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleDeleteUser(user.id)}
                                                        className="text-red-600 hover:text-red-800"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Cafe Modal */}
            {showAddCafeModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Cafe</h3>
                            <form onSubmit={handleAddCafe}>
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Cafe Name"
                                        value={newCafe.name}
                                        onChange={(e) => setNewCafe({...newCafe, name: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    />
                                    <textarea
                                        placeholder="Description"
                                        value={newCafe.description}
                                        onChange={(e) => setNewCafe({...newCafe, description: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        rows="3"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Address"
                                        value={newCafe.address}
                                        onChange={(e) => setNewCafe({...newCafe, address: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Phone"
                                        value={newCafe.phone}
                                        onChange={(e) => setNewCafe({...newCafe, phone: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                    <input
                                        type="email"
                                        placeholder="Email"
                                        value={newCafe.email}
                                        onChange={(e) => setNewCafe({...newCafe, email: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddCafeModal(false)}
                                        className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        Add Cafe
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Add User Modal */}
            {showAddUserModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Add New User</h3>
                            <form onSubmit={handleAddUser}>
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Username"
                                        value={newUser.username}
                                        onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    />
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        value={newUser.name}
                                        onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    />
                                    <select
                                        value={newUser.role}
                                        onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="waiter">Waiter</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <select
                                        value={newUser.cafe_id}
                                        onChange={(e) => setNewUser({...newUser, cafe_id: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        required
                                    >
                                        <option value="">Select Cafe</option>
                                        {cafes.map((cafe) => (
                                            <option key={cafe.id} value={cafe.id}>{cafe.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddUserModal(false)}
                                        className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                    >
                                        Add User
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard; 