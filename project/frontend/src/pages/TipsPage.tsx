import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { BlogPost } from "../types";

const getYouTubeEmbedUrl = (url: string): string | null => {
  const youtubeRegex = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(youtubeRegex);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const TipVideoPlayer: React.FC<{ post: BlogPost }> = ({ post }) => {
  if (!post.videoUrl) return null;
  const youtubeEmbedUrl = getYouTubeEmbedUrl(post.videoUrl);
  if (youtubeEmbedUrl) {
    return (
      <div className="my-4 aspect-w-16 aspect-h-9">
        <iframe
          src={youtubeEmbedUrl}
          title={`${post.title} Video`}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full rounded-2xl shadow-sm border border-slate-200"
        ></iframe>
      </div>
    );
  }
  return (
    <div className="my-4">
      <video src={post.videoUrl} controls className="w-full h-auto max-h-[400px] rounded-2xl shadow-sm border border-slate-200">
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

const TipAudioPlayer: React.FC<{ post: BlogPost }> = ({ post }) => {
  if (!post.audioUrl) return null;
  return (
    <div className="my-4">
      <h4 className="font-semibold text-gray-700 mb-2">Listen to this tip:</h4>
      <audio controls src={post.audioUrl} className="w-full rounded-2xl shadow-sm border border-slate-200">
        Your browser does not support the audio element.
      </audio>
    </div>
  );
};

const AccordionItem: React.FC<{ post: BlogPost; isOpen: boolean; onClick: () => void; }> = ({ post, isOpen, onClick }) => {
  const createMarkup = (htmlContent: string) => {
    return { __html: htmlContent.replace(/\n/g, '<br />') };
  };

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={onClick}
        className="flex justify-between items-center w-full p-5 text-left font-medium text-gray-800 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        aria-expanded={isOpen}
      >
        <span className="text-lg">{post.title}</span>
        <svg className={`w-6 h-6 transform transition-transform text-blue-600 ${isOpen ? 'rotate-180' : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-full' : 'max-h-0'}`}>
        <div className="p-5 bg-gray-50">
          <p className="text-sm text-gray-500 mb-4">By {post.author} on {new Date(post.createdAt).toLocaleDateString()}</p>
          <TipVideoPlayer post={post} />
          <TipAudioPlayer post={post} />
          <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={createMarkup(post.snippet)} />
        </div>
      </div>
    </div>
  );
};

const TipsPage: React.FC = () => {
  const { blogPosts, isLoading } = useData();
  const [openTipId, setOpenTipId] = useState<string | null>(null);

  const tipPosts = (blogPosts ?? [])
    .filter(post => post.status === 'Published' && post.category === 'TV Care Tip')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (isLoading && tipPosts.length === 0) {
    return <div className="min-h-screen flex justify-center items-center"><LoadingSpinner /></div>;
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800">TV Care Tips</h1>
        <p className="mt-4 text-lg text-gray-600">Keep your television in top shape with these simple tips from our experts.</p>
      </header>
      
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden">
        {tipPosts.length > 0 ? (
          tipPosts.map((post, index) => (
            <AccordionItem
              key={post.id}
              post={post}
              isOpen={openTipId === post.id}
              onClick={() => {
                  const newOpenId = openTipId === post.id ? null : post.id;
                  setOpenTipId(newOpenId);
              }}
            />
          ))
        ) : (
          <p className="text-center p-8 text-gray-600">No TV care tips have been posted yet. Please check back soon!</p>
        )}
      </div>

       <style>{`
        .aspect-w-16 { position: relative; padding-bottom: 56.25%; }
        .aspect-h-9 { /* No specific style needed if aspect-w-16 sets padding-bottom */ }
        .aspect-w-16 > iframe, .aspect-w-16 > video { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
        .max-h-full { max-height: 2000px; /* A large value for transition */ }
      `}</style>
    </div>
  );
};

export default TipsPage;
