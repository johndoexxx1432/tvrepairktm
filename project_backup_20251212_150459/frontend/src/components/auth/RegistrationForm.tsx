import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { uploadToCloudinary } from '../../utils/cloudinaryUploader';

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none"
       viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round"
          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5
             c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639
             C20.577 16.49 16.64 19.5 12 19.5
             c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const EyeSlashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none"
       viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round"
          d="M3.98 8.223A10.477 10.477 0 001.934 12
             C3.226 16.338 7.244 19.5 12 19.5
             c.993 0 1.953-.138 2.863-.395M6.228 6.228
             A10.45 10.45 0 01112 4.5
             c4.756 0 8.773 3.162 10.065 7.498
             a10.523 10.523 0 01-4.293 5.774
             M6.228 6.228L3 3m3.228 3.228l3.65 3.65
             m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65
             m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-.01.01" />
  </svg>
);

interface RegistrationFormProps {
  onRegisterSuccess: () => void;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ onRegisterSuccess }) => {
  const { register } = useAuth();
  const { addToast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    setIsSubmitting(true);

    let profilePicUrl: string | undefined = undefined;

    if (profilePicFile) {
      try {
        profilePicUrl = await uploadToCloudinary(profilePicFile, 'image');
      } catch (err: any) {
        addToast(`Profile picture upload failed: ${err.message || 'Cloudinary error.'}`, 'error');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const success = await register(
        username.trim(),
        name.trim(),
        email.trim(),
        password,
        contact.trim(),
        profilePicUrl || null
      );

      setIsSubmitting(false);

      if (success) onRegisterSuccess();
      else addToast("Registration failed. Please try again.", "error");

    } catch (err: any) {
      console.error("Registration error:", err);
      addToast("Registration failed due to server error.", "error");
      setIsSubmitting(false);
    }
  };

  const handleProfilePicFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setProfilePicPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-bold text-gray-900">Create a new account</h2>

      <form className="space-y-4" onSubmit={handleRegister}>
        
        <input
          type="text"
          name="username"
          placeholder="Username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full px-4 py-2 border rounded-md"
        />

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 border rounded-md"
        />

        <input
          type="email"
          name="email"
          placeholder="Email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border rounded-md"
        />

        <input
          type="tel"
          name="contact"
          placeholder="Contact Number (Optional)"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          className="w-full px-4 py-2 border rounded-md"
        />

        {/* PASSWORD */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-md"
          />
          <button
            type="button"
            className="absolute right-3 top-2"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
          </button>
        </div>

        {/* CONFIRM PASSWORD */}
        <input
          type={showPassword ? 'text' : 'password'}
          name="confirmPassword"
          required
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-md"
        />

        {/* PROFILE PIC */}
        <div>
          <label className="text-sm font-medium">Profile Picture (Optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleProfilePicFileChange}
            className="w-full mt-1"
          />

          {profilePicPreview && (
            <img
              src={profilePicPreview}
              className="h-16 w-16 rounded-full mt-2 object-cover"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-indigo-600 text-white py-3 rounded-md"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>

      </form>
    </div>
  );
};

export default RegistrationForm;

