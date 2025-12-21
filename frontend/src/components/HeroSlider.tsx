import React, {
 useEffect,
 useState,
 useCallback,
 useContext,
 createContext,
 useMemo,
  useRef
 } from "react";




import { Link } from "react-router-dom";
import { HeroSlide } from "../types";

interface HeroSliderProps {
  slides: HeroSlide[];
}

const HeroSlider: React.FC<HeroSliderProps> = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const isProgrammaticPlayRef = useRef(false);

  const activeSlides = slides.filter(slide => slide.isActive).sort((a, b) => a.order - b.order);

  const goToPrevious = useCallback(() => {
    if (activeSlides.length === 0) return;
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? activeSlides.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, activeSlides.length]);

  const goToNext = useCallback(() => {
    if (activeSlides.length === 0) return;
    const isLastSlide = currentIndex === activeSlides.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, activeSlides.length]);

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (activeSlides.length <= 1) return;

    const currentSlide = activeSlides[currentIndex];

    if (currentSlide?.videoUrl) {
      const videoElement = videoRef.current;
      if (videoElement) {
        isProgrammaticPlayRef.current = true;
        videoElement.currentTime = 0;
        videoElement.play().catch(error => {
          isProgrammaticPlayRef.current = false; // Play failed, so reset flag
          console.warn("Autoplay was prevented:", error);
        });
      }
      
      timeoutRef.current = window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.pause();
        }
        timeoutRef.current = window.setTimeout(() => {
          goToNext();
        }, 1000); // 1-second pause
      }, 5000); // 5-second play
    } else {
      // Logic for image slides
      timeoutRef.current = window.setTimeout(goToNext, 2500);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentIndex, activeSlides, goToNext]);
  
  const handleVideoPlay = () => {
    if (isProgrammaticPlayRef.current) {
      // This is the initial autoplay event, so we let it pass.
      // We then flip the flag so the *next* play event is considered a user action.
      isProgrammaticPlayRef.current = false;
      return;
    }
    // If we get here, isProgrammaticPlayRef was false, so this is a user-initiated play.
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  if (!activeSlides.length) {
    return (
      <div className="w-full h-[300px] bg-blue-700 text-white flex flex-col items-center justify-center text-center p-4 rounded-2xl">
        <h1 className="text-2xl font-bold mb-5">TV Repair Kathmandu</h1>
        <p className="text-lg">Your trusted TV repair and service experts.</p>
      </div>
    );
  }

  const currentSlide = activeSlides[currentIndex];

  return (
    <div className="relative w-full h-[300px] md:h-[400px] lg:h-[calc(70vh-64px)] overflow-hidden group bg-gray-800 rounded-2xl">
      {currentSlide.videoUrl ? (
        <video
          ref={videoRef}
          key={currentSlide.id}
          className="w-full h-full object-cover"
          src={currentSlide.videoUrl}
          poster={currentSlide.imageUrl}
          muted
          playsInline
          onPlay={handleVideoPlay}
          controls // Add controls for user interaction
          aria-label={currentSlide.title}
        />
      ) : (
        <div
          style={{ 
              backgroundImage: `url(${currentSlide.imageUrl})`,
              backgroundColor: currentSlide.backgroundColor || "#333"
          }}
          className="w-full h-full bg-center bg-cover transition-all duration-1000 ease-in-out"
          aria-label={currentSlide.title}
          role="img"
        ></div>
      )}


      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 z-10"
        style={{ color: currentSlide.textColor || "#FFFFFF" }}
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-4 drop-shadow-lg animate-fadeInUp">
          {currentSlide.title}
        </h1>
        <p className="text-base sm:text-lg md:text-xl mb-6 md:mb-8 max-w-xl md:max-w-2xl drop-shadow-md animate-fadeInUp animation-delay-300">
          {currentSlide.subtitle}
        </p>
        <Link
          to={currentSlide.ctaLink}
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-semibold py-2.5 px-6 sm:py-3 sm:px-8 rounded-lg text-base sm:text-lg shadow-md transition duration-300 transform hover:scale-105 animate-fadeInUp animation-delay-600"
        >
          {currentSlide.ctaText}
        </Link>
      </div>

      {activeSlides.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute top-1/2 left-2 sm:left-4 transform -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-50 transition-opacity duration-300 opacity-0 group-hover:opacity-100 z-20"
            aria-label="Previous slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <button
            onClick={goToNext}
            className="absolute top-1/2 right-2 sm:right-4 transform -translate-y-1/2 bg-black bg-opacity-30 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-50 transition-opacity duration-300 opacity-0 group-hover:opacity-100 z-20"
            aria-label="Next slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </>
      )}

      {activeSlides.length > 1 && (
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {activeSlides.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => goToSlide(slideIndex)}
              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-colors duration-300 ${
                currentIndex === slideIndex ? "bg-yellow-400" : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to slide ${slideIndex + 1}`}
            ></button>
          ))}
        </div>
      )}
      <style>{`
        .animation-delay-300 {
          animation-delay: 0.3s;
        }
        .animation-delay-600 {
          animation-delay: 0.6s;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0; 
        }
      `}</style>
    </div>
  );
};

export default HeroSlider;
