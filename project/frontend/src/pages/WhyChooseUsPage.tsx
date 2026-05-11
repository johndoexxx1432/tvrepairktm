import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { BenefitItemDetail } from "../types";
import BenefitHeaderSlider from "../components/BenefitHeaderSlider";

const BenefitIconMap: React.FC<{icon: string, className?:string}> = ({icon, className="h-7 w-7 text-blue-600"}) => {
    const svgIcons: Record<string, JSX.Element> = {
        expertTechnicians: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        qualityParts: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>,
        fastService: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        fairPricing: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
        customerFirst: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
        warranty: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
        convenience: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2.05-2.05A7 7 0 0013 16z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 20h12M10 20v-4h4v4M17 8h2.72a1 1 0 01.97.757l1.05 3.75a1 1 0 01-.379 1.109l-2.312 1.618M17 8V6a2 2 0 00-2-2H9" /></svg>,
        communityTrust: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 16v-2m8-6h2M4 12H2m14.364-5.636l1.414-1.414M5.636 18.364l1.414-1.414m0-11.312l-1.414-1.414m11.312 0l-1.414 1.414" /></svg>,
    };
    const IconComponent = svgIcons[icon];
    if (IconComponent) return React.cloneElement(IconComponent, { className });
    return <span className={`${className} inline-flex items-center justify-center text-xl`} aria-hidden="true">{icon.substring(0,1).toUpperCase()}</span>;
};


const WhyChooseUsPage: React.FC = () => {
  const { whyChooseUsContent, isLoading } = useContent();

  if (isLoading || !whyChooseUsContent) {
    return (
      <div className="min-h-[calc(100vh-128px)] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const header = {
    title: whyChooseUsContent?.header?.title || whyChooseUsContent?.title || "Why Choose Us",
    subtitle: whyChooseUsContent?.header?.subtitle || "Reasons customers trust our team.",
  };
  const benefitItems = Array.isArray(whyChooseUsContent?.benefitItems) ? whyChooseUsContent.benefitItems : [];
  const benefitItemsSection = {
    title: whyChooseUsContent?.benefitItemsSection?.title || "Our Core Benefits",
    backgroundImageUrl: whyChooseUsContent?.benefitItemsSection?.backgroundImageUrl || "",
  };
  const closingCta = {
    title: whyChooseUsContent?.closingCta?.title || "Ready to repair your TV?",
    description: whyChooseUsContent?.closingCta?.description || "Contact us today for dependable service.",
    cta1Text: whyChooseUsContent?.closingCta?.cta1Text || "Contact Us",
    cta1Link: whyChooseUsContent?.closingCta?.cta1Link || "/contact",
    cta2Text: whyChooseUsContent?.closingCta?.cta2Text || "",
    cta2Link: whyChooseUsContent?.closingCta?.cta2Link || "",
    backgroundImageUrl: whyChooseUsContent?.closingCta?.backgroundImageUrl || "",
  };
  const headerBackgroundImageUrl = whyChooseUsContent?.headerBackgroundImageUrl || "";
  const headerBackgroundVideoUrl = whyChooseUsContent?.headerBackgroundVideoUrl || "";

  const sortedBenefitItems = [...benefitItems].sort((a,b) => Number(a.order || 0) - Number(b.order || 0));

  const headerStyle: React.CSSProperties =
    !headerBackgroundVideoUrl && headerBackgroundImageUrl
    ? { backgroundImage: `url(${headerBackgroundImageUrl})` }
    : {};

  const sectionBgStyle = (url?: string): React.CSSProperties => url ? { backgroundImage: `url(${url})` } : {};


  return (
    <div className="bg-gray-50">
       <div
        className="py-16 md:py-20 bg-cover bg-center relative text-white overflow-hidden min-h-[300px] flex flex-col justify-center items-center rounded-2xl shadow-lg"
        style={!headerBackgroundVideoUrl && !headerBackgroundImageUrl ? { backgroundColor: '#4a4a4a' } : headerStyle}
        role="banner"
        aria-label={header.title}
      >
        {headerBackgroundVideoUrl && (
          <video
            className="absolute top-0 left-0 w-full h-full object-cover z-0"
            src={headerBackgroundVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
          />
        )}
        <div className="absolute inset-0 bg-black bg-opacity-50 z-10 rounded-2xl"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20 w-full h-full">
          {sortedBenefitItems.length > 0 ? (
            <BenefitHeaderSlider items={sortedBenefitItems} />
          ) : (
            <>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{header.title}</h1>
              {header.subtitle && (
                <p className="mt-4 text-lg md:text-xl text-gray-200 max-w-3xl mx-auto">
                  {header.subtitle}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="py-12 md:py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          {sortedBenefitItems.length > 0 && (
            <section
              className={`py-12 rounded-xl shadow-lg section-with-custom-bg ${benefitItemsSection.backgroundImageUrl ? '' : 'bg-white'}`}
              style={sectionBgStyle(benefitItemsSection.backgroundImageUrl)}
            >
              {benefitItemsSection.backgroundImageUrl && <div className="section-bg-overlay rounded-xl"></div>}
              <div className="section-content-on-overlay px-4 md:px-8">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-10">
                  {benefitItemsSection.title || "Our Core Benefits"}
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {sortedBenefitItems.map(item => (
                    <div key={item.id} className="text-center p-6 rounded-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                      <div className={`mx-auto mb-4 p-4 rounded-full inline-flex items-center justify-center w-16 h-16 ${benefitItemsSection.backgroundImageUrl ? 'bg-white/20' : 'bg-blue-100'}`}>
                        <BenefitIconMap icon={item.iconIdentifier} className={`h-8 w-8 ${benefitItemsSection.backgroundImageUrl ? 'text-white' : 'text-blue-600'}`} />
                      </div>
                      <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                      <p className="text-base text-gray-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section
            className={`text-center py-16 mt-12 md:mt-16 rounded-xl shadow-2xl section-with-custom-bg ${closingCta.backgroundImageUrl ? 'text-white' : 'bg-indigo-700 text-white'}`}
            style={sectionBgStyle(closingCta.backgroundImageUrl)}
          >
             {closingCta.backgroundImageUrl && <div className="section-bg-overlay rounded-xl bg-opacity-70"></div>}
             <div className="section-content-on-overlay px-4">
              <h2 className="text-4xl font-extrabold mb-4 drop-shadow-md">{closingCta.title}</h2>
              <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90 drop-shadow-sm">
                {closingCta.description}
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <Link
                    to={closingCta.cta1Link}
                    className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-8 rounded-full text-lg shadow-xl transition duration-300 transform hover:scale-105"
                >
                    {closingCta.cta1Text}
                </Link>
                {closingCta.cta2Text && closingCta.cta2Link && (
                    <Link
                        to={closingCta.cta2Link}
                        className="bg-transparent hover:bg-white/20 border-2 border-white text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg transition duration-300"
                    >
                        {closingCta.cta2Text}
                    </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default WhyChooseUsPage;
