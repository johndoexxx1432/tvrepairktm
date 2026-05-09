import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext"; 
import LoadingSpinner from "./LoadingSpinner";
import { GUEST_USER_ID } from "../constants";
import { useToast } from "@/contexts/ToastContext";

interface BlogPostCommentsProps {
    postId: string;
}

const BlogPostComments: React.FC<BlogPostCommentsProps> = ({ postId }) => {
    const { 
        activePostComments, 
        loadCommentsForPost,
        submitNewComment,
    } = useData();
    const { currentUser } = useAuth();
    const { addToast } = useToast();

    const [commentFormData, setCommentFormData] = useState({
        authorName: "",
        authorEmailOrPhone: "",
        content: ""
    });
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    
    const getInitials = (name: string) => {
        const initials = name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0]?.toUpperCase())
            .join("");
        return initials || "U";
    };

    const getInitials = (name: string) => {
        const initials = name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0]?.toUpperCase())
            .join("");
        return initials || "U";
    };

    useEffect(() => {
        if (postId) {
            loadCommentsForPost(postId);
        }
    }, [postId, loadCommentsForPost]);

    useEffect(() => {
        if (currentUser) {
            setCommentFormData(prev => ({
                ...prev,
                authorName: currentUser.name || currentUser.username,
                authorEmailOrPhone: currentUser.email || currentUser.contactNumber || "",
            }));
        } else {
            setCommentFormData({ authorName: "", authorEmailOrPhone: "", content: "" });
        }
    }, [currentUser]);

    const handleCommentFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setCommentFormData({ ...commentFormData, [e.target.name]: e.target.value });
    };

    const handleCommentSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        if (!commentFormData.authorName.trim()) {
            addToast("Name is required to comment.", "error");
            return;
        }
        if (!currentUser && !commentFormData.authorEmailOrPhone.trim()) {
            addToast("Email or Phone is required for guests to comment.", "error");
            return;
        }
        if (!commentFormData.content.trim()) {
            addToast("Comment content cannot be empty.", "error");
            return;
        }
        if (!currentUser && commentFormData.authorEmailOrPhone.trim()) {
            const emailRegex = /\S+@\S+\.\S+/;
            const phoneRegex = /^\+?[0-9\s-()]{7,20}$/;
            if (!emailRegex.test(commentFormData.authorEmailOrPhone) && !phoneRegex.test(commentFormData.authorEmailOrPhone)) {
                addToast("Please provide a valid email or phone number.", "error");
                return;
            }
        }

        setIsSubmittingComment(true);
        const newCommentData = {
            postId,
            authorName: commentFormData.authorName,
            authorEmailOrPhone: currentUser ? undefined : commentFormData.authorEmailOrPhone, 
            content: commentFormData.content,
        };

        const result = await submitNewComment(newCommentData);
        setIsSubmittingComment(false);

        if (result) {
            addToast("Comment posted successfully!", "success");
            setCommentFormData(prev => ({ ...prev, content: "" })); 
            if(!currentUser) { 
                setCommentFormData({ authorName: "", authorEmailOrPhone: "", content: "" });
            }
        } 
    };
    
    const commentsToDisplay = activePostComments
        .sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()); 

    return (
        <section className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Comments ({commentsToDisplay.length})</h2>

            <form onSubmit={handleCommentSubmit} className="mb-8 p-6 bg-gray-50 rounded-lg shadow">
                <h3 className="text-xl font-medium text-gray-700 mb-4">Leave a Comment</h3>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="authorName" className="block text-sm font-medium text-gray-700">Name *</label>
                        <input 
                            type="text" 
                            name="authorName" 
                            id="authorName" 
                            value={commentFormData.authorName} 
                            onChange={handleCommentFormChange} 
                            required 
                            disabled={!!currentUser}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100" />
                    </div>
                    <div>
                        <label htmlFor="authorEmailOrPhone" className="block text-sm font-medium text-gray-700">
                            {currentUser ? "Your Contact (Optional, from profile)" : "Email or Phone * (Not publicly displayed)"}
                        </label>
                        <input 
                            type="text" 
                            name="authorEmailOrPhone" 
                            id="authorEmailOrPhone" 
                            value={commentFormData.authorEmailOrPhone} 
                            onChange={handleCommentFormChange} 
                            required={!currentUser}
                            placeholder={currentUser ? (currentUser.email || currentUser.contactNumber || "Not set in profile") : "Your Email or Phone"}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                        {!currentUser && <p className="text-xs text-gray-500 mt-1">Required for guest comments. Used for verification only.</p>}
                    </div>
                    <div>
                        <label htmlFor="commentContent" className="block text-sm font-medium text-gray-700">Comment *</label>
                        <textarea 
                            name="content" 
                            id="commentContent" 
                            rows={4} 
                            value={commentFormData.content} 
                            onChange={handleCommentFormChange} 
                            required 
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                    </div>
                    <button 
                        type="submit" 
                        disabled={isSubmittingComment}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm transition duration-150 ease-in-out disabled:opacity-60">
                        {isSubmittingComment ? "Submitting..." : "Post Comment"}
                    </button>
                </div>
            </form>

                <p className="text-gray-600 text-center">No comments yet. Be the first to comment!</p>
            )
            {commentsToDisplay.length > 0 && (
                <div className="space-y-6">
                    {commentsToDisplay.map(comment => (
                        <div key={comment.id} className="p-4 bg-white rounded-lg shadow border border-gray-200">
                            <div className="flex items-start space-x-3">
                                {comment.authorProfilePicUrl ? (
                                    <img
                                        src={comment.authorProfilePicUrl}
                                        alt={comment.authorName}
                                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-semibold flex-shrink-0" aria-label={`${comment.authorName} avatar`}>
                                        {getInitials(comment.authorName)}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-semibold text-gray-800">{comment.authorName}</p>
                                        <p className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</p>
                                    </div>
                                    <p className="mt-1 text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                                </div>
                            </div>
                            {comment.adminReply && (
                                <div className="mt-3 ml-10 pl-3 py-2 border-l-2 border-blue-500 bg-blue-50 rounded-r-md">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-semibold text-blue-700">Admin Reply</p>
                                        {comment.replyTimestamp && <p className="text-xs text-gray-500">{new Date(comment.replyTimestamp).toLocaleString()}</p>}
                                    </div>
                                    <p className="mt-1 text-sm text-gray-600 whitespace-pre-wrap">{comment.adminReply}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default BlogPostComments;
