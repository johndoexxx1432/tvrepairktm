import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';

const AdminActivityLog: React.FC = () => {
  const { activityLogs } = useAdmin();

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Activity Log</h2>
      <div className="overflow-x-auto max-h-[600px] border rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-2 py-2 text-left font-medium text-gray-500 tracking-wider">Time</th>
              <th className="px-2 py-2 text-left font-medium text-gray-500 tracking-wider">User</th>
              <th className="px-2 py-2 text-left font-medium text-gray-500 tracking-wider">Action</th>
              <th className="px-2 py-2 text-left font-medium text-gray-500 tracking-wider">Description</th>
              <th className="px-2 py-2 text-left font-medium text-gray-500 tracking-wider">Target ID</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activityLogs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-2 py-1.5 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">{log.userEmail || log.userId}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">
                  <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                    log.actionType.includes('UPDATE') || log.actionType.includes('EDIT') ? 'bg-yellow-100 text-yellow-800' :
                    log.actionType.includes('CREATE') || log.actionType.includes('ADD') || log.actionType.includes('REGISTER') ? 'bg-green-100 text-green-800' :
                    log.actionType.includes('DELETE') ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {log.actionType}
                  </span>
                </td>
                <td className="px-2 py-1.5">{log.description}</td>
                <td className="px-2 py-1.5 whitespace-nowrap">{log.targetId?.slice(-8) || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminActivityLog;
