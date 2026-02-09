import React, { useState, useEffect, useRef } from 'react';
import { Post, User, View, Notification } from './types.ts';
import { CURRENT_USER, MOCK_POSTS, MOCK_NOTIFICATIONS } from './constants.tsx';
import PostCard from './components/PostCard.tsx';
import { checkToxicity } from './services/geminiService.ts';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('feed');
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [isPosting, setIsPosting] = useState(false);
  const [toxicityWarning, setToxicityWarning] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(true);
  
  // Media State
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  
  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Post Editor State
  const editorRef = useRef<HTMLDivElement>(null);
  const [charCount, setCharCount] = useState(0);
  const MAX_CHARS = 500;
  const MAX_MEDIA_SIZE_MB = 50;

  // Anti-doomscroll state
  const [feedBatch, setFeedBatch] = useState(1);
  const postsPerPage = 4;
  
  // Time Awareness
  const [secondsSpent, setSecondsSpent] = useState(0);
  const [showBreather, setShowBreather] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      if (window.aistudio) {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      }
    };
    checkKey();

    const timer = setInterval(() => {
      setSecondsSpent(prev => {
        const next = prev + 1;
        if (next > 0 && next % 1200 === 0) {
          setShowBreather(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleOpenKeyDialog = async () => {
    // @ts-ignore
    if (window.aistudio) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m ${seconds}s`;
  };

  const execCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      updateCharCount();
    }
  };

  const updateCharCount = () => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || "";
      setCharCount(text.trim().length);
    }
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (file) {
      if (file.size > MAX_MEDIA_SIZE_MB * 1024 * 1024) {
        setUploadError(`${type.charAt(0).toUpperCase() + type.slice(1)} exceeds ${MAX_MEDIA_SIZE_MB}MB limit.`);
        return;
      }

      // Clear previous media
      removeMedia();

      if (type === 'video') {
        setSelectedVideo(file);
        setVideoPreviewUrl(URL.createObjectURL(file));
      } else {
        setSelectedImage(file);
        setImagePreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  const removeMedia = () => {
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setSelectedVideo(null);
    setVideoPreviewUrl(null);
    setSelectedImage(null);
    setImagePreviewUrl(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handlePostSubmit = async () => {
    if (!editorRef.current) return;
    const contentHtml = editorRef.current.innerHTML;
    const plainText = editorRef.current.innerText.trim();
    
    if (!plainText && !selectedVideo && !selectedImage) return;
    if (plainText.length > MAX_CHARS) return;
    
    setIsPosting(true);
    setToxicityWarning(null);

    if (plainText) {
      const result = await checkToxicity(plainText);
      if (result.isToxic) {
        setToxicityWarning(result.reason || "This message might be hurtful. Please reconsider.");
        setIsPosting(false);
        return;
      }
    }

    const newPost: Post = {
      id: `p${Date.now()}`,
      userId: CURRENT_USER.id,
      userName: CURRENT_USER.name,
      userHandle: CURRENT_USER.handle,
      userAvatar: CURRENT_USER.avatar,
      content: contentHtml,
      mediaUrl: videoPreviewUrl || imagePreviewUrl || undefined,
      mediaType: videoPreviewUrl ? 'video' : (imagePreviewUrl ? 'image' : undefined),
      likes: 0,
      comments: [],
      shares: 0,
      createdAt: new Date().toISOString(),
      hashtags: [],
      isBookmarked: false,
      algorithmReason: 'You just shared this with your community.'
    };

    setPosts([newPost, ...posts]);
    editorRef.current.innerHTML = "";
    setCharCount(0);
    removeMedia();
    setIsPosting(false);
  };

  const renderNav = () => (
    <nav className="fixed bottom-0 left-0 right-0 md:relative md:flex md:flex-col md:w-64 md:h-screen bg-white md:bg-transparent border-t md:border-t-0 md:border-r border-slate-200 p-2 md:p-6 space-y-2 z-50">
      <div className="hidden md:flex items-center space-x-2 mb-8 px-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
          <span className="text-white font-bold text-xl leading-none">e</span>
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900">Ethos</span>
      </div>

      <div className="flex flex-row md:flex-col justify-around md:justify-start w-full gap-1">
        {[
          { id: 'feed', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Home' },
          { id: 'notifications', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9', label: 'Alerts' },
          { id: 'profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', label: 'Profile' },
          { id: 'settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z', label: 'Focus' }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id as View)}
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${currentView === item.id ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}></path>
            </svg>
            <span className="hidden md:inline">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );

  const renderFeed = () => {
    const visiblePosts = posts.slice(0, feedBatch * postsPerPage);
    const hasMore = visiblePosts.length < posts.length;

    return (
      <div className="max-w-2xl mx-auto w-full pt-4 px-4 pb-24 md:pb-8">
        {!hasApiKey && (
          <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-between">
            <div className="text-sm text-indigo-800 font-medium italic">Enable transparency features by linking your Ethics Hub key.</div>
            <button onClick={handleOpenKeyDialog} className="text-xs font-bold uppercase tracking-wider bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all">Link Key</button>
          </div>
        )}
        
        {/* Create Post Card */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8 shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <button onClick={() => execCommand('bold')} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all" title="Bold">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6V4zm0 8h9a4 4 0 014 4 4 4 0 01-4 4H6v-8z"></path></svg>
              </button>
              <button onClick={() => execCommand('italic')} className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-600 transition-all" title="Italic">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 0h4M6 20h4"></path></svg>
              </button>
            </div>
            <div className={`text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full ${charCount > MAX_CHARS ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
              {charCount} / {MAX_CHARS}
            </div>
          </div>
          
          <div className="p-5">
            <div className="flex space-x-4">
              <img src={CURRENT_USER.avatar} className="w-10 h-10 rounded-full border border-slate-100" alt="Me" />
              <div className="flex-1">
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={updateCharCount}
                  data-placeholder="What's on your mind? Share thoughtfully..."
                  className="w-full focus:outline-none text-slate-800 min-h-[100px] py-1 text-lg empty:before:content-[attr(data-placeholder)]"
                ></div>
                
                {(videoPreviewUrl || imagePreviewUrl) && (
                  <div className="mt-4 relative group rounded-2xl overflow-hidden border border-slate-200">
                    {videoPreviewUrl ? (
                      <video src={videoPreviewUrl} className="w-full h-56 object-cover" controls={false} />
                    ) : (
                      <img src={imagePreviewUrl!} className="w-full h-56 object-cover" alt="Preview" />
                    )}
                    <button onClick={removeMedia} className="absolute top-3 right-3 bg-slate-900/70 text-white p-2 rounded-full hover:bg-slate-900 transition-all shadow-xl backdrop-blur-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                  </div>
                )}

                {toxicityWarning && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start space-x-3">
                    <svg className="w-5 h-5 text-rose-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    <p className="text-sm text-rose-800 font-medium leading-tight">{toxicityWarning}</p>
                  </div>
                )}

                {uploadError && <p className="mt-2 text-xs text-rose-600 font-bold uppercase">{uploadError}</p>}

                <div className="flex items-center justify-between pt-6 mt-4 border-t border-slate-50">
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => imageInputRef.current?.click()} 
                      className={`p-2.5 rounded-xl transition-all ${selectedImage ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'}`}
                      title="Add Photo"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </button>
                    <button 
                      onClick={() => videoInputRef.current?.click()} 
                      className={`p-2.5 rounded-xl transition-all ${selectedVideo ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'}`}
                      title="Add Video"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </button>
                    <input type="file" ref={imageInputRef} onChange={(e) => handleMediaSelect(e, 'image')} accept="image/*" className="hidden" />
                    <input type="file" ref={videoInputRef} onChange={(e) => handleMediaSelect(e, 'video')} accept="video/*" className="hidden" />
                  </div>
                  <button
                    onClick={handlePostSubmit}
                    disabled={(charCount === 0 && !selectedVideo && !selectedImage) || charCount > MAX_CHARS || isPosting}
                    className="bg-indigo-600 text-white px-10 py-2.5 rounded-2xl font-bold hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center space-x-2 shadow-lg shadow-indigo-200"
                  >
                    {isPosting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    <span>Post</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {visiblePosts.map(post => <PostCard key={post.id} post={post} />)}
        </div>

        <div className="mt-12 py-10 flex flex-col items-center justify-center border-t border-slate-100">
          {hasMore ? (
            <button onClick={() => setFeedBatch(prev => prev + 1)} className="bg-white border border-slate-200 text-slate-800 px-10 py-3.5 rounded-2xl font-bold hover:bg-slate-50 shadow-sm transition-all text-sm tracking-wide">
              Load more perspectives
            </button>
          ) : (
            <div className="text-center py-4 px-6 bg-slate-100/50 rounded-2xl">
              <p className="text-slate-500 text-sm font-medium italic">"Silence is as full of potential wisdom and wit as the unhewn marble of great sculpture."</p>
              <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-widest">— Aldous Huxley</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col md:flex-row">
      {renderNav()}
      <main className="flex-1 overflow-y-auto">
        <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-100 sticky top-0 z-40 backdrop-blur-md bg-white/80">
           <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg leading-none">e</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase tracking-tighter font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full">{formatTime(secondsSpent)} spent</span>
          </div>
        </div>

        {currentView === 'feed' && renderFeed()}
        {currentView === 'notifications' && (
          <div className="max-w-2xl mx-auto w-full pt-8 px-4 pb-20">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 px-2">Recent Activity</h2>
            <div className="space-y-3">
              {MOCK_NOTIFICATIONS.map(notif => (
                <div key={notif.id} className="p-5 rounded-3xl border bg-white border-slate-100 flex items-start space-x-4 shadow-sm hover:border-indigo-100 transition-all">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                  </div>
                  <div>
                    <p className="text-slate-800 leading-tight"><span className="font-bold text-slate-900">{notif.userName}</span> {notif.text}</p>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 inline-block">{new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {currentView === 'profile' && (
           <div className="max-w-2xl mx-auto w-full pt-8 px-4 pb-20">
              <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 mb-8 shadow-sm text-center">
                <div className="relative inline-block mb-6">
                  <img src={CURRENT_USER.avatar} className="w-32 h-32 rounded-full border-8 border-slate-50 shadow-xl" alt="Profile" />
                  <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-400 border-4 border-white rounded-full"></div>
                </div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">{CURRENT_USER.name}</h1>
                <p className="text-indigo-600 font-bold text-sm tracking-wide mb-6">@{CURRENT_USER.handle}</p>
                <p className="text-slate-600 leading-relaxed max-w-sm mx-auto mb-8">{CURRENT_USER.bio}</p>
                <div className="flex justify-center space-x-12 border-t border-slate-50 pt-8">
                  <div>
                    <span className="block text-2xl font-bold text-slate-900">{CURRENT_USER.followersCount}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Followers</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-slate-900">{CURRENT_USER.followingCount}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Following</span>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 px-4 mb-4">Your Perspectives</h3>
                {posts.filter(p => p.userId === CURRENT_USER.id).map(post => <PostCard key={post.id} post={post} />)}
              </div>
           </div>
        )}
        {currentView === 'settings' && (
           <div className="max-w-2xl mx-auto w-full pt-8 px-4 pb-20">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Settings & Focus</h2>
              <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-8">
                <section>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-4">Focus Mode</h3>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div>
                      <p className="font-bold text-slate-800">Usage Awareness</p>
                      <p className="text-sm text-slate-500">Show a timer for your current session.</p>
                    </div>
                    <div className="w-12 h-6 bg-indigo-600 rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                  </div>
                </section>
                
                <section>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-4">Transparency Tools</h3>
                  <p className="text-slate-500 mb-6 text-sm leading-relaxed">Your Ethics Hub key allows Ethos to use Gemini AI to explain content recommendations and filter toxic interactions.</p>
                  <button onClick={handleOpenKeyDialog} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                    Manage API Key
                  </button>
                </section>
              </div>
           </div>
        )}
      </main>

      {showBreather && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-lg z-[200] flex items-center justify-center p-6">
          <div className="bg-white max-w-md w-full rounded-[3rem] p-12 text-center shadow-2xl border border-white/20">
             <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5V3m0 18v-2M7.05 7.05L5.636 5.636m12.728 12.728L16.95 16.95M5.636 18.364l1.414-1.414M18.364 5.636l-1.414 1.414M12 12a5 5 0 110-10 5 5 0 010 10z"></path></svg>
             </div>
             <h2 className="text-3xl font-bold text-slate-900 mb-4 leading-tight">Moment of Presence</h2>
             <p className="text-slate-500 mb-10 leading-relaxed text-lg">You've been active for 20 minutes. Take a deep breath and look at something 20 feet away for 20 seconds.</p>
             <button onClick={() => setShowBreather(false)} className="w-full bg-indigo-600 text-white py-5 rounded-[1.5rem] font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
               Return with Focus
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;