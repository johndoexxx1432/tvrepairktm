import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { useNavigate } from 'react-router-dom';

// This page's functionality has been merged into the SettingsPage.
// This component will redirect users to provide a consistent experience.
const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    navigate('/settings', { replace: true });
  }, [navigate]);

  return (
    <div className="text-center p-8">
      <p>Redirecting to settings...</p>
    </div>
  );
};
export default ProfilePage;
