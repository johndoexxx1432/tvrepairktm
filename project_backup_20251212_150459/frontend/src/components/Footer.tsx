import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';

const Footer: React.FC = () => {
  const { subscribeNewsletter } = useData();
  const { addToast } = useToast();
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
        addToast("Please enter a valid email address.", "warning");
        return;
    }

    setIsSubscribing(true);
    
    const success = await subscribeNewsletter(email);

    if (success) {
      setEmail('');
    }
    // Error toast is handled by context
    setIsSubscribing(false);
  };

  return (
    <footer className="bg-gray-800 text-white p-8 mt-auto">
      <div className="container mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 text-center md:text-left">
        {/* About Section */}
        <div className="col-span-2 md:col-span-1">
          <h5 className="text-lg md:text-xl font-semibold mb-4">TV Repair Kathmandu</h5>
          <p className="text-sm text-gray-400">
            Your trusted partner for expert TV repair services in Kathmandu.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h5 className="text-base md:text-lg font-semibold mb-4">Quick Links</h5>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-blue-300 transition-colors">Home</Link></li>
            <li><Link to="/about" className="hover:text-blue-300 transition-colors">About Us</Link></li>
            <li><Link to="/services" className="hover:text-blue-300 transition-colors">Services</Link></li>
            <li><Link to="/contact" className="hover:text-blue-300 transition-colors">Contact</Link></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h5 className="text-base md:text-lg font-semibold mb-4">Resources</h5>
          <ul className="space-y-2 text-sm">
            <li><Link to="/blog" className="hover:text-blue-300 transition-colors">Blog</Link></li>
            <li><Link to="/tips" className="hover:text-blue-300 transition-colors">TV Care Tips</Link></li>
            <li><Link to="/faq" className="hover:text-blue-300 transition-colors">FAQ</Link></li>
            <li><Link to="/records" className="hover:text-blue-300 transition-colors">Repair Records</Link></li>
            <li><Link to="/repair" className="hover:text-blue-300 transition-colors">Request Repair</Link></li>
            <li><Link to="/leave-review" className="hover:text-blue-300 transition-colors">Leave a Review</Link></li>
          </ul>
        </div>
        
        {/* Legal & Company */}
        <div>
          <h5 className="text-base md:text-lg font-semibold mb-4">Legal & Company</h5>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy-policy" className="hover:text-blue-300 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms-of-use" className="hover:text-blue-300 transition-colors">Terms of Use</Link></li>
            <li><Link to="/warranty" className="hover:text-blue-300 transition-colors">Warranty Info</Link></li>
            <li><Link to="/careers" className="hover:text-blue-300 transition-colors">Careers</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="col-span-2 md:col-span-1">
          <h5 className="text-base md:text-lg font-semibold mb-4">Newsletter</h5>
          <p className="text-sm text-gray-400 mb-2">Get updates and discounts.</p>
          <form onSubmit={handleNewsletterSubmit}>
            <input type="email" name="email" placeholder="Your email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 rounded-md bg-gray-700 border-gray-600 text-white text-sm" />
            <button type="submit" className="w-full mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-sm font-medium" disabled={isSubscribing}>
              {isSubscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>
      
      <div className="text-center text-gray-500 border-t border-gray-700 pt-6 mt-8 text-sm">
        <p>&copy; {new Date().getFullYear()} TV Repair Kathmandu. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
