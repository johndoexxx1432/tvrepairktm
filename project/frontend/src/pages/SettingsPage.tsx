import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import LoadingSpinner from "@/components/LoadingSpinner";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { useToast } from "@/contexts/ToastContext";
import { AppSettings } from "@/types";

const SettingsPage: React.FC = () => {
  const { appSettings, updateAppSettings, updateUserPreferences } = useSettings();
  const { currentUser } = useAuth();
  const { addToast } = useToast();

  const [tempPrimary, setTempPrimary] = useState("");
  const [tempBackground, setTempBackground] = useState("");
  const [tempText, setTempText] = useState("");
  const profileInitial = (currentUser?.name || currentUser?.username || "U").trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const prefersDark =
      appSettings.theme === "dark" ||
      (appSettings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (appSettings.customThemeColors) {
      setTempPrimary(appSettings.customThemeColors.primary);
      setTempBackground(appSettings.customThemeColors.background);
      setTempText(appSettings.customThemeColors.text);
      return;
    }

    setTempPrimary(prefersDark ? "#3B82F6" : "#2563EB");
    setTempBackground(prefersDark ? "#1f2937" : "#ffffff");
    setTempText(prefersDark ? "#f3f4f6" : "#1f2937");
  }, [appSettings.customThemeColors, appSettings.theme]);

  const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    updateAppSettings({ theme: event.target.value as AppSettings["theme"] });
  };

  const handleNotificationPreferenceChange = async () => {
    if (!currentUser) return;
    await updateUserPreferences({
      enableInAppNotifications: !(currentUser.preferences?.enableInAppNotifications !== false),
    });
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
    const prefersDark =
      appSettings.theme === "dark" ||
      (appSettings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTempPrimary(prefersDark ? "#3B82F6" : "#2563EB");
    setTempBackground(prefersDark ? "#1f2937" : "#ffffff");
    setTempText(prefersDark ? "#f3f4f6" : "#1f2937");
    addToast("Theme colors have been reset.", "info");
  };

  const sectionCardClasses = "bg-white shadow-lg rounded-xl p-6 md:p-8";
  const sectionTitleClasses = "text-2xl font-semibold text-gray-800 mb-6";
  const labelClasses = "block text-sm font-medium text-gray-700";
  const inputBaseClasses = "mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500";
  const toggleSwitchBaseClasses = "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2";
  const toggleSwitchKnobClasses = "inline-block h-4 w-4 transform rounded-full bg-white transition-transform";
  const inAppNotificationsEnabled = currentUser?.preferences?.enableInAppNotifications !== false;

  if (!currentUser) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-center text-3xl font-bold text-gray-800">Settings</h1>
      <div className="mx-auto max-w-4xl space-y-8">
        <section className={sectionCardClasses}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {currentUser.profilePictureUrl ? (
                <img
                  src={currentUser.profilePictureUrl}
                  alt="Profile"
                  className="h-20 w-20 rounded-full object-cover shadow"
                />
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-semibold text-indigo-700 shadow"
                  aria-label="Profile placeholder"
                >
                  {profileInitial}
                </div>
              )}
              <div>
                <h2 className="text-2xl font-semibold text-gray-800">Profile details</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage your display name, contact number, and profile image from your profile page.
                </p>
                <p className="mt-2 text-sm text-gray-700">
                  Signed in as <span className="font-semibold">{currentUser.email}</span>
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Edit Profile
            </Link>
          </div>
        </section>

        <section className={sectionCardClasses}>
          <h2 className={sectionTitleClasses}>Appearance</h2>
          <div className="space-y-6">
            <div>
              <label htmlFor="theme" className={labelClasses}>Theme</label>
              <select id="theme" value={appSettings.theme} onChange={handleThemeChange} className={inputBaseClasses}>
                <option value="system">System default</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <div>
              <p className={labelClasses}>Font size</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["sm", "md", "lg"] as AppSettings["fontSize"][]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => updateAppSettings({ fontSize: size })}
                    className={`rounded-md border px-4 py-2 text-sm font-semibold ${
                      appSettings.fontSize === size
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {size.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4">
              <div>
                <p className="font-medium text-gray-700">Reduce motion</p>
                <p className="text-sm text-gray-500">Limit non-essential animations in the interface.</p>
              </div>
              <button
                type="button"
                onClick={() => updateAppSettings({ reduceMotion: !appSettings.reduceMotion })}
                className={`${toggleSwitchBaseClasses} ${appSettings.reduceMotion ? "bg-indigo-600" : "bg-gray-300"}`}
                aria-pressed={appSettings.reduceMotion}
              >
                <span className={`${toggleSwitchKnobClasses} ${appSettings.reduceMotion ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>

            <div>
              <h3 className="font-medium text-gray-700">Custom theme colors</h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className={labelClasses}>
                  Primary
                  <input type="color" value={tempPrimary} onChange={(event) => setTempPrimary(event.target.value)} className="mt-2 h-10 w-full rounded border border-gray-300" />
                </label>
                <label className={labelClasses}>
                  Background
                  <input type="color" value={tempBackground} onChange={(event) => setTempBackground(event.target.value)} className="mt-2 h-10 w-full rounded border border-gray-300" />
                </label>
                <label className={labelClasses}>
                  Text
                  <input type="color" value={tempText} onChange={(event) => setTempText(event.target.value)} className="mt-2 h-10 w-full rounded border border-gray-300" />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={handleApplyCustomColors} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                  Apply Colors
                </button>
                <button type="button" onClick={handleResetCustomColors} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Reset Colors
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className={sectionCardClasses}>
          <h2 className={sectionTitleClasses}>Notifications</h2>
          <div className="flex items-center justify-between rounded-lg border border-gray-100 p-4">
            <div>
              <p className="font-medium text-gray-700">In-app notifications</p>
              <p className="text-sm text-gray-500">Receive repair updates and account alerts while using the app.</p>
            </div>
            <button
              type="button"
              onClick={handleNotificationPreferenceChange}
              className={`${toggleSwitchBaseClasses} ${inAppNotificationsEnabled ? "bg-indigo-600" : "bg-gray-300"}`}
              aria-pressed={inAppNotificationsEnabled}
            >
              <span className={`${toggleSwitchKnobClasses} ${inAppNotificationsEnabled ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>
        </section>

        <section className={sectionCardClasses}>
          <h2 className={sectionTitleClasses}>Account</h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-medium text-gray-700">Password</h3>
              <p className="text-sm text-gray-500">Update your password regularly to keep your account secure.</p>
            </div>
            <Link to="/change-password" className="rounded-md border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-800">
              Change Password
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
