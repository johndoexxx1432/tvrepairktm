import React, { useCallback, useEffect, useState } from "react";

import ServiceIconMap from "./ServiceIconMap";
import { ServiceItemDetail } from "../types";

interface ServiceHeaderSliderProps {
  items: ServiceItemDetail[];
}

const ServiceHeaderSlider: React.FC<ServiceHeaderSliderProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const safeItems = Array.isArray(items) ? items : [];

  const nextSlide = useCallback(() => {
    if (safeItems.length <= 1) return;
    setCurrentIndex((previousIndex) => (previousIndex + 1) % safeItems.length);
  }, [safeItems.length]);

  useEffect(() => {
    if (safeItems.length <= 1) return;

    const timer = window.setTimeout(nextSlide, 3000);
    return () => window.clearTimeout(timer);
  }, [currentIndex, nextSlide, safeItems.length]);

  useEffect(() => {
    if (currentIndex >= safeItems.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, safeItems.length]);

  if (safeItems.length === 0) {
    return null;
  }

  return (
    <div className="relative min-h-[230px] w-full overflow-hidden" aria-roledescription="carousel">
      {safeItems.map((item, index) => {
        const isActive = index === currentIndex;

        return (
          <article
            key={item.id}
            className={`absolute inset-0 flex flex-col items-center justify-center px-3 py-4 text-center transition-all duration-700 ease-in-out ${
              isActive ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0 pointer-events-none"
            }`}
            aria-hidden={!isActive}
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt=""
                className="absolute inset-0 h-full w-full rounded-lg object-cover opacity-25"
                aria-hidden="true"
              />
            )}
            <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
              <span className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-white shadow-lg backdrop-blur-sm">
                <ServiceIconMap iconIdentifier={item.iconIdentifier} className="h-8 w-8" />
              </span>
              <h1 className="text-xl font-bold tracking-tight drop-shadow-md xs:text-2xl sm:text-3xl md:text-4xl">
                {item.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-100 drop-shadow-sm sm:text-base md:text-lg">
                {item.description.length > 160 ? `${item.description.substring(0, 157)}...` : item.description}
              </p>
            </div>
          </article>
        );
      })}

      {safeItems.length > 1 && (
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {safeItems.map((item, index) => (
            <button
              key={`${item.id}-indicator`}
              type="button"
              onClick={() => setCurrentIndex(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === currentIndex ? "w-6 bg-yellow-400" : "w-2.5 bg-white/60 hover:bg-white"
              }`}
              aria-label={`Show ${item.title}`}
              aria-current={index === currentIndex}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ServiceHeaderSlider;
