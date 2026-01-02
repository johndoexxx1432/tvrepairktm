import React, { useEffect, useState, useCallback, useContext, createContext, useRef } from "react";


import { BrandItem } from '../types';

interface BrandLogoSliderProps {
  brands: BrandItem[];
}

const BrandLogoSlider: React.FC<BrandLogoSliderProps> = ({ brands }) => {
  const sliderRef = useRef<HTMLDivElement>(null);
  
  const sortedBrands = [...brands].sort((a, b) => a.order - b.order);

  // Duplicate brands for seamless infinite scroll effect if there are enough items
  const displayBrands = sortedBrands.length > 0 ? [...sortedBrands, ...sortedBrands] : [];


  if (!sortedBrands || sortedBrands.length === 0) {
    return null; 
  }

  return (
    <div className="brand-logo-slider-container">
      <div className="brand-logo-slider" ref={sliderRef}>
        {displayBrands.map((brand, index) => (
          <div key={`${brand.id}-${index}`} className="brand-logo-slide" title={brand.name}>
            <img src={brand.logoUrl} alt={`${brand.name} logo`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandLogoSlider;
