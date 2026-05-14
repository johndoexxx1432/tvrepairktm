import React, { useEffect, useState } from "react";

import Widget from "./Widget";
import { fetchSocialFeed, getCachedSocialFeed, type SocialItem } from "@/api/socialFeed";

const platformCopy: Record<SocialItem["platform"], { title: string; accent: string }> = {
  facebook: {
    title: "Facebook",
    accent: "bg-blue-100 text-blue-700",
  },
  tiktok: {
    title: "TikTok",
    accent: "bg-gray-100 text-gray-700",
  },
};

const formatDate = (date?: string) => {
  if (!date) return "";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toLocaleDateString();
};

const SocialCard: React.FC<{ item: SocialItem }> = ({ item }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
    {item.thumbnailUrl ? (
      <img
        src={item.thumbnailUrl}
        alt={item.title}
        width={320}
        height={180}
        loading="lazy"
        decoding="async"
        className="mb-3 h-28 w-full rounded-md object-cover"
      />
    ) : (
      <div className="mb-3 flex h-28 w-full items-center justify-center rounded-md bg-gray-100 text-xs font-medium text-gray-500">
        Preview unavailable
      </div>
    )}

    <div className="mb-2 flex items-center justify-between gap-2">
      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${platformCopy[item.platform].accent}`}>
        {platformCopy[item.platform].title}
      </span>
      {item.date && <span className="text-xs text-gray-500">{formatDate(item.date)}</span>}
    </div>

    <h4 className="text-sm font-semibold leading-5 text-gray-900">{item.title}</h4>
    {item.description && <p className="mt-1 text-xs leading-5 text-gray-600">{item.description}</p>}

    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
    >
      Open
    </a>
  </article>
);

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-3">
    {[0, 1, 2].map((idx) => (
      <div key={idx} className="animate-pulse rounded-lg border border-gray-200 bg-white p-3">
        <div className="mb-3 h-28 rounded-md bg-gray-200" />
        <div className="mb-2 h-4 w-1/2 rounded bg-gray-200" />
        <div className="mb-2 h-4 w-full rounded bg-gray-200" />
        <div className="h-4 w-2/3 rounded bg-gray-200" />
      </div>
    ))}
  </div>
);

const SocialSidebar: React.FC = () => {
  const [items, setItems] = useState<SocialItem[]>(() => getCachedSocialFeed() || []);
  const [isLoading, setIsLoading] = useState(items.length === 0);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const fresh = await fetchSocialFeed({ force: false });
        if (mounted) setItems(fresh);
      } catch {
        if (mounted) setItems((prev) => prev);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const facebookItems = items.filter((item) => item.platform === "facebook");
  const tiktokItems = items.filter((item) => item.platform === "tiktok");

  return (
    <div className="space-y-6 pb-2">
      <Widget title="Facebook Updates">
        {isLoading ? (
          <LoadingSkeleton />
        ) : facebookItems.length > 0 ? (
          <div className="space-y-3">
            {facebookItems.map((item) => (
              <SocialCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No updates yet.</p>
        )}
      </Widget>

      <Widget title="TikTok Clips">
        {isLoading ? (
          <LoadingSkeleton />
        ) : tiktokItems.length > 0 ? (
          <div className="space-y-3">
            {tiktokItems.map((item) => (
              <SocialCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No updates yet.</p>
        )}
      </Widget>
    </div>
  );
};

export default SocialSidebar;
