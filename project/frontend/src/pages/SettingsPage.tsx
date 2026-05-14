import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { Link } from "react-router-dom";
import { useSettings } from "@/contexts/SettingsContext";
import { useAuth } from "@/contexts/AuthContext";
import { AppSettings, UserPreferences } from "../types"; 
import { uploadToCloudinary } from "../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import LoadingSpinner from "../components/LoadingSpinner";

const SettingsPage: React.FC = () => {
  const { 
    appSettings, updateAppSettings, updateUserPreferences, 
  } = useSettings(); 
  const { currentUser, updateUserProfile } = useAuth();
  const { addToast } = useToast();

  // Appearance states
  const [tempPrimary, setTempPrimary] = useState("");
  const [tempBackground, setTempBackground] = useState("");
  const [tempText, setTempText] = useState("");

  // Profile states
  const [profileFormData, setProfileFormData] = useState({
    name: "",
    contactNumber: "",
    profilePictureUrl: "",
  });
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [isUploadingProfilePic, setIsUploadingProfilePic] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const profileInitial = (currentUser?.name || currentUser?.username || "U").trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    if (appSettings.customThemeColors) {
      setTempPrimary(appSettings.customThemeColors.primary);
      setTempBackground(appSettings.customThemeColors.background);
      setTempText(appSettings.customThemeColors.text);
    } else {
      setTempPrimary(isCurrentlyDark ? "#3B82F6" : "#2563EB"); 
      setTempBackground(isCurrentlyDark ? "#1f2937" : "#ffffff"); 
      setTempText(isCurrentlyDark ? "#f3f4f6" : "#1f2937"); 
    }
  }, [appSettings.customThemeColors, appSettings.theme]);

  useEffect(() => {
    if (currentUser) {
      setProfileFormData({
        name: currentUser.name || "",
        contactNumber: currentUser.contactNumber || "",
        profilePictureUrl: currentUser.profilePictureUrl || "",
      });
      setProfilePicturePreview(currentUser.profilePictureUrl || null);
    }
  }, [currentUser]);


  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    updateAppSettings({ theme: event.target.value as AppSettings["theme"] });
  };

  const handleReduceMotionChange = () => {
    updateAppSettings({ reduceMotion: !appSettings.reduceMotion });
  };

  const handleNotificationPreferenceChange = () => {
    if (currentUser) {
      updateUserPreferences({ enableInAppNotifications: !(currentUser.preferences?.enableInAppNotifications !== false) });
    }
  };

  const handleFontSizeChange = (size: AppSettings["fontSize"]) => {
    updateAppSettings({ fontSize: size });
  };

  const handleApplyCustomColors = () => {
    updateAppSettings({
      customThemeColors: {
        primary: tempPrimary,
        background: tempBackground,
        text: tempText,
      },
    });
    addToast("Custom theme colors applied.", "success");
  };

  const handleResetCustomColors = () => {
    updateAppSettings({ customThemeColors: null });
    const isCurrentlyDark = appSettings.theme === "dark" || (appSettings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTempPrimary(isCurrentlyDark ? "#3B82F6" : "#2563EB");
    setTempBackground(isCurrentlyDark ? "#1f2937" : "#ffffff");
    setTempText(isCurrentlyDark ? "#f3f4f6" : "#1f2937");
    addToast("Theme colors have been reset.", "info");
  };
  
  const handleProfileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleProfilePictureFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (!file.type.startsWith("image/")) {
            addToast("Invalid file type. Please select an image.", "error");
            e.target.value = ""; return;
        }
        setProfilePictureFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setProfilePicturePreview(reader.result as string);
        reader.readAsDataURL(file);
        setProfileFormData(prev => ({ ...prev, profilePictureUrl: "" })); 
    } else {
        setProfilePictureFile(null);
        setProfilePicturePreview(currentUser?.profilePictureUrl || null);
    }
  };
  
  const clearProfilePictureSelection = () => {
    setProfilePictureFile(null);
    setProfilePicturePreview(currentUser?.profilePictureUrl || null);
    const fileInput = document.getElementById("settingsProfilePictureFile") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
    setProfileFormData(prev => ({ ...prev, profilePictureUrl: currentUser?.profilePictureUrl || "" }));
  };

  const handleProfileSaveChanges = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsUpdatingProfile(true);

    let newProfilePicUrl = profileFormData.profilePictureUrl; 

    if (profilePictureFile) {
      setIsUploadingProfilePic(true);
      try {
        newProfilePicUrl = await uploadToCloudinary(profilePictureFile, "image");
      } catch (uploadError: any) {
        addToast(`Profile picture upload failed: ${uploadError.message || "Ensure Cloudinary is configured."}`, "error");
        setIsUpdatingProfile(false); setIsUploadingProfilePic(false); return;
      }
      setIsUploadingProfilePic(false);
    }
    
    const dataToUpdate: Partial<Pick<typeof profileFormData, "name" | "contactNumber" | "profilePictureUrl">> = {};
    if (profileFormData.name !== (currentUser.name || "")) dataToUpdate.name = profileFormData.name;
    if (profileFormData.contactNumber !== (currentUser.contactNumber || "")) dataToUpdate.contactNumber = profileFormData.contactNumber;
    if (newProfilePicUrl !== (currentUser.profilePictureUrl || "")) dataToUpdate.profilePictureUrl = newProfilePicUrl;
    
    try {
      if (Object.keys(dataToUpdate).length > 0) {
        await updateUserProfile(dataToUpdate);
      } else {
        addToast("No changes to save.", "info");
      }
    } catch (error) {
      console.error("Profile update failed:", error);
      addToast("Failed to update profile.", "error");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const inputBaseClasses = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm";
  const sectionCardClasses = "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8";
  const sectionTitleClasses = "text-2xl font-semibold text-gray-800 mb-6";
  const labelClasses = "block text-sm font-medium text-gray-700";
  const toggleContainerClasses = "flex items-center justify-between py-3";
  const toggleLabelClasses = "font-medium text-gray-700";
  const toggleSwitchBaseClasses = "relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500";
  const toggleSwitchKnobClasses = "inline-block w-4 h-4 transform bg-white rounded-full transition-transform";
  const colorInputContainerClasses = "grid grid-cols-1 sm:grid-cols-3 gap-4 items-end";

  if (!currentUser) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Profile & Settings</h1>
      <div className="max-w-4xl mx-auto space-y-12">
        <section className={sectionCardClasses}>
          <h2 className={sectionTitleClasses}>Profile Information</h2>
          <form onSubmit={handleProfileSaveChanges} className="space-y-6">
            <div>
              <label htmlFor="name" className={labelClasses}>Full Name</label>
              <input type="text" id="name" name="name" value={profileFormData.name} onChange={handleProfileInputChange} className={inputBaseClasses}/>
            </div>
            <div>
              <label htmlFor="contactNumber" className={labelClasses}>Contact Number</label>
              <input type="tel" id="contactNumber" name="contactNumber" value={profileFormData.contactNumber} onChange={handleProfileInputChange} className={inputBaseClasses}/>
            </div>
            <div>
              <label className={labelClasses}>Profile Picture</label>
              <div className="mt-2 flex items-center space-x-4">
                {profilePicturePreview ? (
                  <img src={profilePicturePreview} alt="Profile preview" className="h-20 w-20 rounded-full object-cover shadow"/>
                ) : (
                  <div className="h-20 w-20 rounded-full bg-indigo-100 text-indigo-700 shadow flex items-center justify-center text-2xl font-semibold" aria-label="Profile preview placeholder">
                    {profileInitial}
                  </div>
                )}
                <div className="flex-grow">
                  <input type="file" id="settingsProfilePictureFile" accept="image/*" onChange={handleProfilePictureFileChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
                  {profilePictureFile && <button type="button" onClick={clearProfilePictureSelection} className="mt-1 text-xs text-red-600 hover:underline">Clear selection</button>}
                </div>
              </div>
            </div>
            <div className="text-right">
              <button type="submit" disabled={isUpdatingProfile || isUploadingProfilePic} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-md shadow-sm transition duration-150 ease-in-out disabled:opacity-60">
                {isUploadingProfilePic ? "Uploading..." : isUpdatingProfile ? "Saving..." : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </section>
        
        <section className={sectionCardClasses}>
          <h2 className={sectionTitleClasses}>Account</h2>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium text-gray-700">Password</h3>
              <p className="text-sm text-gray-500">Update your password for security.</p>
            </div>
            <Link to="/change-password" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 border border-indigo-600 px-4 py-2 rounded-md hover:bg-indigo-50 transition-colors">Change Password</Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
