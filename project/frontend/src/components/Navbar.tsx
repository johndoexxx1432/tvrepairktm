import React, { useEffect, useState, useCallback, useContext, createContext, useRef } from "react";



import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "../types";
import NotificationBell from "./NotificationBell";
import { useContent } from "@/contexts/ContentContext";
import { usePWA } from "@/contexts/PWAContext";
import { PlusIcon, MagnifyingGlassIcon, HomeIcon, InformationCircleIcon, WrenchScrewdriverIcon, DocumentTextIcon, BookOpenIcon, LightBulbIcon, QuestionMarkCircleIcon, EnvelopeIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

// --- Professional Icon Components ---
const ProfessionalPhoneIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" />
    </svg>
);
const ProfessionalEmailIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <polyline points="3 7 12 13 21 7" />
    </svg>
);
const ProfessionalWhatsappIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
        <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
    </svg>
);
const ProfessionalMessengerIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M3 20l1.3 -3.9a9 8 0 1 1 3.4 2.9l-4.7 1" />
        <path d="M8 13l3 -2l2 2l3 -2" />
    </svg>
);
const TopBarIcon: React.FC<{ type: "phone" | "email" | "whatsapp" | "messenger" }> = ({ type }) => {
    switch (type) {
        case "phone": return <ProfessionalPhoneIcon />;
        case "email": return <ProfessionalEmailIcon />;
        case "whatsapp": return <ProfessionalWhatsappIcon />;
        case "messenger": return <ProfessionalMessengerIcon />;
        default: return null;
    }
    
};

const SocialAppIcon: React.FC<{ platform: "facebook" | "instagram" | "x" | "tiktok" | "threads" | "youtube" | "linkedin" }> = ({ platform }) => {
    const baseClasses = "h-5 w-5 rounded-full shadow-sm";

    switch (platform) {
        case "facebook":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="#1877F2" />
                    <path fill="#fff" d="M13.35 20v-7.12h2.39l.36-2.78h-2.75V8.33c0-.8.22-1.35 1.37-1.35h1.47V4.5c-.25-.03-1.13-.1-2.15-.1-2.13 0-3.58 1.3-3.58 3.7v2h-2.4v2.78h2.4V20h2.89z" />
                </svg>
            );
        case "instagram":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <defs>
                        <linearGradient id="igGradient" x1="0" y1="24" x2="24" y2="0">
                            <stop offset="0%" stopColor="#f58529" />
                            <stop offset="35%" stopColor="#dd2a7b" />
                            <stop offset="70%" stopColor="#8134af" />
                            <stop offset="100%" stopColor="#515bd4" />
                        </linearGradient>
                    </defs>
                    <rect x="1" y="1" width="22" height="22" rx="6" fill="url(#igGradient)" />
                    <rect x="6.3" y="6.3" width="11.4" height="11.4" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.8" />
                    <circle cx="17" cy="7" r="1.2" fill="#fff" />
                </svg>
            );
        case "x":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="#000" />
                    <path fill="#fff" d="M7 6h3.3l2.6 3.8L16.1 6H18l-4.2 4.9L18.3 18H15l-2.9-4.2L8.4 18H6.5l4.5-5.2z" />
                </svg>
            );
        case "tiktok":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="#000" />
                    <path fill="#25F4EE" d="M10 7.8v8.1a2.2 2.2 0 1 1-1.7-2.1v-2.3A4.4 4.4 0 1 0 12.2 16V10.6c.9.7 2 1.1 3.2 1.1V9.5A3.9 3.9 0 0 1 12 6h-2z" />
                    <path fill="#FE2C55" d="M11 6.8v8.1a2.2 2.2 0 1 1-1.7-2.1v.9a1.3 1.3 0 1 0 1 .9V8.9c.9.7 2 1.1 3.2 1.1v-.9A3.9 3.9 0 0 1 11 6.8z" />
                    <path fill="#fff" d="M11.6 6v8a2.2 2.2 0 1 1-1.7-2.1v-1.5a3.7 3.7 0 1 0 3.9 3.6v-4.3c.9.6 1.9.9 2.9.9V8.4A3.8 3.8 0 0 1 13.6 6h-2z" />
                </svg>
            );
        case "threads":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="#000" />
                    <path fill="#fff" d="M12.8 8.2c1.6 0 2.8.7 3.3 2 .2.6.3 1.2.3 1.9.8.2 1.4.9 1.4 1.8 0 1.5-1.4 2.7-3.4 2.7-1.1 0-2-.3-2.7-.9-.3.5-.9.8-1.8.8-1.8 0-3.1-1.3-3.1-3.1 0-1.9 1.4-3.1 3.5-3.1.7 0 1.5.1 2.4.3-.1-.8-.7-1.3-1.8-1.3-1 0-1.8.3-2.5 1l-1-1.4c.9-.9 2.1-1.4 3.5-1.4zm1.5 6.6c.8 0 1.4-.3 1.4-.8 0-.4-.3-.7-.9-.8-.1.5-.2 1.1-.5 1.6zm-4.2 1c.5 0 .9-.2 1.1-.7-.5-.4-.7-.9-.8-1.4-.7-.3-1.3-.4-1.8-.4-1 0-1.5.5-1.5 1.2 0 .8.6 1.3 1.5 1.3z" />
                </svg>
            );
        case "youtube":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000" />
                    <path fill="#fff" d="M10 9.2v5.6l5-2.8z" />
                </svg>
            );
        case "linkedin":
            return (
                <svg viewBox="0 0 24 24" className={baseClasses} aria-hidden="true">
                    <rect x="1" y="1" width="22" height="22" rx="4" fill="#0A66C2" />
                    <rect x="5.1" y="9.3" width="2.6" height="8.6" fill="#fff" />
                    <circle cx="6.4" cy="6.8" r="1.5" fill="#fff" />
                    <path fill="#fff" d="M9.3 9.3h2.5v1.2h.1c.4-.7 1.2-1.4 2.5-1.4 2.6 0 3.1 1.7 3.1 4v4.8H15v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3H9.3z" />
                </svg>
            );
        default:
            return null;
    }
};

const Tooltip: React.FC<{ href: string; text: string; children: React.ReactNode; targetBlank?: boolean }> = ({ href, text, children, targetBlank = false }) => {
    return (
        <div className="relative group flex items-center">
            <a
                href={href}
                target={targetBlank ? "_blank" : undefined}
                rel={targetBlank ? "noopener noreferrer" : undefined}
                className="flex items-center"
            >
                {children}
            </a>
            <div
                className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-max px-3 py-1.5 bg-gray-700 text-white text-xs font-semibold rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10"
            >
                {text}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-b-4 border-b-gray-700"></div>
            </div>
        </div>
    );
};

interface NavbarProps {
    onSearchClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearchClick }) => {
    const profileRoute = "/profile";
    const { currentUser, logout, isAdmin } = useAuth();
    const { contactContent } = useContent();
    const { isInstallable, triggerInstallPrompt } = usePWA();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const profileDropdownRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLElement>(null);

    const topBarPhone = contactContent?.contactInfo?.phones?.[0];
    const topBarEmail = contactContent?.contactInfo?.email;
    const topBarWhatsapp = contactContent?.contactInfo?.whatsapp;
    const topBarMessenger = contactContent?.contactInfo?.messenger;
    const topBarFacebookUrl = contactContent?.contactInfo?.facebookUrl;
    const topBarInstagramUrl = contactContent?.contactInfo?.instagramUrl;
    const topBarXUrl = contactContent?.contactInfo?.xUrl;
    const topBarTikTokUrl = contactContent?.contactInfo?.tiktokUrl;
    const topBarThreadsUrl = contactContent?.contactInfo?.threadsUrl;
    const topBarYoutubeUrl = contactContent?.contactInfo?.youtubeUrl;
    const topBarLinkedInUrl = contactContent?.contactInfo?.linkedinUrl;

    const socialLinks = [
        { platform: "facebook" as const, href: topBarFacebookUrl, tooltip: "Follow us on Facebook" },
        { platform: "instagram" as const, href: topBarInstagramUrl, tooltip: "Follow us on Instagram" },
        { platform: "x" as const, href: topBarXUrl, tooltip: "Follow us on X" },
        { platform: "tiktok" as const, href: topBarTikTokUrl, tooltip: "Follow us on TikTok" },
        { platform: "threads" as const, href: topBarThreadsUrl, tooltip: "Follow us on Threads" },
        { platform: "youtube" as const, href: topBarYoutubeUrl, tooltip: "Watch us on YouTube" },
        { platform: "linkedin" as const, href: topBarLinkedInUrl, tooltip: "Connect on LinkedIn" },
    ].filter((item) => Boolean(item.href));

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        setIsProfileDropdownOpen(false);
        navigate("/");
    };

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
        setIsProfileDropdownOpen(false);
    };

    const toggleProfileDropdown = () => setIsProfileDropdownOpen(!isProfileDropdownOpen);

    const handleLinkClick = () => {
        setIsMenuOpen(false);
        setIsProfileDropdownOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
                setIsProfileDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    
    useEffect(() => {
        const updateNavbarHeight = () => {
            const navbarHeight = headerRef.current?.offsetHeight ?? 112;
            document.documentElement.style.setProperty("--navbar-height", `${navbarHeight}px`);
        };

        updateNavbarHeight();
        window.addEventListener("resize", updateNavbarHeight);

        let resizeObserver: ResizeObserver | null = null;
        if (typeof ResizeObserver !== "undefined" && headerRef.current) {
            resizeObserver = new ResizeObserver(updateNavbarHeight);
            resizeObserver.observe(headerRef.current);
        }

        return () => {
            window.removeEventListener("resize", updateNavbarHeight);
            resizeObserver?.disconnect();
        };
    }, []);

    const getInitials = (name?: string, username?: string): string => {
        if (name) {
            const parts = name.split(" ");
            if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
            return name.substring(0, 2).toUpperCase();
        }
        return username ? username.substring(0, 2).toUpperCase() : "U";
    };

    const navLinks = [
        { to: "/", text: "Home", icon: <HomeIcon className="h-5 w-5" /> },
        { to: "/about", text: "About", icon: <InformationCircleIcon className="h-5 w-5" /> },
        { to: "/services", text: "Services", icon: <WrenchScrewdriverIcon className="h-5 w-5" /> },
        { to: "/records", text: "Records", icon: <DocumentTextIcon className="h-5 w-5" /> },
        { to: "/works", text: "Our Works", icon: <WrenchScrewdriverIcon className="h-5 w-5" /> },
        { to: "/blog", text: "Blog", icon: <BookOpenIcon className="h-5 w-5" /> },
        { to: "/tips", text: "Tips", icon: <LightBulbIcon className="h-5 w-5" /> },
        { to: "/faq", text: "FAQ", icon: <QuestionMarkCircleIcon className="h-5 w-5" /> },
        { to: "/contact", text: "Contact", icon: <EnvelopeIcon className="h-5 w-5" /> },
    ];

    const desktopLinkClasses = "px-2 py-1 text-xs font-medium text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-md transition-colors";
    const desktopLinkActive = "text-blue-600 bg-gray-100";
    const mobileIconClasses = "p-2 rounded-full text-black hover:bg-gray-100 hover:text-blue-600 transition-colors flex justify-center";
    const mobileIconActive = "text-blue-600 bg-gray-100";
    const sidebarLinkClasses = "block px-3 py-2 rounded-md text-base font-medium text-gray-800 hover:bg-gray-100 w-full flex items-center";
    const dropdownLinkClasses = "block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-600";
    const actionIconButtonClasses = "h-9 w-9 min-w-[36px] flex items-center justify-center rounded-full text-black hover:bg-gray-100 hover:text-blue-600 shadow-md shadow-gray-300";
   
    return (
        <header ref={headerRef} className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
            <style>
                {`
                    .brand-name {
                        font-size: clamp(0.75rem, 2.7vw, 1.2rem);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .bottom-icon {
                        width: clamp(12px, 5vw, 20px);
                        height: clamp(12px, 5vw, 20px);
                    }
                `}
            </style>
            {/* Top Line: Contact Info */}
            <div className="bg-white text-gray-800 text-xs py-1 border-b border-gray-200">
                <div className="container mx-auto px-4 flex justify-between items-center gap-2">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-wrap">
                        {topBarPhone && (
                            <Tooltip href={`tel:${topBarPhone}`} text="Give us a call">
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon type="phone" />
                                    <span className="hidden sm:inline">{topBarPhone}</span>
                                </div>
                            </Tooltip>
                        )}
                        {topBarEmail && (
                            <Tooltip href={`mailto:${topBarEmail}`} text="Send us an email">
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon type="email" />
                                    <span className="hidden sm:inline">{topBarEmail}</span>
                                </div>
                            </Tooltip>
                        )}
                        {topBarWhatsapp && (
                            <Tooltip href={`https://wa.me/${topBarWhatsapp.replace(/[^0-9]/g, "")}`} text="Chat on WhatsApp" targetBlank={true}>
                                <div className="flex items-center hover:text-green-600">
                                    <TopBarIcon type="whatsapp" />
                                </div>
                            </Tooltip>
                        )}
                        {topBarMessenger && (
                            <Tooltip href={`https://m.me/${topBarMessenger}`} text="Chat on Messenger" targetBlank={true}>
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon type="messenger" />
                                </div>
                            </Tooltip>
                        )}
                        {socialLinks.length > 0 && (
                            <div className="flex items-center gap-1.5 sm:gap-2 ml-1 sm:ml-2">
                                {socialLinks.map(({ platform, href, tooltip }) => (
                                    <Tooltip key={platform} href={href as string} text={tooltip} targetBlank={true}>
                                        <span className="inline-flex items-center justify-center transition-transform duration-200 hover:scale-110">
                                            <SocialAppIcon platform={platform} />
                                        </span>
                                    </Tooltip>
                                ))}
                            </div>
                        )}
                    </div>
                    <span className="hidden sm:block">TV Repair Experts in Kathmandu</span>
                </div>
            </div>
            {/* Middle Line: Brand, NavLinks (Desktop), Actions */}
            <div className="bg-white">
                <div className="container mx-auto px-3 sm:px-4 flex items-center justify-between gap-2 h-14">
                    <Link to="/" className="font-bold text-blue-600 brand-name flex-1 min-w-0 max-w-[calc(100%-210px)] sm:max-w-none sm:flex-none" onClick={handleLinkClick} aria-label="Home">
                        TV Repair Kathmandu
                    </Link>
                    <div className="hidden sm:flex items-center space-x-1 flex-wrap justify-center flex-1 min-w-0">
                        {navLinks.map(link => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                className={({ isActive }) => `${desktopLinkClasses} ${isActive ? desktopLinkActive : ""}`}
                                end={link.to === "/"}
                                onClick={handleLinkClick}
                                aria-label={link.text}
                            >
                                {link.text}
                            </NavLink>
                        ))}
                    </div>
                    <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
                        <Link
                            to="/repair"
                            className={actionIconButtonClasses}
                            title="Repair Request"
                            aria-label="Request a repair"
                            onClick={handleLinkClick}
                        >
                            <PlusIcon className="h-4 w-4" />
                        </Link>
                        <button
                            onClick={onSearchClick}
                            className={actionIconButtonClasses}
                            title="Easy Search"
                            aria-label="Search"
                        >
                            <MagnifyingGlassIcon className="h-4 w-4" />
                        </button>
                        {currentUser && (
                            <NotificationBell className={actionIconButtonClasses} iconClassName="h-4 w-4 text-black" />
                        )}
                        {isInstallable && (
                            <button
                                onClick={triggerInstallPrompt}
                                className="hidden sm:flex items-center gap-1.5 bg-purple-500 hover:bg-purple-600 px-3 py-1.5 rounded-md text-xs font-medium text-white shadow-md shadow-gray-300"
                                title="Install TV Repair Kathmandu App"
                                aria-label="Install app"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Install
                            </button>
                        )}
                        {currentUser ? (
                            <div className="relative" ref={profileDropdownRef}>
                                <button
                                    type="button"
                                    className="h-9 w-9 min-w-[36px] flex items-center justify-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white shadow-md shadow-gray-300"
                                    onClick={toggleProfileDropdown}
                                    aria-expanded={isProfileDropdownOpen}
                                    aria-haspopup="true"
                                    aria-label="Open user menu"
                                >
                                    <span className="sr-only">Open user menu</span>
                                    {currentUser.profilePictureUrl ? (
                                        <img src={currentUser.profilePictureUrl} alt="Profile" className="h-7 w-7 rounded-full object-cover" />
                                    ) : (
                                        <span className="h-7 w-7 rounded-full bg-blue-800 flex items-center justify-center text-xs font-medium text-white">
                                            {getInitials(currentUser.name, currentUser.username)}
                                        </span>
                                    )}
                                </button>
                                {isProfileDropdownOpen && (
                                    <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-xl shadow-lg py-1 bg-white dark:bg-gray-800 ring-1 ring-black dark:ring-gray-700 ring-opacity-5 focus:outline-none" role="menu" aria-orientation="vertical">
                                        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                                            <p className="text-sm text-gray-700 dark:text-gray-200">Signed in as</p>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{currentUser.name || currentUser.username}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentUser.email}</p>
                                            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 capitalize mt-1">{currentUser.role}</p>
                                        </div>
                                        <Link to="/records" className={dropdownLinkClasses} role="menuitem" onClick={handleLinkClick}>My Records</Link>
                                        <Link to={profileRoute} className={dropdownLinkClasses} role="menuitem" onClick={handleLinkClick}>My Profile / Settings</Link>
                                        {isAdmin && <Link to="/admin" className={dropdownLinkClasses} role="menuitem" onClick={handleLinkClick}>Admin Dashboard</Link>}
                                        <button onClick={handleLogout} className={`${dropdownLinkClasses} text-red-600 dark:hover:bg-red-600 dark:hover:text-white`} role="menuitem">Logout</button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to="/login" className="hidden sm:inline-block bg-green-500 hover:bg-green-600 px-3 py-1.5 rounded-md text-xs font-medium text-white shadow-md shadow-gray-300" onClick={handleLinkClick} aria-label="Login">
                                Login
                            </Link>
                        )}
                        <button
                            onClick={toggleMenu}
                            className={`${actionIconButtonClasses} sm:hidden`}
                            aria-controls="mobile-menu"
                            aria-expanded={isMenuOpen}
                            aria-label="Open menu"
                        >
                            {isMenuOpen ? <XMarkIcon className="h-4 w-4" /> : <Bars3Icon className="h-4 w-4" />}
                        </button>
                    </div>
                </div>
            </div>
            {/* Bottom Line: Icon Links (Mobile) */}
            <div className="bg-white border-t border-gray-200 sm:hidden">
                <div className="container mx-auto px-4 flex justify-around py-2">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `${mobileIconClasses} ${isActive ? mobileIconActive : ""}`}
                            end={link.to === "/"}
                            onClick={handleLinkClick}
                            title={link.text}
                            aria-label={link.text}
                        >
                            {React.cloneElement(link.icon, { className: "bottom-icon" })}
                        </NavLink>
                    ))}
                </div>
            </div>
            {/* Mobile Sidebar */}
            {isMenuOpen && (
                <div
                    className="fixed top-[var(--navbar-height,112px)] inset-x-0 bottom-0 bg-black bg-opacity-50 z-40 sm:hidden"
                    onClick={toggleMenu}
                    aria-label="Close menu"
                />
            )}
            <div
                id="mobile-menu"
                className={`fixed top-[var(--navbar-height,112px)] right-0 h-[calc(100vh-var(--navbar-height,112px))] bg-white text-gray-800 shadow-xl z-50 transform transition-transform duration-300 ease-in-out w-64 max-w-xs overflow-y-auto sm:hidden ${isMenuOpen ? "translate-x-0" : "translate-x-full"}`}
                aria-hidden={!isMenuOpen}
            >
                <div className="px-2 pt-5 pb-3 space-y-1">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `${sidebarLinkClasses} ${isActive ? "text-blue-600 bg-gray-100" : ""}`}
                            end={link.to === "/"}
                            onClick={handleLinkClick}
                            aria-label={link.text}
                        >
                            {link.icon}
                            <span>{link.text}</span>
                        </NavLink>
                    ))}
                    {isAdmin && (
                        <Link to="/admin" className={sidebarLinkClasses} onClick={handleLinkClick} aria-label="Admin Dashboard">
                            Admin
                        </Link>
                    )}
                </div>
                <div className="pt-4 pb-4 border-t border-gray-200 px-2">
                    {isInstallable && (
                        <button
                            onClick={() => {
                                triggerInstallPrompt();
                                handleLinkClick();
                            }}
                            className="block px-3 py-2 rounded-md text-base font-medium bg-purple-500 hover:bg-purple-600 text-white flex items-center justify-center gap-2 mb-3 w-full"
                            title="Install TV Repair Kathmandu App"
                            aria-label="Install app"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Install App
                        </button>
                    )}
                    {currentUser ? (
                        <div className="space-y-3">
                            <Link to={profileRoute} className={sidebarLinkClasses} onClick={handleLinkClick} aria-label="My Profile">
                                {currentUser.profilePictureUrl ? (
                                    <img src={currentUser.profilePictureUrl} alt="Profile" className="h-9 w-9 rounded-full object-cover mr-3" />
                                ) : (
                                    <span className="h-9 w-9 rounded-full bg-blue-800 flex items-center justify-center text-sm font-medium text-white mr-3">
                                        {getInitials(currentUser.name, currentUser.username)}
                                    </span>
                                )}
                                My Profile
                            </Link>
                            <button onClick={handleLogout} className="block px-3 py-2 rounded-md text-base font-medium bg-red-500 hover:bg-red-600 text-white w-full" aria-label="Logout">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium bg-green-500 hover:bg-green-600 text-white w-full" onClick={handleLinkClick} aria-label="Login">
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
