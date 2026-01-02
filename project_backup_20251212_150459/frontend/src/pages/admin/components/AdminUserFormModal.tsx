import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { User, UserRole } from '../../../types';
import Modal from '../../../components/Modal';
import { useToast } from '../../../contexts/ToastContext';
import { useAdmin } from '../../../contexts/AdminContext';

interface AdminUserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingUser: User | null;
    onSubmitSuccess: () => void;
}

const initialUserFormData: Omit<User, 'id' | 'password'> & { password?: string } = {
    username: '',
    email: '',
    role: UserRole.USER,
    name: '',
    contactNumber: '',
    profilePictureUrl: '',
    password: '',
};
  
// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";

const AdminUserFormModal: React.FC<AdminUserFormModalProps> = ({ isOpen, onClose, editingUser, onSubmitSuccess }) => {
    const { adminCreateUserInContext, adminUpdateUserInContext } = useAdmin();
    const { addToast } = useToast();
    const [formData, setFormData] = useState(initialUserFormData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (editingUser) {
            setFormData({
                username: editingUser.username,
                email: editingUser.email,
                role: editingUser.role,
                name: editingUser.name || '',
                contactNumber: editingUser.contactNumber || '',
                profilePictureUrl: editingUser.profilePictureUrl || '',
                password: '', 
            });
        } else {
            setFormData(initialUserFormData);
        }
    }, [editingUser, isOpen]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value) || 0 : value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const { password, ...dataToSubmit } = formData;
    
        if (!dataToSubmit.username || dataToSubmit.username.trim().length < 3) {
          addToast('Username must be at least 3 characters long.', "error");
          setIsLoading(false);
          return;
        }
        if (!/^[a-zA-Z0-9_]+$/.test(dataToSubmit.username.trim())) {
            addToast("Username can only contain letters, numbers, and underscores.", "error");
            setIsLoading(false);
            return;
        }
    
        let success = false;
        if (editingUser) {
          success = await adminUpdateUserInContext(editingUser.id, dataToSubmit);
        } else {
          if (!password || password.length < 6) {
            addToast('Password must be at least 6 characters.', "error");
            setIsLoading(false);
            return;
          }
          success = await adminCreateUserInContext({ ...dataToSubmit, password });
        }

        setIsLoading(false);
        if (success) {
            onSubmitSuccess();
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={editingUser ? 'Edit User' : 'Add New User'} maxWidthClass="max-w-lg">
            <form onSubmit={handleSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
                <div>
                    <label htmlFor="user-username" className={labelStyle}>Username</label>
                    <input type="text" id="user-username" name="username" value={formData.username} onChange={handleChange} required className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="user-email" className={labelStyle}>Email</label>
                    <input type="email" id="user-email" name="email" value={formData.email} onChange={handleChange} required className={inputStyle}/>
                </div>
                {!editingUser && (
                <div>
                    <label htmlFor="user-password" className={labelStyle}>Password (leave blank to keep unchanged for edit)</label>
                    <input type="password" id="user-password" name="password" value={formData.password || ''} onChange={handleChange} required={!editingUser} className={inputStyle}/>
                </div>
                )}
                <div>
                    <label htmlFor="user-name" className={labelStyle}>Full Name (Optional)</label>
                    <input type="text" id="user-name" name="name" value={formData.name || ''} onChange={handleChange} className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="user-contactNumber" className={labelStyle}>Contact Number (Optional)</label>
                    <input type="text" id="user-contactNumber" name="contactNumber" value={formData.contactNumber || ''} onChange={handleChange} className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="user-profilePictureUrl" className={labelStyle}>Profile Picture URL (Optional)</label>
                    <input type="url" id="user-profilePictureUrl" name="profilePictureUrl" value={formData.profilePictureUrl || ''} onChange={handleChange} className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="user-role" className={labelStyle}>Role</label>
                    <select id="user-role" name="role" value={formData.role} onChange={handleChange} className={inputStyle}>
                        <option value={UserRole.USER}>User</option>
                        <option value={UserRole.ADMIN}>Admin</option>
                    </select>
                </div>
                <button type="submit" className={`${buttonStyle} w-full mt-2`} disabled={isLoading}>
                    {isLoading ? 'Saving...' : (editingUser ? 'Save Changes' : 'Create User')}
                </button>
            </form>
        </Modal>
    );
};

export default AdminUserFormModal;
