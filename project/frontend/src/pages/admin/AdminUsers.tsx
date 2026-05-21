import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/contexts/AdminContext";
import { User } from "../../types";
import AdminUserFormModal from "./components/AdminUserFormModal";
import { ADMIN_EMAIL } from "../../constants";
import { useToast } from "@/contexts/ToastContext";
import { useSearchParams } from "react-router-dom";

// Common Styles
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded-md";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded-md";

const AdminUsers: React.FC = () => {
  const { allUsers, adminDeleteUserInContext } = useAdmin();
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    const modal = searchParams.get("modal");
    const id = searchParams.get("id");
    if (modal === "add") {
      setEditingUser(null);
      setIsUserModalOpen(true);
    } else if (modal === "edit" && id) {
      const user = allUsers.find((item) => item.id === id) || null;
      setEditingUser(user);
      setIsUserModalOpen(Boolean(user));
    } else {
      setEditingUser(null);
      setIsUserModalOpen(false);
    }
  }, [searchParams, allUsers]);

  const openUserModal = (user?: User) => {
    const params = new URLSearchParams(searchParams);
    params.set("modal", user ? "edit" : "add");
    if (user) params.set("id", user.id);
    else params.delete("id");
    setSearchParams(params);
  };

  const closeModal = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("modal");
    params.delete("id");
    setSearchParams(params);
  }
  
  const handleDeleteUser = async (userId: string, userEmail?: string) => {
    if (userEmail === ADMIN_EMAIL) {
      addToast("Cannot delete the main admin account.", "error");
      return;
    }
    if (currentUser?.id === userId) {
        addToast("You cannot delete your own account through this panel.", "error");
        return;
    }
    if (window.confirm(`Are you sure you want to delete user ${userEmail || userId}?`)) {
      await adminDeleteUserInContext(userId);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Manage Users</h2>
        <button onClick={() => openUserModal()} className={buttonStyle}>
          Add New User
        </button>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 text-sm">
            {allUsers.map(user => (
              <tr key={user.id}>
                <td className="px-4 py-2 whitespace-nowrap">{user.name || user.username}</td>
                <td className="px-4 py-2 whitespace-nowrap">{user.email}</td>
                <td className="px-4 py-2 whitespace-nowrap">{user.role}</td>
                <td className="px-4 py-2 whitespace-nowrap space-x-2">
                  <button onClick={() => openUserModal(user)} className={editButtonStyle}>Edit</button>
                  {(user.email !== ADMIN_EMAIL && user.id !== currentUser?.id) && (
                    <button onClick={() => handleDeleteUser(user.id, user.email)} className={deleteButtonStyle}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminUserFormModal 
        isOpen={isUserModalOpen} 
        onClose={closeModal} 
        editingUser={editingUser} 
        onSubmitSuccess={closeModal}
      />
    </div>
  );
};

export default AdminUsers;
