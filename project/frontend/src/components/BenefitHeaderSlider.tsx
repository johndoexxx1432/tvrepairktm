import React, { useEffect, useState, useCallback, useContext, createContext } from "react";





import { BenefitItemDetail } from '../types';

// Icon mapping for BenefitHeaderSlider items
const HeaderBenefitIconMap: React.FC<{iconIdentifier: string, className?: string}> = ({iconIdentifier, className="h-12 w-12 text-white"}) => {
    // This can be a simplified map or use the same as WhyChooseUsPage if icons are consistent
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
    const IconComponent = svgIcons[iconIdentifier];
    if (IconComponent) return React.cloneElement(IconComponent, { className });
    return <span className={`${className} inline-flex items-center justify-center text-2xl`} aria-hidden="true">{iconIdentifier.substring(0,1).toUpperCase()}</span>;
};


interface BenefitHeaderSliderProps {
  items: BenefitItemDetail[];
}

const BenefitHeaderSlider: React.FC<BenefitHeaderSliderProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    if (items.length === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setTimeout(nextSlide, 2500); // Autoplay interval updated to 2.5 seconds
    return () => clearTimeout(timer);
  }, [currentIndex, nextSlide, items.length]);

  if (!items || items.length === 0) {
    return null; // Or a fallback placeholder
  }

  return (
    <div className="page-header-content-slider"> {/* Use generic class */}
      {items.map((item, index) => (
        <div
          key={item.id}
          className={`slide-item ${index === currentIndex ? 'active' : ''}`}
          aria-hidden={index !== currentIndex}
        >
          <div className="slide-icon">
            <HeaderBenefitIconMap iconIdentifier={item.iconIdentifier} />
          </div>
          <div>
            <h1 className="slide-title text-2xl sm:text-3xl md:text-4xl font-bold">{item.title}</h1>
            <p className="slide-description text-sm sm:text-base md:text-lg">
              {item.description.length > 100 ? `${item.description.substring(0, 97)}...` : item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BenefitHeaderSlider;
