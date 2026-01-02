import React, { useEffect, useState } from "react";

import { Link } from 'react-router-dom';
import Modal from './Modal';
import { BlogPost } from '../types';
import { useDebounce } from '../utils/hooks';
import { useData } from "@/contexts/DataContext";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const debouncedQuery = useDebounce(query, 300);
    const [results, setResults] = useState<{ posts: BlogPost[] }>({ posts: [] });
    const { blogPosts = [] } = useData();

    useEffect(() => {
        if (!debouncedQuery.trim()) {
            setResults({ posts: [] });
            return;
        }

        const lowerCaseQuery = debouncedQuery.toLowerCase();

        const filteredPosts = (blogPosts ?? []).filter(post => 
            post.status === 'Published' && (
              post.title.toLowerCase().includes(lowerCaseQuery) ||
              post.snippet.toLowerCase().includes(lowerCaseQuery)
            )
        );

        setResults({ posts: filteredPosts.slice(0, 10) });

    }, [debouncedQuery, blogPosts]);
    
    // reset query when modal is closed
    useEffect(() => {
        if (!isOpen) {
            // a small delay to prevent clearing before the modal fully closes
            setTimeout(() => setQuery(''), 300);
        }
    }, [isOpen]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Global Search" maxWidthClass="max-w-2xl">
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for blog posts..."
                    className="w-full p-3 border border-gray-300 rounded-lg text-black focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    autoFocus
                />
            </div>
            <div className="mt-4 max-h-[60vh] overflow-y-auto">
                {debouncedQuery && results.posts.length === 0 && (
                    <p className="text-center text-gray-500 p-4">No results found for "{debouncedQuery}".</p>
                )}
                
                {results.posts.length > 0 && (
                    <div className="mb-4">
                        <h3 className="font-semibold text-gray-800 border-b pb-1 mb-2">Blog Posts</h3>
                        <ul className="space-y-1">
                            {results.posts.map(post => (
                                <li key={post.id}>
                                    <Link to={`/blog/${post.id}`} onClick={onClose} className="block p-2 rounded-md hover:bg-gray-100 transition-colors">
                                        <p className="font-medium text-blue-600">{post.title}</p>
                                        <p className="text-xs text-gray-500 line-clamp-1">{post.snippet}</p>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default GlobalSearchModal;
