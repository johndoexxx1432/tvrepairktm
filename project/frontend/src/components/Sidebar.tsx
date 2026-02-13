import React, { useMemo, useState, FormEvent } from "react";
import { Link } from "react-router-dom";

import Widget from "./Widget";
import { useToast } from "@/contexts/ToastContext";
import { useData } from "@/contexts/DataContext";

const Sidebar: React.FC = () => {
    const { addToast } = useToast();
    const { blogPosts, subscribeNewsletter } = useData();

    // --- Recent Posts Logic ---
    const recentPosts = useMemo(() => 
        (blogPosts ?? []).filter(p => p.status === 'Published')
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 3), 
        [blogPosts]
    );

    // --- Categories Logic ---
    const categories = useMemo(() => {
        const publishedPosts = blogPosts.filter(p => p.status === 'Published' && p.category);
        const categoryCounts = publishedPosts.reduce((acc, post) => {
            acc[post.category!] = (acc[post.category!] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]); // Sort by count desc
    }, [blogPosts]);
    
    // --- Newsletter Logic ---
    const [email, setEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);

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
        setIsSubscribing(false);
    };


    return (
        <aside className="hidden lg:block w-full lg:w-80 flex-shrink-0 order-2 lg:order-3">
          <div className="lg:sticky lg:top-[var(--navbar-height,112px)] lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto custom-scrollbar space-y-6 pr-1">
                {/* --- Recent Posts Widget --- */}
                <Widget title="Recent Posts">
                    <ul className="space-y-3">
                        {recentPosts.map(post => (
                            <li key={post.id}>
                                <Link to={`/blog/${post.id}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 transition-colors">
                                    {post.title}
                                </Link>
                                <p className="text-xs text-gray-500">{new Date(post.createdAt).toLocaleDateString()}</p>
                            </li>
                        ))}
                         {recentPosts.length === 0 && <p className="text-sm text-gray-500">No posts yet.</p>}
                    </ul>
                </Widget>

                {/* --- Call to Action Widget --- */}
                <div className="bg-blue-600 text-white p-6 rounded-lg shadow-lg text-center">
                    <div className="mx-auto bg-blue-700 h-12 w-12 rounded-full flex items-center justify-center mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.878-5.878m0 0a5.232 5.232 0 01-1.42 1.42 5.232 5.232 0 01-1.42-1.42l-1.822-1.822a5.232 5.232 0 011.42-1.42 5.232 5.232 0 011.42 1.42l1.822 1.822m-5.878-5.878a5.232 5.232 0 01-1.42 1.42l-1.822-1.822a5.232 5.232 0 01-1.42-1.42 5.232 5.232 0 011.42-1.42l1.822 1.822a5.232 5.232 0 011.42 1.42z" /></svg>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Need a TV Repair?</h3>
                    <p className="text-sm text-blue-200 mb-4">Let our experts help you. Get a quick and easy quote today.</p>
                    <Link to="/repair" className="inline-block w-full bg-yellow-400 hover:bg-yellow-500 text-blue-800 font-bold py-2 px-4 rounded-md transition-colors">
                        Request a Repair
                    </Link>
                </div>

                {/* --- Categories Widget --- */}
                {categories.length > 0 && (
                    <Widget title="Categories">
                        <ul className="space-y-2 text-sm">
                            {categories.map(([category, count]) => (
                                <li key={category}>
                                    <Link to="/blog" className="flex justify-between items-center text-gray-700 hover:text-blue-600">
                                        <span>{category}</span>
                                        <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">{count}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Widget>
                )}

                 {/* --- Newsletter Widget --- */}
                <Widget title="Stay Updated">
                    <p className="text-sm text-gray-600 mb-3">Subscribe to our newsletter for tips and offers.</p>
                    <form onSubmit={handleNewsletterSubmit}>
                        <input 
                            type="email" 
                            name="sidebar_email" 
                            placeholder="Your email address" 
                            required 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            className="w-full p-2 border border-gray-300 rounded-md text-sm mb-2" 
                        />
                        <button 
                            type="submit" 
                            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors" 
                            disabled={isSubscribing}
                        >
                            {isSubscribing ? 'Subscribing...' : 'Subscribe'}
                        </button>
                    </form>
                </Widget>
            </div>
        </aside>
    );
};

export default Sidebar;
