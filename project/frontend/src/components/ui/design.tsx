import React from "react";

type BaseProps<T extends keyof JSX.IntrinsicElements> = React.ComponentPropsWithoutRef<T> & {
  className?: string;
};

const join = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

export const ui = {
  container: "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
  containerNarrow: "mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8",
  containerMedium: "mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8",
  containerForm: "mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8",
  page: "bg-slate-50 text-slate-800",
  pagePadding: "py-10 sm:py-14 lg:py-16",
  section: "py-10 sm:py-14 lg:py-16",
  sectionStack: "space-y-8 sm:space-y-10",
  hero: "relative isolate overflow-hidden bg-slate-950 py-16 text-white sm:py-20 lg:py-24",
  heroOverlay: "absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-900/70 to-blue-950/75",
  eyebrow: "inline-flex rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-blue-700",
  pageTitle: "text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl",
  sectionTitle: "text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl",
  cardTitle: "text-lg font-semibold text-slate-900 sm:text-xl",
  body: "text-sm leading-relaxed text-slate-600 sm:text-base",
  meta: "text-xs text-slate-500 sm:text-sm",
  card: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6",
  cardInteractive: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-6",
  input: "block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 sm:text-base",
  textarea: "block min-h-32 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 sm:text-base",
  label: "mb-2 block text-sm font-semibold text-slate-700",
  helper: "mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm",
  error: "mt-1.5 text-xs font-medium text-red-600 sm:text-sm",
  buttonPrimary: "inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base",
  buttonSecondary: "inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base",
  emptyState: "rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600",
  skeleton: "animate-pulse rounded-2xl bg-slate-200",
  adminShell: "space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6",
};

export const PageContainer: React.FC<BaseProps<"div"> & { size?: "default" | "narrow" | "medium" | "form" }> = ({ className, size = "default", ...props }) => {
  const sizeClass = size === "narrow" ? ui.containerNarrow : size === "medium" ? ui.containerMedium : size === "form" ? ui.containerForm : ui.container;
  return <div className={join(sizeClass, className)} {...props} />;
};

export const Section: React.FC<BaseProps<"section">> = ({ className, ...props }) => (
  <section className={join(ui.section, className)} {...props} />
);

export const Card: React.FC<BaseProps<"div"> & { interactive?: boolean }> = ({ className, interactive, ...props }) => (
  <div className={join(interactive ? ui.cardInteractive : ui.card, className)} {...props} />
);

export const SectionHeader: React.FC<{
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}> = ({ eyebrow, title, description, align = "center", className }) => (
  <div className={join("space-y-3", align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl", className)}>
    {eyebrow && <div className={ui.eyebrow}>{eyebrow}</div>}
    <h2 className={ui.sectionTitle}>{title}</h2>
    {description && <p className={ui.body}>{description}</p>}
  </div>
);

export const PageHero: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: React.ReactNode;
  backgroundImageUrl?: string;
  children?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, eyebrow, backgroundImageUrl, children, className }) => (
  <section
    className={join(ui.hero, className)}
    style={backgroundImageUrl ? { backgroundImage: `url(${backgroundImageUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
  >
    <div className={ui.heroOverlay} aria-hidden="true" />
    <PageContainer className="relative z-10 text-center">
      <div className="mx-auto max-w-4xl space-y-5">
        {eyebrow && <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-blue-100 backdrop-blur">{eyebrow}</div>}
        <h1 className={ui.pageTitle}>{title}</h1>
        {subtitle && <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-100 sm:text-lg">{subtitle}</p>}
        {children && <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">{children}</div>}
      </div>
    </PageContainer>
  </section>
);

export const EmptyState: React.FC<BaseProps<"div">> = ({ className, ...props }) => <div className={join(ui.emptyState, className)} {...props} />;
export const LoadingBlock: React.FC<BaseProps<"div">> = ({ className, ...props }) => <div className={join(ui.skeleton, className)} {...props} />;
