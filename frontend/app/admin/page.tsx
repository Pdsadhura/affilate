'use client';

import { useState, useEffect } from 'react';
import AdminProductForm from '@/components/AdminProductForm';
import Link from 'next/link';

export default function AdminDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [token, setToken] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!storedToken || !userStr) {
      window.location.href = '/login';
      return;
    }
    
    setToken(storedToken);

    fetch('http://localhost:5001/api/products', {
      headers: { 'Authorization': `Bearer ${storedToken}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthenticated');
        return res.json();
      })
      .then(data => setProducts(data))
      .catch(err => {
        console.error(err);
        window.location.href = '/login';
      });
  }, [refresh]);

  const handleDelete = async (slugId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`http://localhost:5001/api/products/${slugId}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRefresh(r => r + 1);
      if (editingProduct?.slugId === slugId) setEditingProduct(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    // Scroll to top where the form is (optional but good for UX)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleSuccess = () => {
    setEditingProduct(null);
    setRefresh(r => r + 1);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 text-gray-800">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-lg shadow gap-4">
          <h1 className="text-3xl font-extrabold text-indigo-900">Affiliate Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Link href="/" className="text-indigo-600 hover:underline">View Live Site</Link>
            <button onClick={handleLogout} className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <div className="lg:col-span-1 sticky top-8">
            <AdminProductForm 
              onSuccess={handleSuccess} 
              initialData={editingProduct} 
              onCancelEdit={() => setEditingProduct(null)} 
            />
          </div>
          
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-bold border-b pb-4 mb-4">Your Products</h2>
              {products.length === 0 ? (
                <p className="text-gray-500 italic">No products added yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Category</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Price</th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {products.map(p => (
                        <tr key={p._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="h-16 w-16 relative rounded overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                               {p.images && p.images[0] ? (
                                  <img src={p.images[0]} alt="" className="object-cover w-full h-full" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/64?text=Error')} />
                               ) : (
                                  <span className="w-full h-full flex items-center justify-center text-xs text-gray-400">None</span>
                               )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-gray-900 line-clamp-1">{p.title}</div>
                            <div className="text-xs text-gray-500 mb-2">/{p.slugId}</div>
                            <div className="flex gap-2">
                              <Link href={`/product/${p.slugId}`} target="_blank" className="text-indigo-600 hover:text-indigo-900 text-xs font-medium hover:underline">Preview</Link>
                              <span className="text-gray-300">|</span>
                              <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/product/${p.slugId}`)} className="text-gray-500 hover:text-gray-800 text-xs font-medium hover:underline">Copy Link</button>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                            <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">{p.category}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 hidden sm:table-cell">
                            {p.price ? `₹${p.price}` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                            <button 
                              onClick={() => handleEdit(p)}
                              className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-md hover:bg-indigo-100 transition"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleDelete(p.slugId)}
                              className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1.5 rounded-md hover:bg-red-100 transition"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
