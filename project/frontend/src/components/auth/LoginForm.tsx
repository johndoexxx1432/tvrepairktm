import React, { FormEvent, useState } from "react";

import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { SOCIAL_LOGIN_ENABLED } from "@/constants";

// Icons
const EyeIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"> <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /> <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /> </svg> );
const EyeSlashIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"> <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243l-.01.01" /> </svg> );
const GoogleIcon = () => (<svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.686 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>);
const FacebookIcon = () => (<svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.128 22 16.991 22 12z"/></svg>);
const XIcon = () => (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 300 300"><path d="M178.57 127.15 290.27 0h-26.46l-97.03 110.38L89.34 0H0l117.13 166.94L0 300.25h26.46l102.4-116.59 81.8 116.59h89.34L178.57 127.15Zm-20.75 24.23-6.61-9.42-94.1-134.02h40.19l76.99 109.43 6.61 9.42 98.24 139.7h-40.19l-79.08-112.62Z" /></svg>);
const GitHubIcon = () => (<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.165 6.839 9.491.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.031-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.03 1.595 1.03 2.688 0 3.848-2.338 4.695-4.566 4.942.359.308.678.92.678 1.852 0 1.338-.012 2.419-.012 2.745 0 .267.18.577.688.48C19.135 20.165 22 16.418 22 12A10 10 0 0012 2z" clipRule="evenodd" /></svg>);

interface LoginFormProps {
  onLoginSuccess: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const { login, loginWithGoogle, loginWithFacebook, loginWithX, loginWithGitHub } = useAuth();
  const [isSubmitting, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    console.log("Sending login request:", { email, password });
    try {
      const success = await login(email, password);
      if (success) {
        onLoginSuccess();
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "An error occurred during login.");
    }
    setIsLoading(false);
  };

  const handleSocialLogin = async (providerFunc: () => Promise<boolean>) => {
    setIsLoading(true);
    setError(null);
    try {
      const success = await providerFunc();
      if (success) {
        onLoginSuccess();
      } else {
        setError("Social login failed.");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "An error occurred during social login.");
    }
    setIsLoading(false);
  };

  const inputClasses = "w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-gray-800";
  const passwordInputWrapperClasses = "relative";
  const passwordToggleClasses = "absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700 cursor-pointer";
  const buttonClasses = "w-full flex justify-center py-3 px-4 border border-transparent text-lg font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50";
  const socialButtonClasses = "flex items-center justify-center w-full py-2.5 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed";

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-bold text-gray-900">Sign in to your account</h2>
      {error && <div className="text-red-500 text-sm text-center">{error}</div>}
      <form className="space-y-6" onSubmit={handleLogin}>
        <input type="hidden" name="remember" defaultValue="true" />
        <div>
          <label htmlFor="login-email-address" className="sr-only">Email address or Username</label>
          <input id="login-email-address" name="email" type="text" autoComplete="email" required className={inputClasses} placeholder="Email or Username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className={passwordInputWrapperClasses}>
          <label htmlFor="login-password" className="sr-only">Password</label>
          <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className={inputClasses} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className={passwordToggleClasses} aria-label={showPassword ? "Hide password" : "Show password"}> {showPassword ? <EyeSlashIcon /> : <EyeIcon />} </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <Link to="/forgot-password" className="font-medium text-indigo-600 hover:text-indigo-500">
              Forgot your password?
            </Link>
          </div>
        </div>
        <div>
          <button type="submit" disabled={isSubmitting} className={buttonClasses}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
        <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or continue with social login</span></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={!SOCIAL_LOGIN_ENABLED} title={!SOCIAL_LOGIN_ENABLED ? "Social login is currently unavailable" : undefined} onClick={() => handleSocialLogin(loginWithGoogle)} className={socialButtonClasses}><GoogleIcon /><span className="ml-2">Google</span></button>
        <button type="button" disabled={!SOCIAL_LOGIN_ENABLED} title={!SOCIAL_LOGIN_ENABLED ? "Social login is currently unavailable" : undefined} onClick={() => handleSocialLogin(loginWithFacebook)} className={socialButtonClasses}><FacebookIcon /><span className="ml-2">Facebook</span></button>
        <button type="button" disabled={!SOCIAL_LOGIN_ENABLED} title={!SOCIAL_LOGIN_ENABLED ? "Social login is currently unavailable" : undefined} onClick={() => handleSocialLogin(loginWithX)} className={socialButtonClasses}><XIcon /><span className="ml-2">X / Twitter</span></button>
        <button type="button" disabled={!SOCIAL_LOGIN_ENABLED} title={!SOCIAL_LOGIN_ENABLED ? "Social login is currently unavailable" : undefined} onClick={() => handleSocialLogin(loginWithGitHub)} className={socialButtonClasses}><GitHubIcon /><span className="ml-2">GitHub</span></button>
      </div>
      {!SOCIAL_LOGIN_ENABLED && (
        <p className="text-center text-sm text-gray-500">
          Social login is currently disabled. Please use email or username and password.
        </p>
      )}
    </div>
  );
};

export default LoginForm;
