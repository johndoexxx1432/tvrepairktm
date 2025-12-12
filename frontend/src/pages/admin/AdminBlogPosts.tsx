import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAdmin } from '../../contexts/AdminContext';
import { BlogPost, PostStatus } from '../../types';
import AdminBlogPostFormModal from './components/AdminBlogPostFormModal';

// Common Styles
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";


const AdminBlogPosts: React.FC = () => {
  const { blogPosts, deleteBlogPostAsAdmin } = useAdmin();

  const [isBlogPostModalOpen, setIsBlogPostModalOpen] = useState(false);
  const [currentBlogPostToEdit, setCurrentBlogPostToEdit] = useState<BlogPost | null>(null);

  const openBlogPostModal = (post?: BlogPost) => {
    setCurrentBlogPostToEdit(post || null);
    setIsBlogPostModalOpen(true);
  };
  
  const closeModal = () => {
    setCurrentBlogPostToEdit(null);
    setIsBlogPostModalOpen(false);
  }

  const handleDeleteBlogPost = async (postId: string) => {
    if (window.confirm("Are you sure you want to delete this blog post?")) {
      await deleteBlogPostAsAdmin(postId);
    }
  };


  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Blog Posts</h2>
        <button onClick={() => openBlogPostModal()} className={buttonStyle}>
          Add New Post
        </button>
      </div>
      <div className="space-y-4">
        {blogPosts.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(post => (
          <div key={post.id} className="p-4 border rounded-md shadow-sm bg-gray-50">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">
                  {post.title}
                  <span className={`text-xs ml-2 px-1.5 py-0.5 rounded-full ${post.status === PostStatus.Published ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'}`}>
                    {post.status}
                  </span>
                </h3>
                <p className="text-sm text-gray-600">By {post.author} on {new Date(post.createdAt).toLocaleDateString()} - Category: {post.category || 'N/A'}</p>
                <p className="text-xs mt-1">Snippet: {post.snippet.substring(0,100)}...</p>
              </div>
              <div className="space-x-2 flex-shrink-0">
                <button onClick={() => openBlogPostModal(post)} className={editButtonStyle}>Edit</button>
                <button onClick={() => handleDeleteBlogPost(post.id)} className={deleteButtonStyle}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminBlogPostFormModal
        isOpen={isBlogPostModalOpen}
        onClose={closeModal}
        editingPost={currentBlogPostToEdit}
        onSubmitSuccess={closeModal}
      />
    </div>
  );
};

export default AdminBlogPosts;
