import React, { createContext, useContext, useState } from "react";
import * as api from '../services/apiService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { AppSettings, UserPreferences } from '../types';

interface SettingsContextType {
  appSettings: AppSettings;
  updateAppSettings: (settings: Partial<AppSettings>) => void;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => Promise<UserPreferences | undefined>;
}

const defaultAppSettings: AppSettings = { 
  theme: 'system', 
  reduceMotion: false,
  fontSize: 'md',
  customThemeColors: null,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// ⬇️ FIXED: A REAL PROVIDER COMPONENT
export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const { addToast } = useToast();
  const { currentUser, manuallySetCurrentUser } = useAuth();
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings);

  const updateAppSettings = (settings: Partial<AppSettings>) => {
    setAppSettings(prev => ({...prev, ...settings})); 
    addToast("Appearance settings updated.", "info");
  };

  const updateUserPreferences = async (preferences: Partial<UserPreferences>) => {
    if (!currentUser) {
      addToast("You must be logged in to save preferences.", "warning");
      return undefined;
    }
    try {
      const updatedPrefs = await api.updateMyPreferences(preferences);
      manuallySetCurrentUser({...currentUser, preferences: updatedPrefs});
      addToast("Preferences saved.", "success");
      return updatedPrefs;
    } catch(error: any) {
      addToast(error.message || "Failed to save preferences.", 'error');
      return undefined;
    }
  };

  return (
    <SettingsContext.Provider value={{ appSettings, updateAppSettings, updateUserPreferences }}>
      {children}
    </SettingsContext.Provider>
  );
};

// consumer hook
export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
};
