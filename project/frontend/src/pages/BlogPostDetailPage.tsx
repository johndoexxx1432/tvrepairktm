import React from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { TextContentBlock, ImageContentBlock } from "../types";
import BlogPostComments from "../components/BlogPostComments";
import { SEO, createBreadcrumbJsonLd } from "@/seo/SEO";
import { getCanonicalUrl, SITE_BRAND } from "@/config/site";

const BlogPostDetailPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const { blogPosts, isLoading } = useData();

  // Loading
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Find post
  const post = blogPosts.find((p) => p.id === postId);

  if (!post) {
    return <Navigate to="/404" replace />;
  }

  const description = post.snippet || `Read practical TV repair guidance from ${SITE_BRAND} in Kathmandu.`;
  const canonicalPath = `/blog/${post.id}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    image: post.imageUrls?.[0] ? [post.imageUrls[0]] : undefined,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: { "@type": "Organization", name: SITE_BRAND },
    publisher: { "@type": "Organization", name: SITE_BRAND },
    mainEntityOfPage: getCanonicalUrl(canonicalPath),
  };

  // Helpers
  const createMarkup = (htmlContent: string) => {
    const sanitized = htmlContent.replace(
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      ""
    );
    return { __html: sanitized.replace(/\n/g, "<br />") };
  };

  const getYouTubeEmbedUrl = (url: string): string | null => {
    const youtubeRegex =
      /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(youtubeRegex);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  };

  const renderVideo = () => {
    if (!post.videoUrl) return null;

    if (post.videoUrl.startsWith("data:video/")) {
      return (
        <div className="mb-8">
          <video
            src={post.videoUrl}
            controls
            className="w-full h-auto max-h-[500px] rounded-2xl shadow-sm border border-slate-200"
          />
        </div>
      );
    }

    const yt = getYouTubeEmbedUrl(post.videoUrl);
    if (yt) {
      return (
        <div className="mb-8 aspect-w-16 aspect-h-9">
          <iframe
            src={yt}
            title={post.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full rounded-2xl shadow-sm border border-slate-200"
          />
        </div>
      );
    }

    return (
      <div className="mb-8 p-4 bg-gray-100 rounded-lg">
        <a
          href={post.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Watch Video: {post.videoUrl}
        </a>
      </div>
    );
  };

  const renderAudio = () => {
    if (!post.audioUrl) return null;
    return (
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3">Listen to this post</h3>
        <audio controls src={post.audioUrl} className="w-full rounded-2xl shadow-sm border border-slate-200" />
      </div>
    );
  };

  return (
    <div className="bg-white py-12 px-4 sm:px-6 lg:px-8">
      <SEO
        title={`${post.title} | ${SITE_BRAND}`}
        description={description}
        keywords={[post.category || "TV repair blog", "TV repair Kathmandu", "TV maintenance tips", "electronics repair Kathmandu"]}
        canonicalPath={canonicalPath}
        image={post.imageUrls?.[0]}
        type="article"
        structuredData={[
          articleSchema,
          createBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: canonicalPath },
          ]),
        ]}
      />
      <div className="container mx-auto max-w-3xl">
        <article>
          <header className="mb-8">
            {post.category && (
              <p className="text-base font-semibold text-blue-600 uppercase">
                {post.category}
              </p>
            )}

            <h1 className="text-4xl font-extrabold mt-2">{post.title}</h1>

            <div className="mt-4 text-sm text-gray-500">
              <span>By {post.author}</span>
              <span className="mx-2">&bull;</span>
              <span>
                {new Date(post.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </header>

          {post.imageUrls &&
            post.imageUrls.length > 0 &&
            (!post.fullContentBlocks ||
              post.fullContentBlocks.length === 0 ||
              post.fullContentBlocks[0].type !== "image" ||
              (post.fullContentBlocks[0] as ImageContentBlock).imageUrlsIndex !== 0) && (
              <div className="mb-8">
                <img
                  src={post.imageUrls[0]}
                  alt={`Featured: ${post.title}`}
                  className="w-full h-auto max-h-[500px] object-cover rounded-2xl shadow-sm border border-slate-200"
                />
              </div>
            )}

          {renderVideo()}
          {renderAudio()}

          <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
            {post.fullContentBlocks &&
              post.fullContentBlocks.map((block, i) => {
                if (block.type === "text") {
                  return (
                    <div key={i} dangerouslySetInnerHTML={createMarkup(block.content)} />
                  );
                }

                if (block.type === "image") {
                  const imgBlock = block as ImageContentBlock;
                  const url = post.imageUrls?.[imgBlock.imageUrlsIndex];
                  if (!url) return null;

                  return (
                    <figure key={i} className="my-6">
                      <img
                        src={url}
                        alt={imgBlock.altText || `Blog image ${i + 1}`}
                        className="w-full rounded-2xl shadow-sm border border-slate-200 max-h-[600px]"
                      />
                      {imgBlock.caption && (
                        <figcaption className="mt-2 text-sm text-center text-gray-500 italic">
                          {imgBlock.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }

                return null;
              })}

            {!post.fullContentBlocks?.length && post.snippet && (
              <p>{post.snippet}</p>
            )}
          </div>
        </article>

        {postId && <BlogPostComments postId={postId} />}

        <div className="mt-12 pt-8 border-t text-center">
          <Link to="/blog" className="text-blue-600 hover:underline">
            ← Back to Blog
          </Link>
        </div>
      </div>

      <style>{`
        .prose h2 { margin-top: 2em; margin-bottom: 1em; }
        .prose h3 { margin-top: 1.6em; margin-bottom: .8em; }
      `}</style>
    </div>
  );
};

export default BlogPostDetailPage;
