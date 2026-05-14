import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from "react-router-dom";
import BlogPostCard from "../components/BlogPostCard";
import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { EmptyState, PageContainer, SectionHeader } from "../components/ui/design";
import { PostStatus } from "../types";

const BlogPage: React.FC = () => {
  const { blogPosts, isLoading } = useData();
  
  const publishedPosts = (blogPosts ?? []).filter(post => post.status === PostStatus.Published).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-slate-50 py-10 sm:py-14 lg:py-16">
      <PageContainer className="space-y-8 sm:space-y-10">
        <SectionHeader
          eyebrow="TV Repair Knowledge"
          title="Our Blog & TV Tips"
          description="Stay updated with the latest news, helpful tips for your TV, and insights from our experts."
        />

        {isLoading && <LoadingSpinner />}
        {!isLoading && publishedPosts.length === 0 && (
          <EmptyState>No blog posts available yet. Check back soon!</EmptyState>
        )}
        {!isLoading && publishedPosts.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {publishedPosts.map(post => (
              <Link key={post.id} to={`/blog/${post.id}`} className="block hover:no-underline">
                 <BlogPostCard post={post} />
              </Link>
            ))}
          </div>
        )}
      </PageContainer>
    </div>
  );
};

export default BlogPage;
