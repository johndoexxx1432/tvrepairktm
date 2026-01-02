import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { BlogPost } from '../types';

interface BlogPostCardProps {
  post: BlogPost;
}

const BlogPostCard: React.FC<BlogPostCardProps> = ({ post }) => {
  const displayImageUrl = (post.imageUrls && post.imageUrls.length > 0) 
    ? post.imageUrls[0] 
    : `https://picsum.photos/seed/${post.id}/400/250`;

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full group">
      <img src={displayImageUrl} alt={post.title} className="w-full h-48 object-cover" />
      <div className="p-6 flex-grow flex flex-col">
        {post.category && (
          <p className="text-xs font-semibold text-blue-600 uppercase mb-1">{post.category}</p>
        )}
        <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors line-clamp-2 min-h-[3.5rem]"> {/* Added min-height for title consistency */}
          {post.title}
        </h3>
        <p className="text-xs text-gray-500 mb-3">
          By {post.author} on {new Date(post.createdAt).toLocaleDateString()}
        </p>
        <p 
          className="text-sm text-gray-700 mb-4 flex-grow leading-relaxed line-clamp-3"
          title={post.snippet}
        >
          {post.snippet}
        </p>
        <span 
          className="mt-auto self-start text-blue-600 group-hover:text-blue-800 font-medium transition-colors"
          aria-label={`Read more about ${post.title}`}
        >
          Read More &rarr;
        </span>
      </div>
    </div>
  );
};

export default BlogPostCard;