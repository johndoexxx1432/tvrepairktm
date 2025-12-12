import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from 'react-router-dom';
import Widget from './Widget';

const FooterSidebar: React.FC = () => {
    const linkClasses = "text-gray-600 hover:text-blue-600 hover:underline transition-colors";

  return (
    <aside className="w-full flex-shrink-0 order-3 lg:order-1 lg:w-48">
        <div className="sticky top-20 space-y-6">
            <Widget title="Quick Links">
                <ul className="space-y-2 text-sm">
                    <li><Link to="/" className={linkClasses}>Home</Link></li>
                    <li><Link to="/about" className={linkClasses}>About Us</Link></li>
                    <li><Link to="/services" className={linkClasses}>Services</Link></li>
                    <li><Link to="/products" className={linkClasses}>Products</Link></li>
                    <li><Link to="/contact" className={linkClasses}>Contact</Link></li>
                </ul>
            </Widget>

            <Widget title="Resources">
                <ul className="space-y-2 text-sm">
                    <li><Link to="/blog" className={linkClasses}>Blog</Link></li>
                    <li><Link to="/tips" className={linkClasses}>TV Care Tips</Link></li>
                    <li><Link to="/faq" className={linkClasses}>FAQ</Link></li>
                    <li><Link to="/records" className={linkClasses}>Repair Records</Link></li>
                    <li><Link to="/repair" className={linkClasses}>Request Repair</Link></li>
                    <li><Link to="/leave-review" className={linkClasses}>Leave a Review</Link></li>
                </ul>
            </Widget>

            <Widget title="Legal & Company">
                 <ul className="space-y-2 text-sm">
                    <li><Link to="/privacy-policy" className={linkClasses}>Privacy Policy</Link></li>
                    <li><Link to="/terms-of-use" className={linkClasses}>Terms of Use</Link></li>
                    <li><Link to="/warranty" className={linkClasses}>Warranty Info</Link></li>
                    <li><Link to="/careers" className={linkClasses}>Careers</Link></li>
                </ul>
            </Widget>
        </div>
    </aside>
  );
};

export default FooterSidebar;
