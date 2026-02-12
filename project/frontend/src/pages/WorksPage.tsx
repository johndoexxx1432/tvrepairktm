import React from "react";
import { Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useContent } from "@/contexts/ContentContext";

const WorksPage: React.FC = () => {
  const { repairRequests } = useData();
  const { worksPageContent } = useContent();

  const worksTitle = worksPageContent?.header?.title || "Our Works";
  const worksSubtitle = worksPageContent?.header?.subtitle || "Public completed repairs from our workshop. Explore recent fixes and track individual jobs.";
  const worksBadge = worksPageContent?.labels?.badge || "Our Work";
  const worksEmptyState = worksPageContent?.labels?.emptyState || "No completed public repair works available yet.";

  const completedRepairs = repairRequests.filter((request) => ["REPAIRED", "DELIVERED"].includes(request.status));
  const publicRepairs = completedRepairs.filter((request) => request.isPublic === true);
  const works = (publicRepairs.length > 0 ? publicRepairs : completedRepairs)
    .sort((a, b) => {
      const imageBoost = Number((b.issueImageUrls?.length ?? 0) > 0) - Number((a.issueImageUrls?.length ?? 0) > 0);
      if (imageBoost !== 0) return imageBoost;
      return new Date(b.lastUpdateDate).getTime() - new Date(a.lastUpdateDate).getTime();
    });

  return (
    <section className="w-full space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h1 className="text-2xl font-bold text-gray-900">{worksTitle}</h1>
        <p className="text-sm text-gray-600 mt-2">
          {worksSubtitle}
        </p>
      </div>

      <div className="space-y-3">
        {works.length > 0 ? (
          works.map((work) => (
            <article key={work.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 pt-3 pb-2">
                <p className="text-[11px] uppercase tracking-wide font-semibold text-gray-500">
                   {worksBadge} • {new Date(work.lastUpdateDate).toLocaleDateString()} • {work.status.replace(/_/g, " ")}
                </p>
                <h2 className="text-base font-semibold text-gray-900 mt-1">{work.brand} {work.tvType}</h2>
              </div>

              {work.issueImageUrls?.[0] && (
                <img
                  src={work.issueImageUrls[0]}
                  alt={`${work.brand} ${work.tvType} repair`}
                  className="w-full h-48 object-cover"
                />
              )}

              <div className="px-4 py-3">
                <p className="text-sm text-gray-600 line-clamp-2">
                  {work.issueDescription || "Completed repair by TV Repair Kathmandu."}
                </p>
                <Link to={`/track/${work.id}`} className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:underline">
                  View Work &rarr;
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center text-sm text-gray-500">
            {worksEmptyState}
          </div>
        )}
      </div>
    </section>
  );
};

export default WorksPage;
