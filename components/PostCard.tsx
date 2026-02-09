import React, { useState } from 'react';
import { Post, Comment } from '../types.ts';
import { CURRENT_USER } from '../constants.tsx';
import { explainAlgorithm } from '../services/geminiService.ts';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked);
  const [showTransparency, setShowTransparency] = useState(false);
  const [aiExplanation, setAiExplanation] = useState(post.algorithmReason);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  
  // Comment states
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleTransparencyClick = async () => {
    setShowTransparency(!showTransparency);
    if (!showTransparency && !aiExplanation) {
      setIsLoadingExplanation(true);
      const explanation = await explainAlgorithm(post.content, ['mindfulness', 'tech', 'well-being']);
      setAiExplanation(explanation);
      setIsLoadingExplanation(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    
    // Simulate a brief mindful pause
    setTimeout(() => {
      const comment: Comment = {
        id: `c${Date.now()}`,
        userId: CURRENT_USER.id,
        userName: CURRENT_USER.name,
        text: newComment.trim(),
        createdAt: new Date().toISOString(),
      };

      setComments([...comments, comment]);
      setNewComment('');
      setIsSubmittingComment(false);
    }, 400);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden transition-all hover:border-slate-300 shadow-sm">
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img src={post.userAvatar} alt={post.userName} className="w-10 h-10 rounded-full object-cover border border-slate-100 shadow-sm" />
          <div>
            <div className="flex items-center space-x-1">
              <span className="font-bold text-slate-900 text-sm">{post.userName}</span>
              <span className="text-slate-400 text-xs">@{post.userHandle}</span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-300">
              {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
        <button 
          onClick={handleTransparencyClick}
          className={`text-[10px] font-bold uppercase tracking-widest px-3 py-2 rounded-full flex items-center gap-2 transition-all ${showTransparency ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-indigo-600 bg-slate-50'}`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          Ethics Hub
        </button>
      </div>

      {showTransparency && (
        <div className="mx-5 mb-5 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-sm text-indigo-900 animate-in fade-in slide-in-from-top-2 duration-300">
          <p className="font-bold text-indigo-700 text-[10px] uppercase tracking-[0.2em] mb-3">Recommendation Transparency</p>
          {isLoadingExplanation ? (
            <div className="flex items-center space-x-2 py-1">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          ) : (
            <p className="leading-relaxed text-slate-700 italic text-sm">"{aiExplanation}"</p>
          )}
        </div>
      )}

      <div className="px-6 pb-4 pt-1">
        <div 
          className="text-slate-800 text-[16px] whitespace-pre-wrap leading-relaxed prose prose-sm prose-indigo max-w-none mb-4"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
        {post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {post.hashtags.map(tag => (
              <span key={tag} className="text-indigo-500 font-bold text-xs bg-indigo-50 px-2 py-1 rounded-lg">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      {post.mediaUrl && (
        <div className="w-full bg-slate-50/50 flex justify-center border-y border-slate-100 overflow-hidden">
          {post.mediaType === 'video' ? (
            <video src={post.mediaUrl} controls className="max-h-[500px] w-full object-contain" />
          ) : (
            <img src={post.mediaUrl} alt="Post media" className="max-h-[600px] w-full object-cover hover:scale-[1.02] transition-transform duration-700" />
          )}
        </div>
      )}

      <div className="px-5 py-3 flex items-center justify-between border-t border-slate-50">
        <div className="flex items-center space-x-1">
          <button 
            onClick={() => setIsLiked(!isLiked)}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl transition-all ${isLiked ? 'text-rose-600 bg-rose-50' : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50/30'}`}
          >
            <svg className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
            <span className="text-xs font-bold">{post.likes + (isLiked ? 1 : 0)}</span>
          </button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl transition-all ${showComments ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/30'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            <span className="text-xs font-bold">{comments.length}</span>
          </button>
        </div>
        <button 
          onClick={() => setIsBookmarked(!isBookmarked)}
          className={`p-2.5 rounded-2xl transition-all ${isBookmarked ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-50'}`}
        >
          <svg className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
          </svg>
        </button>
      </div>

      {showComments && (
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 space-y-4 animate-in fade-in duration-300">
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {comments.length === 0 ? (
              <p className="text-center py-6 text-slate-400 text-sm italic">No comments yet. Be the first to start a conversation.</p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="flex space-x-3 group">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-indigo-600 border border-white">
                    {comment.userName.charAt(0)}
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">{comment.userName}</span>
                      <span className="text-[9px] uppercase font-bold text-slate-300">{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{comment.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <form onSubmit={handleAddComment} className="flex items-center space-x-3 pt-4 mt-2 border-t border-slate-200">
            <img src={CURRENT_USER.avatar} className="w-8 h-8 rounded-full border border-slate-200" alt="Me" />
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share a thoughtful reply..." 
                className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all pr-12"
              />
              <button 
                type="submit" 
                disabled={!newComment.trim() || isSubmittingComment}
                className="absolute right-2 top-1.5 p-1 text-indigo-600 disabled:text-slate-300 hover:bg-indigo-50 rounded-lg transition-all"
              >
                {isSubmittingComment ? (
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostCard;