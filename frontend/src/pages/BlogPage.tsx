import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from "react-router-dom";
import BlogPostCard from "../components/BlogPostCard";
import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { PostStatus } from "../types";

const BlogPage: React.FC = () => {
  const { blogPosts, isLoading } = useData();
  
  const publishedPosts = (blogPosts ?? []).filter(post => post.status === PostStatus.Published).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-bold text-blue-700 tracking-tight">Our Blog & TV Tips</h1>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Stay updated with the latest news, helpful tips for your TV, and insights from our experts.
          </p>
        </header>

        {isLoading && <LoadingSpinner />}
        {!isLoading && publishedPosts.length === 0 && (
          <p className="text-center text-gray-600 text-xl">No blog posts available yet. Check back soon!</p>
        )}
        {!isLoading && publishedPosts.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publishedPosts.map(post => (
              <Link key={post.id} to={`/blog/${post.id}`} className="block hover:no-underline">
                 <BlogPostCard post={post} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogPage;
