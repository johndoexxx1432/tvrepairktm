import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { Link } from "react-router-dom";
import { useContent } from "@/contexts/ContentContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { AboutUsSectionType, TextWithImageSection, IconGridSection, TeamShowcaseSection, CallToActionSection, FullWidthTextSection, LocationSection, AboutUsPageContent, TeamMember, IconGridItem } from "../types"; 

interface InternalSlide {
  id: string;
  title?: string;
  description?: string;
  backgroundImageUrl?: string;
  ctaText: string;
  ctaLink: string;
  textColor?: string;
  backgroundColor?: string;
}

interface AboutUsDynamicHeaderSliderProps {
  sections: AboutUsSectionType[];
}

const AboutUsDynamicHeaderSlider: React.FC<AboutUsDynamicHeaderSliderProps> = ({ sections }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const transformSectionsToSlides = (sectionsToTransform: AboutUsSectionType[]): InternalSlide[] => {
    return sectionsToTransform.map(section => {
      let description = section.subtitle || "";
      if (!description) {
        switch (section.type) {
          case "textWithImage":
          case "fullWidthText":
            description = (section as TextWithImageSection | FullWidthTextSection).paragraphs[0]?.substring(0, 120) + "..." || "Details below";
            break;
          case "iconGrid":
            description = (section as IconGridSection).items.slice(0, 2).map(item => item.title).join(", ") + "..." || "Key features described";
            break;
          case "teamShowcase":
            description = (section as TeamShowcaseSection).introductionText?.substring(0, 120) + "..." || "Meet our experts";
            break;
          case "callToAction":
            description = (section as CallToActionSection).text.substring(0, 120) + "..." || "Take action now";
            break;
          default:
            description = "Learn more about this section.";
        }
      }

      return {
        id: section.id,
        title: section.title || `Section: ${section.type}`,
        description: description.length > 150 ? description.substring(0, 147) + "..." : description,
        backgroundImageUrl: section.backgroundImageUrl,
        ctaText: "View Section",
        ctaLink: `#${section.id}`,
        textColor: section.textColor || "#FFFFFF",
        backgroundColor: section.backgroundColor || "#1e293b",
      };
    }).filter(slide => slide.title);
  };
  
  const slides = transformSectionsToSlides(sections);

  const nextSlide = React.useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
  }, [slides.length]);

  React.useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setTimeout(nextSlide, 3000);
    return () => clearTimeout(timer);
  }, [currentIndex, nextSlide, slides.length]);

  if (!slides || slides.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full min-h-[40vh] max-h-[60vh] overflow-hidden group bg-gray-800 text-white px-0.5">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out flex flex-col items-center justify-center text-center px-0.5 py-4 xs:py-5 sm:py-6 z-10
            ${index === currentIndex ? "opacity-100 scale-100 z-20" : "opacity-0 scale-95 z-10"}`}
          style={{ 
            backgroundImage: slide.backgroundImageUrl ? `url(${slide.backgroundImageUrl})` : "none",
            backgroundColor: !slide.backgroundImageUrl ? slide.backgroundColor : "transparent",
            backgroundSize: "cover",
            backgroundPosition: "center",
            color: slide.textColor,
          }}
          aria-hidden={index !== currentIndex}
        >
          {slide.backgroundImageUrl && <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/40 z-0"></div>}
          <div className="relative z-10 animate-slideIn">
            <h2 className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-bold mb-1 xs:mb-1.5 drop-shadow-lg tracking-tight">
              {slide.title}
            </h2>
            {slide.description && (
              <p className="text-xs xs:text-sm sm:text-base md:text-base mb-1.5 xs:mb-2 max-w-[90%] xs:max-w-xs sm:max-w-md drop-shadow-md line-clamp-2 text-gray-300">
                {slide.description}
              </p>
            )}
            <a
              href={slide.ctaLink}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 px-3 xs:py-2 xs:px-4 rounded-lg text-xs xs:text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              {slide.ctaText}
            </a>
          </div>
        </div>
      ))}
      {slides.length > 1 && (
        <div className="absolute bottom-2 xs:bottom-3 sm:bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1.5 z-30">
          {slides.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => setCurrentIndex(slideIndex)}
              className={`w-2 h-2 xs:w-2.5 xs:h-2.5 rounded-full transition-all duration-300 
                ${currentIndex === slideIndex ? "bg-indigo-500 scale-125" : "bg-gray-400/70 hover:bg-gray-300"}`}
              aria-label={`Go to slide ${slideIndex + 1}`}
            ></button>
          ))}
        </div>
      )}
      <style>{`
        .animate-slideIn {
          animation: slideIn 0.8s ease-out forwards;
          opacity: 0;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};

const SectionIconMap: React.FC<{iconIdentifier: string, className?: string, isTeam?: boolean, altText?: string}> = ({iconIdentifier, className = "h-10 w-10", isTeam = false, altText = "Icon"}) => {
  const defaultClasses = isTeam ? `${className} rounded-full object-cover mx-auto mb-2 border-2 border-indigo-500 shadow-lg` : `${className} mx-auto mb-2`;
  
  if (isTeam && (iconIdentifier.startsWith("http") || iconIdentifier.startsWith("/"))) {
    return <img src={iconIdentifier} alt={altText || "Team Member"} className={defaultClasses} />;
  }
  if (isTeam) {
    const initials = (altText || iconIdentifier || "TM")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase())
      .join("") || "TM";
    return (
      <div className={`${defaultClasses} bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold`}>
        {initials}
      </div>
    );
  }

  const svgIcons: Record<string, JSX.Element> = {
    quality: <svg xmlns="http://www.w3.org/2000/svg" className={`${defaultClasses} text-indigo-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    trust: <svg xmlns="http://www.w3.org/2000/svg" className={`${defaultClasses} text-teal-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
    expertise: <svg xmlns="http://www.w3.org/2000/svg" className={`${defaultClasses} text-purple-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
  };

  return svgIcons[iconIdentifier] || (
    <div className={`${defaultClasses} bg-gray-100 rounded-lg flex items-center justify-center text-base text-gray-500`}>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3/4 w-3/4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
      </svg>
    </div>
  );
};

const RenderTextWithImageSection: React.FC<{ section: TextWithImageSection }> = ({ section }) => {
  const textOrderClass = section.textSide === "left" ? "md:order-1" : "md:order-2";
  const imageOrderClass = section.textSide === "left" ? "md:order-2" : "md:order-1";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 xs:gap-3 sm:gap-4 px-0.5">
      <div className={`animate-slideIn ${textOrderClass}`}>
        {section.subtitle && <p className="text-indigo-600 font-semibold mt-0.5 mb-0.5 text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">{section.subtitle}</p>}
        <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
        {section.paragraphs.map((paragraph, index) => (
          <p key={index} className="text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed mt-0.5 mb-0.5 text-gray-600">
            {paragraph}
          </p>
        ))}
        {section.ctaButtonText && section.ctaButtonLink && (
          <Link to={section.ctaButtonLink} className="mt-0.5 inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 px-3 xs:py-2 xs:px-4 rounded-lg text-xs xs:text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            {section.ctaButtonText}
          </Link>
        )}
      </div>
      <div className={`animate-slideIn ${imageOrderClass}`}>
        {section.imageUrl && (
          <img 
            src={section.imageUrl} 
            alt={section.title || "Section image"} 
            className="rounded-lg shadow-lg w-full h-auto object-cover aspect-[16/9] max-h-[300px] xs:max-h-[350px] sm:max-h-[400px]" 
          />
        )}
      </div>
    </div>
  );
};

const RenderIconGridSection: React.FC<{ section: IconGridSection }> = ({ section }) => {
  const gridColsClass = section.columns === 2 ? "md:grid-cols-2" : section.columns === 4 ? "md:grid-cols-4" : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
  return (
    <div className="text-center px-0.5">
      {section.subtitle && <p className="text-indigo-600 font-semibold mt-0.5 mb-0.5 text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">{section.subtitle}</p>}
      <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
      <div className={`grid grid-cols-1 ${gridColsClass} gap-2 xs:gap-3 sm:gap-4`}>
        {section.items.map((item: IconGridItem) => (
          <div key={item.id} className={`p-3 xs:p-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${section.backgroundImageUrl ? "bg-white/20 backdrop-blur-md" : "bg-white"}`}>
            <div className={`mb-2 p-2 rounded-full ${section.backgroundImageUrl ? "bg-white/30" : "bg-indigo-50"}`}>
              <SectionIconMap iconIdentifier={item.iconIdentifier} className={`h-8 w-8 xs:h-9 xs:w-9 ${section.backgroundImageUrl ? "text-white" : "text-indigo-600"}`} altText={item.title} />
            </div>
            <h3 className={`text-sm xs:text-[clamp(0.875rem,2.5vw,1rem)] sm:text-[clamp(1rem,2vw,1.125rem)] font-semibold mb-1 ${section.backgroundImageUrl ? "text-white" : "text-gray-800"}`}>{item.title}</h3>
            <p className={`text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed ${section.backgroundImageUrl ? "text-gray-300" : "text-gray-600"}`}>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const RenderTeamShowcaseSection: React.FC<{ section: TeamShowcaseSection }> = ({ section }) => {
  const sortedMembers = [...section.members].sort((a,b) => a.order - b.order);
  const gridColsClass = section.displayStyle === "list" ? "md:grid-cols-1" : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
  return (
    <div className="text-center px-0.5">
      {section.subtitle && <p className="text-indigo-600 font-semibold mt-0.5 mb-0.5 text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">{section.subtitle}</p>}
      <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
      {section.introductionText && (
        <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] max-w-3xl mx-auto mt-0.5 mb-0.5 text-gray-600">{section.introductionText}</p>
      )}
      <div className={`grid grid-cols-1 ${gridColsClass} gap-2 xs:gap-3 sm:gap-4`}>
        {sortedMembers.map((member: TeamMember) => (
          <div key={member.id} className={`p-3 xs:p-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${section.backgroundImageUrl ? "bg-white/10 backdrop-blur-md text-white" : "bg-white text-gray-800"}`}>
            <SectionIconMap iconIdentifier={member.imageUrl} className="w-16 h-16 xs:w-18 xs:h-18 sm:w-20 sm:h-20" isTeam={true} altText={member.name} />
            <h3 className="text-sm xs:text-[clamp(0.875rem,2.5vw,1rem)] sm:text-[clamp(1rem,2vw,1.125rem)] font-semibold mt-0.5 mb-0.5">{member.name}</h3>
            <p className={`text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-medium mb-0.5 ${section.backgroundImageUrl ? "text-indigo-300" : "text-indigo-600"}`}>{member.role}</p>
            <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-snug text-gray-600">{member.bioSnippet}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const RenderCallToActionSection: React.FC<{ section: CallToActionSection }> = ({ section }) => {
  const isTextEffectivelyLight = () => {
    if (section.textColor) {
      const tcLower = section.textColor.toLowerCase();
      return tcLower === "#ffffff" || tcLower === "#f9fafb" || tcLower === "#e5e7eb" || tcLower === "#f3f4f6";
    }
    return !!section.backgroundImageUrl; 
  };
  const textIsLight = isTextEffectivelyLight();

  let secondaryButtonClasses = "font-semibold py-1.5 px-3 xs:py-2 xs:px-4 rounded-lg text-xs xs:text-sm sm:text-base shadow-lg transition-all duration-300 hover:scale-105 w-full sm:w-auto border-2 ";
  secondaryButtonClasses += textIsLight ? "border-indigo-400 text-indigo-400 hover:bg-indigo-400 hover:text-white" : "border-indigo-600 text-indigo-600 hover:bg-indigo-600 hover:text-white";
  
  return (
    <div className="text-center px-0.5">
      {section.subtitle && <p className={`font-semibold mt-0.5 mb-0.5 text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] ${textIsLight ? "text-white/90" : "text-gray-600"}`}>{section.subtitle}</p>}
      <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
      <p className={`text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] mb-1.5 max-w-3xl mx-auto ${textIsLight ? "text-white/90" : "text-gray-600"}`}>{section.text}</p>
      <div className="flex flex-col sm:flex-row justify-center items-center gap-1.5 xs:gap-2 sm:gap-3">
        <Link
          to={section.primaryCtaLink}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 px-3 xs:py-2 xs:px-4 rounded-lg text-xs xs:text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 w-full sm:w-auto"
        >
          {section.primaryCtaText}
        </Link>
        {section.secondaryCtaText && section.secondaryCtaLink && (
          <Link
            to={section.secondaryCtaLink}
            className={secondaryButtonClasses}
          >
            {section.secondaryCtaText}
          </Link>
        )}
      </div>
    </div>
  );
};

const RenderFullWidthTextSection: React.FC<{section: FullWidthTextSection}> = ({ section }) => {
  const alignmentClass = `text-${section.alignment || "left"}`;
  return (
    <div className={`max-w-[95%] mx-auto ${alignmentClass} px-0.5`}>
      {section.subtitle && <p className="text-indigo-600 font-semibold mt-0.5 mb-0.5 text-sm xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">{section.subtitle}</p>}
      <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
      {section.paragraphs.map((p, i) => (
        <p key={i} className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed mt-0.5 mb-0.5 text-gray-600">{p}</p>
      ))}
    </div>
  );
};

const RenderLocationSection: React.FC<{section: LocationSection}> = ({ section }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 xs:gap-3 sm:gap-4 px-0.5">
      <div>
        <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold mt-0.5 mb-0.5 tracking-tight">{section.title}</h2>
        <address className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] leading-relaxed mt-0.5 mb-0.5 not-italic whitespace-pre-wrap text-gray-600">{section.address}</address>
        {section.accessibilityInfo && <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] mt-0.5 mb-0.5 text-gray-600">{section.accessibilityInfo}</p>}
      </div>
      <div>
        {section.mapEmbedUrl ? (
          <iframe 
            src={section.mapEmbedUrl} 
            width="100%" 
            height="100%" 
            style={{ border: 0, borderRadius: "0.375rem" }} 
            allowFullScreen={false} 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Shop Location"
            className="w-full h-[180px] xs:h-[200px] sm:h-[250px] md:h-[300px] rounded-lg shadow-lg"
          ></iframe>
        ) : (
          <div className="w-full h-[180px] xs:h-[200px] sm:h-[250px] md:h-[300px] bg-gray-100 rounded-lg flex items-center justify-center">
            <p className="text-gray-500 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]">Map will be shown here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

     


   const AboutUsPage: React.FC = () => {
  const { aboutUsContent, isLoading } = useContent();

  console.log("🔍 DEBUG: aboutUsContent =", aboutUsContent);

  if (isLoading || !aboutUsContent) {
    return <LoadingSpinner />;
  }

  // 🔥 ELEGANT FIX: Adapt simple data to complex structure
  const adaptedContent = aboutUsContent.sections ? aboutUsContent : {
    ...aboutUsContent,
    sections: [
      {
        id: "adapted-main-content",
        type: "fullWidthText" as const,
        title: aboutUsContent.title || "About Us",
        paragraphs: aboutUsContent.body ? [aboutUsContent.body] : ["Content not available."],
        order: 1,
        textSide: "left" as const
      }
    ]
  };

  const { sections } = adaptedContent;
  const sortedSections = sections ? [...sections].sort((a, b) => a.order - b.order) : [];

  console.log("🔍 ADAPTED: sections length =", sections.length);
  console.log("🔍 ADAPTED: first section =", sections[0]);

  // ... rest of your existing code unchanged


 

  const getSectionStyles = (section: AboutUsSectionType): React.CSSProperties => {
    let styles: React.CSSProperties = {
      backgroundSize: "cover",
      backgroundPosition: "center",
      borderRadius: "0.375rem",
    };
    if (section.backgroundImageUrl) {
      styles.backgroundImage = `url(${section.backgroundImageUrl})`;
    }
    if (section.backgroundColor && section.backgroundColor !== "transparent") {
      styles.backgroundColor = section.backgroundColor;
    }
    if (section.textColor) {
      styles.color = section.textColor;
    }
    return styles;
  };

  return (
    <div className="about-us-page bg-gray-50 min-h-screen">
      <div className="relative text-white overflow-hidden">
        <AboutUsDynamicHeaderSlider sections={sortedSections} />
      </div>
      <main className="mx-auto px-0.5">
        {sortedSections.map(section => (
          <section
            key={section.id}
            id={section.id}
            className="relative my-7 px-0.5 py-0.5 rounded-lg"
            style={getSectionStyles(section)}
          >
            {section.backgroundImageUrl && (
              <div 
                className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 rounded-lg"
              ></div>
            )}
            <div className="relative z-10 max-w-[98%] mx-auto px-0.5">
              {section.type === "textWithImage" && <RenderTextWithImageSection section={section} />}
              {section.type === "iconGrid" && <RenderIconGridSection section={section} />}
              {section.type === "teamShowcase" && <RenderTeamShowcaseSection section={section} />}
              {section.type === "callToAction" && <RenderCallToActionSection section={section} />}
              {section.type === "fullWidthText" && <RenderFullWidthTextSection section={section} />}
              {section.type === "location" && <RenderLocationSection section={section} />}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
};

export default AboutUsPage;
