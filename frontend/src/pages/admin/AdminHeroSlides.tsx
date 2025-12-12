import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useAmin } from '../../contexts/AdminContext';
import { HeroSlide } from '../../types';
import AdminHeroSlideFormModal from './components/AdminHeroSlideFormModal';

// Common Styles
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";

const AdminHeroSlides: React.FC = () => {
  const { heroSlides, deleteHeroSlideAsAdmin } = useAdmin();

  const [isHeroSlideModalOpen, setIsHeroSlideModalOpen] = useState(false);
  const [currentHeroSlideToEdit, setCurrentHeroSlideToEdit] = useState<HeroSlide | null>(null);

  const openHeroSlideModal = (slide?: HeroSlide) => {
    setCurrentHeroSlideToEdit(slide || null);
    setIsHeroSlideModalOpen(true);
  };
  
  const closeModal = () => {
    setCurrentHeroSlideToEdit(null);
    setIsHeroSlideModalOpen(false);
  }

  const handleDeleteHeroSlide = async (slideId: string) => {
    if (window.confirm("Are you sure you want to delete this hero slide?")) {
      await deleteHeroSlideAsAdmin(slideId);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Hero Slides</h2>
        <button onClick={() => openHeroSlideModal()} className={buttonStyle}>
          Add New Slide
        </button>
      </div>
      <div className="space-y-4">
        {heroSlides.sort((a, b) => a.order - b.order).map(slide => (
          <div key={slide.id} className="p-4 border rounded-md shadow-sm bg-gray-50">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">
                  {slide.title} (Order: {slide.order})
                  <span className={`text-xs ml-2 px-1.5 py-0.5 rounded-full ${slide.isActive ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                    {slide.isActive ? 'Active' : 'Inactive'}
                  </span>
                </h3>
                <p className="text-sm text-gray-600">{slide.subtitle}</p>
                <p className="text-xs">CTA: "{slide.ctaText}" &rarr; {slide.ctaLink}</p>
                <div className="flex gap-2 items-center">
                    <img src={slide.imageUrl} alt={slide.title} className="h-16 w-auto rounded mt-1"/>
                    {slide.videoUrl && <video src={slide.videoUrl} className="h-16 w-auto rounded mt-1" muted />}
                </div>
              </div>
              <div className="space-x-2 flex-shrink-0">
                <button onClick={() => openHeroSlideModal(slide)} className={editButtonStyle}>Edit</button>
                <button onClick={() => handleDeleteHeroSlide(slide.id)} className={deleteButtonStyle}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminHeroSlideFormModal 
        isOpen={isHeroSlideModalOpen}
        onClose={closeModal}
        editingSlide={currentHeroSlideToEdit}
        onSubmitSuccess={closeModal}
      />
    </div>
  );
};

export default AdminHeroSlides;
