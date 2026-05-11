import React from "react";

import { BrandItem } from "../types";

interface BrandLogoSliderProps {
  brands?: BrandItem[];
}

const MAX_ORBIT_BRANDS = 10;

const getSafeOrder = (order?: number) => (Number.isFinite(Number(order)) ? Number(order) : 0);

const getValidBrands = (brands?: BrandItem[]) => {
  if (!Array.isArray(brands)) return [];

  return brands
    .filter((brand): brand is BrandItem => Boolean(brand?.name?.trim() && brand?.logoUrl?.trim()))
    .sort((a, b) => getSafeOrder(a.order) - getSafeOrder(b.order) || a.name.localeCompare(b.name));
};

const BrandCard: React.FC<{ brand: BrandItem; compact?: boolean }> = ({ brand, compact = false }) => (
  <article
    className={`group flex h-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-sm shadow-slate-200/70 transition duration-300 hover:-translate-y-1 hover:border-cyan-300 hover:shadow-lg hover:shadow-cyan-100 ${compact ? "justify-center text-center" : ""}`}
    title={brand.name}
  >
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-slate-100 bg-slate-50 p-2 shadow-inner">
      <img src={brand.logoUrl} alt={`${brand.name} logo`} className="max-h-10 max-w-10 object-contain" loading="lazy" />
    </div>
    <div className={compact ? "min-w-0" : "min-w-0 flex-1"}>
      <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">{brand.name}</h3>
      {!compact && <p className="text-xs font-medium text-slate-500">Supported TV brand</p>}
    </div>
  </article>
);

const BrandLogoSlider: React.FC<BrandLogoSliderProps> = ({ brands }) => {
  const sortedBrands = getValidBrands(brands);
  const orbitBrands = sortedBrands.slice(0, Math.min(MAX_ORBIT_BRANDS, sortedBrands.length));
  const shouldUseOrbit = sortedBrands.length > 3;

  if (sortedBrands.length === 0) {
    return null;
  }

  if (!shouldUseOrbit) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedBrands.map((brand) => (
          <BrandCard key={brand.id || brand.name} brand={brand} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="md:hidden">
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide" aria-label="Supported TV brands">
          {sortedBrands.map((brand) => (
            <div key={brand.id || brand.name} className="min-w-[220px]">
              <BrandCard brand={brand} />
            </div>
          ))}
        </div>
      </div>

      <div className="brand-orbit-showcase relative mx-auto hidden min-h-[520px] max-w-5xl overflow-hidden rounded-[2rem] border border-cyan-200/70 bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-cyan-900/20 md:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.24),transparent_34%),linear-gradient(90deg,rgba(20,184,166,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(20,184,166,0.08)_1px,transparent_1px)] bg-[length:100%_100%,42px_42px,42px_42px]" />
        <div className="absolute left-1/2 top-1/2 h-[410px] w-[410px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/30 shadow-[0_0_70px_rgba(34,211,238,0.25),inset_0_0_55px_rgba(34,211,238,0.08)]" />
        <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-blue-300/25" />

        <div className="absolute left-1/2 top-1/2 z-20 flex h-44 w-44 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-cyan-200/50 bg-white/95 p-6 text-center text-slate-950 shadow-2xl shadow-cyan-500/30">
          <span className="text-xs font-black uppercase tracking-[0.24em] text-cyan-600">TV Repair</span>
          <p className="mt-2 text-2xl font-black leading-tight">Supported TV Brands</p>
          <span className="mt-2 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">{sortedBrands.length}+ brands</span>
        </div>

        <ul className="absolute inset-0 z-10" aria-label="Orbiting supported TV brand logos">
          {orbitBrands.map((brand, index) => {
            const angle = (360 / orbitBrands.length) * index;

            return (
              <li
                key={`${brand.id || brand.name}-orbit`}
                className="brand-orbit-item absolute left-1/2 top-1/2"
                style={{
                  "--brand-angle": `${angle}deg`,
                  "--brand-angle-inverse": `${-angle}deg`,
                  "--orbit-radius": "205px",
                  "--brand-orbit-duration": `${46 + (index % 4) * 3}s`,
                } as React.CSSProperties}
              >
                <div className="brand-orbit-card w-28 rounded-2xl border border-cyan-100/70 bg-white/95 p-3 text-center text-slate-900 shadow-xl shadow-cyan-950/20 backdrop-blur">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 p-2 shadow-inner">
                    <img src={brand.logoUrl} alt={`${brand.name} logo`} className="max-h-10 max-w-10 object-contain" loading="lazy" />
                  </div>
                  <span className="mt-2 block truncate text-xs font-black">{brand.name}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <div className="mb-4 flex flex-col gap-1 text-center sm:text-left">
          <h3 className="text-lg font-black text-slate-900">All supported brands</h3>
          <p className="text-sm text-slate-600">Find your TV brand below. If it is not listed, contact us—we likely still service it.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sortedBrands.map((brand) => (
            <BrandCard key={brand.id || brand.name} brand={brand} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandLogoSlider;
