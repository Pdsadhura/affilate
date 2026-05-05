'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SuperAdminDashboard() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      router.push('/login');
      return;
    }

    const user = JSON.parse(userStr);
    if (user.role !== 'superadmin') {
      router.push('/admin');
      return;
    }

    // Fetch admins
    fetch('http://localhost:5001/api/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch admins');
        return res.json();
      })
      .then(data => setAdmins(data))
      .catch(err => {
        console.error(err);
        if (err.message.includes('Failed to fetch')) router.push('/login');
      });
  }, [refresh, router]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:5001/api/users', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create admin');

      setEmail('');
      setPassword('');
      setRefresh(r => r + 1);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin account?')) return;
    
    const token = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:5001/api/users/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRefresh(r => r + 1);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 text-gray-800">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow border-l-4 border-purple-600">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Super Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage platform administrators</p>
          </div>
          <div className="flex gap-4 items-center">
            <Link href="/" className="text-purple-600 hover:underline">View Live Site</Link>
            <button onClick={handleLogout} className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <form onSubmit={handleCreateAdmin} className="bg-white shadow rounded-lg p-6 space-y-4">
              <h3 className="text-xl font-bold border-b pb-2 mb-4">Create New Admin</h3>
              {error && <div className="bg-red-50 text-red-600 p-3 rounded">{error}</div>}
              
              <div>
                <label className="block text-sm font-medium">Email</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" placeholder="admin@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium">Password</label>
                <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
              </div>
              <div className="pt-4">
                <button disabled={loading} type="submit" className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:bg-purple-300">
                  {loading ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
          
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-bold border-b pb-2 mb-4">Admin Accounts</h2>
              {admins.length === 0 ? (
                <p className="text-gray-500 italic">No admin accounts created yet.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {admins.map(admin => (
                    <li key={admin._id} className="py-4 flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="bg-purple-100 text-purple-600 w-10 h-10 rounded-full flex items-center justify-center font-bold">
                          {admin.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold">{admin.email}</p>
                          <p className="text-xs text-gray-500">Role: {admin.role}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteAdmin(admin._id)}
                        className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-md transition"
                      >
                        Revoke Access
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
