import React, { useEffect, useState } from "react";

import { useAdmin } from "@/contexts/AdminContext";
import { HeroSlide } from "../../types";
import AdminHeroSlideFormModal from "./components/AdminHeroSlideFormModal";

const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";

const AdminHeroSlides: React.FC = () => {
  const { heroSlides, worksPageContent, deleteHeroSlideAsAdmin, updateWorksPageContentAsAdmin } = useAdmin();

  const [isHeroSlideModalOpen, setIsHeroSlideModalOpen] = useState(false);
  const [currentHeroSlideToEdit, setCurrentHeroSlideToEdit] = useState<HeroSlide | null>(null);
  const [worksForm, setWorksForm] = useState({
    title: "Our Works",
    subtitle: "",
    badge: "Our Work",
    emptyState: "",
  });

  useEffect(() => {
    if (!worksPageContent) return;
    setWorksForm({
      title: worksPageContent.header?.title || "Our Works",
      subtitle: worksPageContent.header?.subtitle || "",
      badge: worksPageContent.labels?.badge || "Our Work",
      emptyState: worksPageContent.labels?.emptyState || "",
    });
  }, [worksPageContent]);

  const openHeroSlideModal = (slide?: HeroSlide) => {
    setCurrentHeroSlideToEdit(slide || null);
    setIsHeroSlideModalOpen(true);
  };
  
  const closeModal = () => {
    setCurrentHeroSlideToEdit(null);
    setIsHeroSlideModalOpen(false);
  };

  const handleDeleteHeroSlide = async (slideId: string) => {
    if (window.confirm("Are you sure you want to delete this hero slide?")) {
      await deleteHeroSlideAsAdmin(slideId);
    }
  };

  const handleWorksFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateWorksPageContentAsAdmin({
      header: {
        title: worksForm.title,
        subtitle: worksForm.subtitle,
      },
      labels: {
        badge: worksForm.badge,
        emptyState: worksForm.emptyState,
      },
    });
  };

  return (
    <div className="space-y-6">
      <section className="p-4 border rounded-md shadow-sm bg-white">
        <h2 className="text-xl font-semibold mb-1">Our Works Page Content</h2>
        <p className="text-sm text-gray-600 mb-4">Update the title and labels shown on the public Our Works page.</p>
        <form className="grid gap-3" onSubmit={handleWorksFormSubmit}>
          <div>
            <label className={labelStyle}>Page title</label>
            <input className={inputStyle} value={worksForm.title} onChange={(e) => setWorksForm((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div>
            <label className={labelStyle}>Page subtitle</label>
            <textarea className={inputStyle} rows={3} value={worksForm.subtitle} onChange={(e) => setWorksForm((p) => ({ ...p, subtitle: e.target.value }))} />
          </div>
          <div>
            <label className={labelStyle}>Work badge label</label>
            <input className={inputStyle} value={worksForm.badge} onChange={(e) => setWorksForm((p) => ({ ...p, badge: e.target.value }))} />
          </div>
          <div>
            <label className={labelStyle}>Empty-state text</label>
            <input className={inputStyle} value={worksForm.emptyState} onChange={(e) => setWorksForm((p) => ({ ...p, emptyState: e.target.value }))} />
          </div>
          <div>
            <button type="submit" className={buttonStyle}>Save Our Works Content</button>
          </div>
        </form>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Hero Slides</h2>
          <button onClick={() => openHeroSlideModal()} className={buttonStyle}>
            Add New Slide
          </button>
        </div>
        <div className="space-y-4">
          {heroSlides.sort((a, b) => a.order - b.order).map((slide) => (
            <div key={slide.id} className="p-4 border rounded-md shadow-sm bg-gray-50">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">
                    {slide.title} (Order: {slide.order})
                    <span className={`text-xs ml-2 px-1.5 py-0.5 rounded-full ${slide.isActive ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"}`}>
                      {slide.isActive ? "Active" : "Inactive"}
                    </span>
                  </h3>
                  <p className="text-sm text-gray-600">{slide.subtitle}</p>
                  <p className="text-xs">CTA: "{slide.ctaText}" &rarr; {slide.ctaLink}</p>
                  <div className="flex gap-2 items-center">
                    <img src={slide.imageUrl} alt={slide.title} className="h-16 w-auto rounded mt-1" />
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
      </section>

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
