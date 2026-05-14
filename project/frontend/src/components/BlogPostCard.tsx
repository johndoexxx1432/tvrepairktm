import React from "react";

import { BlogPost } from "../types";

interface BlogPostCardProps {
  post: BlogPost;
}

const BlogPostCard: React.FC<BlogPostCardProps> = ({ post }) => {
  const displayImageUrl = post.imageUrls?.[0];

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full group">
      {displayImageUrl ? (
        <img
          src={displayImageUrl}
          alt={post.title}
          className="w-full h-48 object-cover"
          loading="lazy"
          decoding="async"
          width={384}
          height={192}
        />
      ) : (
        <div
          className="h-48 bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-100 flex items-center justify-center border-b border-gray-100"
          aria-label="No blog image available"
        >
          <div className="text-center px-6">
            <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-white/80 shadow-sm flex items-center justify-center text-blue-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5A3.375 3.375 0 0010.125 2.25H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-500">
              No image available
            </p>
          </div>
        </div>
      )}
      <div className="p-6 flex-grow flex flex-col">
        {post.category && (
          <p className="text-xs font-semibold text-blue-600 uppercase mb-1">
            {post.category}
          </p>
        )}
        <h3 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors line-clamp-2 min-h-[3.5rem]">
          {" "}
          {/* Added min-height for title consistency */}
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
