import React, { createContext, useContext, useEffect, useState, useCallback } from "react";





import { User, UserRole } from "../types";
import { useToast } from "./ToastContext";
import * as api from "../services/apiService";
import { GUEST_USER_ID, SOCIAL_LOGIN_ENABLED } from "../constants";
import { jwtDecode } from "jwt-decode";
//import axios from "axios";

declare global {
  interface Window {
    google?: any;
  }
}

interface DecodedToken {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  exp: number;
}

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  token: string | null;
  login: (email: string, password?: string) => Promise<boolean>;
  register: (
    username: string,
    name: string,
    email: string,
    password?: string,
    contactNumber?: string,
    profilePictureUrl?: string
  ) => Promise<boolean>;
  logout: () => void;
  isAdmin: boolean;
  userRole: UserRole | null;
  userId: string;
  updateUserProfile: (
    data: Partial<Pick<User, "name" | "contactNumber" | "profilePictureUrl">>
  ) => Promise<User | undefined>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  manuallySetCurrentUser: (user: User) => void;
  loginWithGoogle: () => Promise<boolean>;
  loginWithFacebook: () => Promise<boolean>;
  loginWithX: () => Promise<boolean>;
  loginWithGitHub: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

interface AuthProviderProps {
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  const logout = useCallback(() => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem("token");
    addToast("Logged out successfully.", "info");
  }, [addToast]);

  useEffect(() => {
    const tokenFromStorage = localStorage.getItem("token");
    const initializeAuth = async () => {
      if (!tokenFromStorage) {
        setIsLoading(false);
        return;
      }

      try {
        const decoded: DecodedToken = jwtDecode(tokenFromStorage);
        if (decoded.exp * 1000 < Date.now()) {
          logout();
          return;
        }

        const user = await api.getMe();
        setCurrentUser(user);
      } catch (error) {
        console.error("Invalid token or failed user fetch:", error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [logout]);

  const manuallySetCurrentUser = (user: User) => {
    setCurrentUser(user);
  };

  const login = useCallback(
    async (email: string, password?: string): Promise<boolean> => {
      if (!email || !password) {
        addToast("Email and password are required.", "error");
        return false;
      }
      try {
        const data = await api.login({ email, password });
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        addToast(`Welcome, ${data.user.name || data.user.username}!`, "success");
        return true;
      } catch (error: any) {
        const message =
          error?.response?.data?.message || error?.message || "Invalid credentials.";
        addToast(message, "error");
        return false;
      }
    },
    [addToast]
  );

  const register = useCallback(
    async (
      username: string,
      name: string,
      email: string,
      password?: string,
      contactNumber?: string,
      profilePictureUrl?: string
    ): Promise<boolean> => {
      if (!username || !name || !email || !password) {
        addToast("All fields are required.", "error");
        return false;
      }
      try {
        // ✅ Send a proper JSON object to the backend
        await api.register({
          username,
          name,
          email,
          password,
          contactNumber,
          profilePictureUrl,
        });

        addToast("Registration successful! Logging you in...", "success");
        return await login(email, password);
      } catch (error: any) {
        const message =
          error?.response?.data?.message || error?.message || "Registration failed.";
        addToast(message, "error");
        return false;
      }
    },
    [addToast, login]
  );

  const handleSocialLogin = async (
    provider: "google" | "facebook" | "x" | "github",
    providerToken: string
  ): Promise<boolean> => {
    if (!SOCIAL_LOGIN_ENABLED) {
      addToast("Social logins are temporarily unavailable.", "info");
      return false;
    }
    try {
      const data = await api.socialLogin(provider, providerToken);
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setCurrentUser(data.user);
      addToast(
        `Successfully signed in with ${provider} as ${
          data.user.name || data.user.username
        }!`,
        "success"
      );
      return true;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        `Social login with ${provider} failed.`;
      addToast(message, "error");
      return false;
    }
  };

  const loadGoogleIdentityScript = () =>
    new Promise<void>((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("Google login is only available in the browser."));
        return;
      }

      if (window.google?.accounts?.id) {
        resolve();
        return;
      }

      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://accounts.google.com/gsi/client"]'
      );

      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Failed to load Google SDK.")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Google SDK."));
      document.head.appendChild(script);
    });

  const loginWithGoogle = async (): Promise<boolean> => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId) {
      addToast("Google sign-in is not configured for this app.", "error");
      return false;
    }

    try {
      await loadGoogleIdentityScript();

      const idToken = await new Promise<string>((resolve, reject) => {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response: { credential?: string }) => {
            if (!response?.credential) {
              reject(new Error("Google did not return an identity token."));
              return;
            }
            resolve(response.credential);
          },
        });

        window.google.accounts.id.prompt((notification: any) => {
          if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
            reject(new Error("Google sign-in popup was closed or blocked."));
          }
        });
      });

      return handleSocialLogin("google", idToken);
    } catch (error: any) {
      const message = error?.message || "Google sign-in failed.";
      addToast(message, "error");
      return false;
    }
  };
  const loginWithFacebook = async () => {
    addToast("Facebook login is not configured yet.", "info");
    return false;
  };
  const loginWithX = async () => {
    addToast("X/Twitter login is not configured yet.", "info");
    return false;
  };
  const loginWithGitHub = async () => {
    addToast("GitHub login is not configured yet.", "info");
    return false;
  };

  const updateUserProfile = useCallback(
    async (
      data: Partial<Pick<User, "name" | "contactNumber" | "profilePictureUrl">>
    ): Promise<User | undefined> => {
      try {
        const updatedUser = await api.updateMyProfile(data);
        setCurrentUser(updatedUser);
        addToast("Profile updated successfully!", "success");
        return updatedUser;
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile.";
        addToast(message, "error");
        return undefined;
      }
    },
    [addToast]
  );

  const changePassword = useCallback(
    async (oldPassword: string, newPassword: string): Promise<boolean> => {
      try {
        await api.changeMyPassword(oldPassword, newPassword);
        addToast("Password changed successfully!", "success");
        return true;
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to change password.";
        addToast(message, "error");
        return false;
      }
    },
    [addToast]
  );

  const value: AuthContextType = {
    currentUser,
    isLoading,
    token,
    login,
    register,
    logout,
    isAdmin: currentUser?.role === UserRole.ADMIN,
    userRole: currentUser?.role || null,
    userId: currentUser?.id || GUEST_USER_ID,
    updateUserProfile,
    changePassword,
    manuallySetCurrentUser,
    loginWithGoogle,
    loginWithFacebook,
    loginWithX,
    loginWithGitHub,
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};
