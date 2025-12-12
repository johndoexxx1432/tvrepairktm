import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { Link } from 'react-router-dom';
import { useAdmin } from '../../contexts/AdminContext';
import { useToast } from '../../contexts/ToastContext';

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";


const AdminBlogComments: React.FC = () => {
  const { 
    allBlogCommentsForAdmin, 
    replyToBlogCommentAsAdmin, 
    deleteBlogCommentAsAdmin,
    loadAllCommentsForAdmin 
  } = useAdmin();
  const { addToast } = useToast();

  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [commentReplyText, setCommentReplyText] = useState('');
  
  useEffect(() => {
    loadAllCommentsForAdmin(); 
  }, [loadAllCommentsForAdmin]);

  const handleReplyToComment = async (commentId: string) => {
    if (!commentReplyText.trim()) {
      addToast("Reply cannot be empty.", "warning");
      return;
    }
    await replyToBlogCommentAsAdmin(commentId, commentReplyText);
    setReplyingToCommentId(null);
    setCommentReplyText('');
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      await deleteBlogCommentAsAdmin(commentId);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Manage Blog Comments ({allBlogCommentsForAdmin.length})</h2>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        {allBlogCommentsForAdmin.map(comment => (
          <div key={comment.id} className="p-3 border rounded-md bg-white">
            <div className="flex justify-between items-start text-xs mb-1">
              <span>
                <strong>{comment.authorName}</strong> on post{' '}
                <Link to={`/blog/${comment.postId}`} target="_blank" className="text-blue-600 hover:underline">
                  ...{comment.postId.slice(-6)}
                </Link>
              </span>
              <span>{new Date(comment.timestamp).toLocaleString()}</span>
            </div>
            <p className="text-sm text-gray-700 mb-1">{comment.content}</p>
            {comment.authorEmailOrPhone && <p className="text-xs text-gray-500">Contact: {comment.authorEmailOrPhone}</p>}
            
            {comment.adminReply && (
              <div className="mt-2 p-2 bg-blue-50 border-l-2 border-blue-400 rounded-r-sm">
                <p className="text-xs font-semibold text-blue-700">Admin Reply ({new Date(comment.replyTimestamp || Date.now()).toLocaleDateString()}):</p>
                <p className="text-xs text-gray-600">{comment.adminReply}</p>
              </div>
            )}

            <div className="mt-2 space-x-2">
              <button onClick={() => { setReplyingToCommentId(comment.id); setCommentReplyText(comment.adminReply || ''); }} className="text-xs bg-blue-500 hover:bg-blue-600 text-white py-1 px-2 rounded">
                {comment.adminReply ? 'Edit Reply' : 'Reply'}
              </button>
              <button onClick={() => handleDeleteComment(comment.id)} className={deleteButtonStyle}>Delete</button>
            </div>
            {replyingToCommentId === comment.id && (
              <div className="mt-2">
                <textarea value={commentReplyText} onChange={(e) => setCommentReplyText(e.target.value)} rows={2} className={`${inputStyle} text-sm`} placeholder="Your reply..."></textarea>
                <button onClick={() => handleReplyToComment(comment.id)} className={`${smallSaveButton} mt-1 mr-1`}>Save Reply</button>
                <button onClick={() => setReplyingToCommentId(null)} className="text-xs bg-gray-300 hover:bg-gray-400 py-1 px-2 rounded mt-1">Cancel</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminBlogComments;
