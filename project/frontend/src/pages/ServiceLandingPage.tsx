import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CheckCircleIcon, MapPinIcon, WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
import { SERVICE_LANDING_PAGES, getCanonicalUrl } from "@/config/site";
import { SEO, createBreadcrumbJsonLd, createFAQJsonLd, createLocalBusinessJsonLd } from "@/seo/SEO";

const ServiceLandingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const page = SERVICE_LANDING_PAGES.find((item) => item.slug === slug);

  if (!page) return <Navigate to="/services" replace />;

  const canonicalPath = `/services/${page.slug}`;
  const structuredData = [
    createLocalBusinessJsonLd({
      serviceType: page.shortTitle,
      name: `${page.shortTitle} - TV Repair Kathmandu`,
      url: getCanonicalUrl(canonicalPath),
    }),
    createFAQJsonLd(page.faqs),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: page.shortTitle, path: canonicalPath },
    ]),
  ];

  return (
    <div className="bg-white text-slate-800">
      <SEO
        title={page.metaTitle}
        description={page.metaDescription}
        keywords={page.keywords}
        canonicalPath={canonicalPath}
        structuredData={structuredData}
      />

      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <Link to="/" className="hover:text-blue-700">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/services" className="hover:text-blue-700">Services</Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="font-semibold text-slate-700">{page.shortTitle}</span>
        </nav>

        <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-slate-900 to-cyan-700 px-6 py-12 text-white shadow-xl sm:px-10">
          <p className="inline-flex rounded-full bg-white/15 px-4 py-1 text-xs font-bold uppercase tracking-[0.24em] text-cyan-100">
            Kathmandu Valley Service
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">{page.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-blue-50">{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/repair" className="rounded-full bg-yellow-400 px-6 py-3 font-bold text-slate-950 shadow-lg transition hover:bg-yellow-300">
              Request Repair
            </Link>
            <Link to="/contact" className="rounded-full border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10">
              Contact Technician
            </Link>
          </div>
        </header>

        <section className="grid gap-6 py-10 md:grid-cols-3" aria-label="Service highlights">
          {page.highlights.map((highlight) => (
            <div key={highlight} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
              <CheckCircleIcon className="h-7 w-7 text-blue-700" aria-hidden />
              <h2 className="mt-3 text-lg font-bold text-slate-950">{highlight}</h2>
            </div>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <WrenchScrewdriverIcon className="h-8 w-8 text-blue-700" aria-hidden />
              <h2 className="text-2xl font-black text-slate-950">Problems we commonly inspect</h2>
            </div>
            <ul className="mt-5 space-y-3 text-base leading-7 text-slate-700">
              {page.problems.map((problem) => (
                <li key={problem} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 flex-none rounded-full bg-cyan-500" aria-hidden />
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="rounded-3xl bg-blue-50 p-6 text-blue-950">
            <div className="flex items-center gap-3">
              <MapPinIcon className="h-8 w-8 text-blue-700" aria-hidden />
              <h2 className="text-2xl font-black">Local service coverage</h2>
            </div>
            <p className="mt-4 leading-7">{page.localNote}</p>
            <p className="mt-4 leading-7">
              We naturally support TV repair needs around Kathmandu, Asan Bazar, New Road and Kathmandu Valley wide, including home service when suitable for the repair type.
            </p>
          </aside>
        </section>

        <section className="py-10" aria-labelledby="service-faq-heading">
          <h2 id="service-faq-heading" className="text-3xl font-black text-slate-950">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white shadow-sm">
            {page.faqs.map((faq) => (
              <details key={faq.question} className="group p-6">
                <summary className="cursor-pointer list-none text-lg font-bold text-slate-950 group-open:text-blue-700">
                  {faq.question}
                </summary>
                <p className="mt-3 leading-7 text-slate-700">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-slate-950 p-8 text-center text-white">
          <h2 className="text-3xl font-black">Need {page.shortTitle.toLowerCase()}?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-300">
            Share the TV brand, model and symptoms so our team can guide the next step clearly.
          </p>
          <Link to="/repair" className="mt-6 inline-flex rounded-full bg-yellow-400 px-7 py-3 font-bold text-slate-950 transition hover:bg-yellow-300">
            Start Repair Request
          </Link>
        </section>
      </article>
    </div>
  );
};

export default ServiceLandingPage;
