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
const TopBarIcon: React.FC<{ iconData?: string; type: "phone" | "email" | "whatsapp" | "messenger" }> = ({ iconData, type }) => {
    if (!iconData || iconData === "default") {
        switch (type) {
            case "phone": return <ProfessionalPhoneIcon />;
            case "email": return <ProfessionalEmailIcon />;
            case "whatsapp": return <ProfessionalWhatsappIcon />;
            case "messenger": return <ProfessionalMessengerIcon />;
            default: return null;
        }
    }
    const trimmedIconData = iconData.trim();
    if (trimmedIconData.startsWith("<svg")) {
        return <span className="inline-flex items-center justify-center mr-1.5" dangerouslySetInnerHTML={{ __html: iconData }} />;
    }
    return <img src={trimmedIconData} alt={`${type} icon`} className="h-4 w-4 mr-1.5 object-contain" />;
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
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        {topBarPhone && (
                            <Tooltip href={`tel:${topBarPhone}`} text="Give us a call">
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon iconData={contactContent?.contactInfo?.phoneIcon} type="phone" />
                                    <span className="hidden sm:inline">{topBarPhone}</span>
                                </div>
                            </Tooltip>
                        )}
                        {topBarEmail && (
                            <Tooltip href={`mailto:${topBarEmail}`} text="Send us an email">
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon iconData={contactContent?.contactInfo?.emailIcon} type="email" />
                                    <span className="hidden sm:inline">{topBarEmail}</span>
                                </div>
                            </Tooltip>
                        )}
                        {topBarWhatsapp && (
                            <Tooltip href={`https://wa.me/${topBarWhatsapp.replace(/[^0-9]/g, "")}`} text="Chat on WhatsApp" targetBlank={true}>
                                <div className="flex items-center hover:text-green-600">
                                    <TopBarIcon iconData={contactContent?.contactInfo?.whatsappIcon} type="whatsapp" />
                                </div>
                            </Tooltip>
                        )}
                        {topBarMessenger && (
                            <Tooltip href={`https://m.me/${topBarMessenger}`} text="Chat on Messenger" targetBlank={true}>
                                <div className="flex items-center hover:text-blue-600">
                                    <TopBarIcon iconData={contactContent?.contactInfo?.messengerIcon} type="messenger" />
                                </div>
                            </Tooltip>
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
                                        <Link to="/settings" className={dropdownLinkClasses} role="menuitem" onClick={handleLinkClick}>My Profile / Settings</Link>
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
                            <Link to="/settings" className={sidebarLinkClasses} onClick={handleLinkClick} aria-label="My Profile">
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
