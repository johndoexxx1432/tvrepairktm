import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { AboutUsSectionType, TextWithImageSection, IconGridSection, TeamShowcaseSection, CallToActionSection, FullWidthTextSection } from "../types";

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
  const [currentIndex, setCurrentIndex] = useState(0);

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
        textColor: section.textColor || "#FFFFFF", // Default to white text on image/dark bg
        backgroundColor: section.backgroundColor || "#334155", // Default dark slate if no image
      };
    }).filter(slide => slide.title); // Ensure slides have a title
  };
  
  const slides = transformSectionsToSlides(sections);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setTimeout(nextSlide, 2200); // 2.2 seconds
    return () => clearTimeout(timer);
  }, [currentIndex, nextSlide, slides.length]);

  if (!slides || slides.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-[300px] md:h-[350px] lg:h-[calc(50vh-64px)] max-h-[400px] overflow-hidden group bg-slate-700 text-white">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out flex flex-col items-center justify-center text-center p-4 z-10
            ${index === currentIndex ? "opacity-100 z-20" : "opacity-0 z-10"}`
          }
          style={{ 
            backgroundImage: slide.backgroundImageUrl ? `url(${slide.backgroundImageUrl})` : "none",
            backgroundColor: !slide.backgroundImageUrl ? slide.backgroundColor : "transparent",
            backgroundSize: "cover",
            backgroundPosition: "center",
            color: slide.textColor,
          }}
          aria-hidden={index !== currentIndex}
        >
          {/* Overlay for readability if background image exists */}
          {slide.backgroundImageUrl && <div className="absolute inset-0 bg-black bg-opacity-50 z-0"></div>}
          
          <div className="relative z-10 animate-fadeInUp">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 md:mb-3 drop-shadow-md">
              {slide.title}
            </h2>
            {slide.description && (
              <p className="text-sm sm:text-md md:text-lg mb-4 md:mb-6 max-w-lg md:max-w-xl drop-shadow-sm line-clamp-3">
                {slide.description}
              </p>
            )}
            <a
              href={slide.ctaLink}
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-semibold py-2 px-4 sm:py-2.5 sm:px-6 rounded-lg text-sm sm:text-base shadow-md transition duration-300 transform hover:scale-105"
            >
              {slide.ctaText}
            </a>
          </div>
        </div>
      ))}
      
      {slides.length > 1 && (
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1.5 z-30">
          {slides.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => setCurrentIndex(slideIndex)}
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors duration-300 
                ${currentIndex === slideIndex ? "bg-yellow-400" : "bg-gray-300 bg-opacity-50 hover:bg-opacity-75"}`
              }
              aria-label={`Go to slide ${slideIndex + 1}`}
            ></button>
          ))}
        </div>
      )}
      <style>{`
        .animate-fadeInUp {
          animation: fadeInUpInternal 0.7s ease-out forwards;
          opacity: 0;
        }
        @keyframes fadeInUpInternal {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default AboutUsDynamicHeaderSlider;
