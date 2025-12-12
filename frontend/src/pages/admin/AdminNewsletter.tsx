import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';

const AdminNewsletter: React.FC = () => {
  const { newsletterSubscriptions, adminDeleteNewsletterSubscriptionInContext } = useAdmin();

  const handleDelete = (id: string, email: string) => {
    if (window.confirm(`Are you sure you want to delete the subscription for ${email}?`)) {
      adminDeleteNewsletterSubscriptionInContext(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Newsletter Subscriptions ({newsletterSubscriptions.length})</h2>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscription Date</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 text-sm">
            {newsletterSubscriptions.map(sub => (
              <tr key={sub.id}>
                <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-800">{sub.email}</td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-600">{new Date(sub.createdAt).toLocaleString()}</td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${sub.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {sub.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <button onClick={() => handleDelete(sub.id, sub.email)} className="bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded-md">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {newsletterSubscriptions.length === 0 && (
            <p className="text-center text-gray-500 p-4">No newsletter subscriptions yet.</p>
        )}
      </div>
    </div>
  );
};

export default AdminNewsletter;
