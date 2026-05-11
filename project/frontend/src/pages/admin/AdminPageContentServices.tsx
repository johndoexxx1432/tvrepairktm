import React, { type ChangeEvent, type FormEvent, useEffect, useState } from "react";



import { useAdmin } from "@/contexts/AdminContext";
import { ServicesPageContent, PageHeader, ServiceItemDetail, BrandItem } from "../../types";
import Modal from "../../components/Modal";
import { uploadToCloudinary } from "../../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import ServiceIconMap, { serviceIconMapKeys } from "../../components/ServiceIconMap";

const MAX_IMAGE_SIZE_MB = 5;
const MAX_VIDEO_SIZE_MB = 15;
const MAX_LOGO_SIZE_MB = 3;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;
const MAX_LOGO_SIZE_BYTES = MAX_LOGO_SIZE_MB * 1024 * 1024;
const SUPPORTED_LOGO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
const LOGO_FILE_ACCEPT = SUPPORTED_LOGO_MIME_TYPES.join(",");

type PageBackgroundType = "image" | "video" | "none";

interface PageContentFileStates {
  bgType: PageBackgroundType;
  bgImageFile: File | null;
  bgImageUrlToStore: string;
  bgImagePreview: string | null;
  bgVideoFile: File | null;
  bgVideoUrlToStore: string;
  bgVideoPreview: string | null;
  isUploading: boolean;
}

const initialPageHeaderForm: PageHeader = { title: "", subtitle: "" };
const initialPageContentFileStates: PageContentFileStates = {
  bgType: "none",
  bgImageFile: null, bgImageUrlToStore: "", bgImagePreview: null,
  bgVideoFile: null, bgVideoUrlToStore: "", bgVideoPreview: null,
  isUploading: false,
};
const initialServiceItemForm: Omit<ServiceItemDetail, "id"> = { iconIdentifier: "", title: "", description: "", order: 0 };
const initialBrandItemForm: Omit<BrandItem, "id"> = { name: "", logoUrl: "", order: 0 };

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const getSupportedBrands = (content: any): BrandItem[] => {
  if (Array.isArray(content?.supportedBrands)) return content.supportedBrands;
  if (Array.isArray(content?.supportedBrandsSection?.brands)) return content.supportedBrandsSection.brands;
  return [];
};

const normalizeServicesContent = (content: any): ServicesPageContent & { supportedBrandsSection: { title: string; backgroundImageUrl?: string; brands: BrandItem[] } } => {
  const brands = getSupportedBrands(content);
  return {
    id: content?.id || "services",
    ...content,
    header: {
      title: content?.header?.title || content?.title || "Services",
      subtitle: content?.header?.subtitle || content?.body || "Explore our TV repair services in Kathmandu",
    },
    serviceItems: Array.isArray(content?.serviceItems) ? content.serviceItems : [],
    serviceItemsSection: {
      title: content?.serviceItemsSection?.title || "Our Services",
      backgroundImageUrl: content?.serviceItemsSection?.backgroundImageUrl || "",
    },
    supportedBrands: brands,
    supportedBrandsSection: {
      title: content?.supportedBrandsSection?.title || "Supported Brands",
      backgroundImageUrl: content?.supportedBrandsSection?.backgroundImageUrl || "",
      brands,
    },
    closingCta: {
      title: content?.closingCta?.title || "Ready to Fix Your TV?",
      description: content?.closingCta?.description || "Contact us today for expert TV repair services.",
      ctaText: content?.closingCta?.ctaText || "Get in Touch",
      ctaLink: content?.closingCta?.ctaLink || "/contact",
    },
    headerBackgroundImageUrl: content?.headerBackgroundImageUrl || "",
    headerBackgroundVideoUrl: content?.headerBackgroundVideoUrl || "",
  };
};

const AdminPageContentServices: React.FC = () => {
  const { servicesContent, updateServicesContentAsAdmin, isLoading: isAppContextLoading } = useAdmin();
  const { addToast } = useToast();

  const adaptedServicesContent = normalizeServicesContent(servicesContent);

  const [editableServicesContent, setEditableServicesContent] = useState<ServicesPageContent | null>(adaptedServicesContent);
  const [isServicesHeaderModalOpen, setIsServicesHeaderModalOpen] = useState(false);
  const [servicesHeaderForm, setServicesHeaderForm] = useState<PageHeader>(initialPageHeaderForm);
  const [servicesFiles, setServicesFiles] = useState<PageContentFileStates>(initialPageContentFileStates);

  const [isServiceItemModalOpen, setIsServiceItemModalOpen] = useState(false);
  const [serviceItemForm, setServiceItemForm] = useState(initialServiceItemForm);
  const [editingServiceItemId, setEditingServiceItemId] = useState<string | null>(null);

  const [isBrandItemModalOpen, setIsBrandItemModalOpen] = useState(false);
  const [brandItemForm, setBrandItemForm] = useState(initialBrandItemForm);
  const [editingBrandItemId, setEditingBrandItemId] = useState<string | null>(null);
  const [brandLogoFile, setBrandLogoFile] = useState<File | null>(null);
  const [brandLogoPreview, setBrandLogoPreview] = useState<string | null>(null);
  const [isUploadingBrandLogo, setIsUploadingBrandLogo] = useState(false);

  const [servicesBrandsTitleForm, setServicesBrandsTitleForm] = useState("Supported Brands"); // 🔥 Initialized with default
  const [isServicesBrandsTitleModalOpen, setIsServicesBrandsTitleModalOpen] = useState(false);
  const [isServicesCtaModalOpen, setIsServicesCtaModalOpen] = useState(false);
  const [servicesCtaForm, setServicesCtaForm] = useState({title: "", description: "", ctaText: "", ctaLink: ""});

  useEffect(() => {
    if (adaptedServicesContent) {
      const contentCopy = JSON.parse(JSON.stringify(adaptedServicesContent));
      setEditableServicesContent(contentCopy);
      setServicesHeaderForm(contentCopy.header || initialPageHeaderForm);
      setServicesFiles({
        ...initialPageContentFileStates,
        bgImageUrlToStore: contentCopy.headerBackgroundImageUrl || "",
        bgVideoUrlToStore: contentCopy.headerBackgroundVideoUrl || "",
        bgImagePreview: contentCopy.headerBackgroundImageUrl || null,
        bgVideoPreview: contentCopy.headerBackgroundVideoUrl || null,
        bgType: contentCopy.headerBackgroundVideoUrl ? "video" : (contentCopy.headerBackgroundImageUrl ? "image" : "none"),
      });
      setServicesBrandsTitleForm(contentCopy.supportedBrandsSection?.title || "Supported Brands"); // 🔥 Fixed to use supportedBrandsSection
      setServicesCtaForm(contentCopy.closingCta || {title: "", description: "", ctaText: "", ctaLink: ""});
      // 🔥 Enhanced Debug Logging
      console.log("🔍 ADMIN DEBUG: servicesContent =", servicesContent);
      console.log("🔍 ADMIN DEBUG: adaptedServicesContent =", adaptedServicesContent);
      console.log("🔍 ADMIN DEBUG: editableServicesContent (post-set) =", contentCopy);
    } else {
      setEditableServicesContent(null);
    }
  }, [servicesContent]);

  const genericFormChange = (setter: Function, field: string, value: any, isNumber: boolean = false) => {
    setter((prev: any) => ({ ...prev, [field]: isNumber ? parseFloat(value) : value }));
  };

  const handlePageContentFileChange = (e: ChangeEvent<HTMLInputElement>, fileType: "image" | "video", setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>> ) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileStates(prev => ({ ...prev, ...(fileType === "image" ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) }));
      e.target.value = "";
      return;
    }
    const MAX_SIZE = fileType === "image" ? MAX_IMAGE_SIZE_BYTES : MAX_VIDEO_SIZE_BYTES;
    if (file.size > MAX_SIZE) {
      addToast(`File too large (max ${fileType === "image" ? MAX_IMAGE_SIZE_MB : MAX_VIDEO_SIZE_MB}MB).`, "error");
      e.target.value = "";
      return;
    }
    if (fileType === "image" && !file.type.startsWith("image/")) {
      addToast("Invalid image file.", "error");
      e.target.value = "";
      return;
    }
    if (fileType === "video" && !file.type.startsWith("video/")) {
      addToast("Invalid video file.", "error");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (fileType === "image")
        setFileStates(prev => ({ ...prev, bgImageFile: file, bgImagePreview: reader.result as string }));
      else
        setFileStates(prev => ({ ...prev, bgVideoFile: file, bgVideoPreview: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const clearPageContentFile = (fileType: "image" | "video", setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>>, inputId: string) => {
    setFileStates(prev => ({ ...prev, ...(fileType === "image" ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) }));
    const input = document.getElementById(inputId) as HTMLInputElement;
    if(input) input.value = "";
  };

  const handleServicePageHeaderEdit = () => {
    if (editableServicesContent) {
      setServicesHeaderForm(editableServicesContent.header);
      setIsServicesHeaderModalOpen(true);
    }
  };

  const handleServicePageHeaderSubmit = async () => {
    if (!editableServicesContent) return;
    setServicesFiles(prev => ({ ...prev, isUploading: true }));
    let finalImageUrl = servicesFiles.bgImageUrlToStore;
    let finalVideoUrl = servicesFiles.bgVideoUrlToStore;
    try {
      if (servicesFiles.bgType === "image" && servicesFiles.bgImageFile) {
        finalImageUrl = await uploadToCloudinary(servicesFiles.bgImageFile, "image");
        finalVideoUrl = "";
      } else if (servicesFiles.bgType === "video" && servicesFiles.bgVideoFile) {
        finalVideoUrl = await uploadToCloudinary(servicesFiles.bgVideoFile, "video");
        finalImageUrl = "";
      } else if (servicesFiles.bgType === "none") {
        finalImageUrl = "";
        finalVideoUrl = "";
      }
      const updatedContent = {
        ...editableServicesContent,
        header: servicesHeaderForm,
        headerBackgroundImageUrl: finalImageUrl || undefined,
        headerBackgroundVideoUrl: finalVideoUrl || undefined
      };
      setEditableServicesContent(updatedContent);
      setIsServicesHeaderModalOpen(false);
      addToast("Services Header updated locally. Save page to persist.", "info");
    } catch (error: any) {
      addToast(`Background upload failed: ${error.message}`, "error");
    } finally {
      setServicesFiles(prev => ({ ...prev, isUploading: false, bgImageFile: null, bgVideoFile: null }));
    }
  };

  const handleServiceItemSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editableServicesContent) return;
    const item = { ...serviceItemForm, id: editingServiceItemId || `service-${Date.now()}` };
    const items = [...(Array.isArray(editableServicesContent.serviceItems) ? editableServicesContent.serviceItems : [])];
    const existingIndex = items.findIndex(i => i.id === editingServiceItemId);
    if (existingIndex > -1) items[existingIndex] = item;
    else items.push(item);
    setEditableServicesContent(prev => prev ? { ...prev, serviceItems: items.sort((a,b)=>a.order-b.order) } : null);
    addToast("Service item updated locally.", "info");
    setIsServiceItemModalOpen(false);
    setEditingServiceItemId(null);
  };

  const openServiceItemModal = (item?: ServiceItemDetail) => {
    if (item) {
      setServiceItemForm({ iconIdentifier: item.iconIdentifier, title: item.title, description: item.description, order: item.order });
      setEditingServiceItemId(item.id);
    } else {
      setServiceItemForm(initialServiceItemForm);
      setEditingServiceItemId(null);
    }
    setIsServiceItemModalOpen(true);
  };

  const deleteServiceItem = (id: string) => {
    if (!editableServicesContent) return;
    setEditableServicesContent(prev => prev ? { ...prev, serviceItems: (Array.isArray(prev.serviceItems) ? prev.serviceItems : []).filter(i => i.id !== id) } : null);
    addToast("Service item removed locally.", "info");
  };

  const handleBrandLogoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_LOGO_SIZE_BYTES) {
        addToast(`Logo too large (max ${MAX_LOGO_SIZE_MB}MB).`, "error");
        e.target.value = "";
        return;
      }
      if (!SUPPORTED_LOGO_MIME_TYPES.includes(file.type)) {
        addToast("Invalid logo file. Use JPEG, PNG, WebP, or SVG.", "error");
        e.target.value = "";
        return;
      }
      setBrandLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setBrandLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
      setBrandItemForm(prev => ({ ...prev, logoUrl: "" }));
    } else {
      setBrandLogoFile(null);
      setBrandLogoPreview(editingBrandItemId && editableServicesContent ? getSupportedBrands(editableServicesContent).find(b=>b.id===editingBrandItemId)?.logoUrl || null : null); // 🔥 Fixed to use supportedBrandsSection.brands
    }
  };

  const clearBrandLogoFile = () => {
    setBrandLogoFile(null);
    setBrandLogoPreview(editingBrandItemId && editableServicesContent ? getSupportedBrands(editableServicesContent).find(b=>b.id===editingBrandItemId)?.logoUrl || "" : ""); // 🔥 Fixed to use supportedBrandsSection.brands
    setBrandItemForm(prev => ({ ...prev, logoUrl: editingBrandItemId && editableServicesContent ? getSupportedBrands(editableServicesContent).find(b=>b.id===editingBrandItemId)?.logoUrl || "" : "" })); // 🔥 Fixed
    const input = document.getElementById("brandItemLogoFile") as HTMLInputElement;
    if(input) input.value = "";
  };

  const handleBrandItemSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editableServicesContent) return;
    let finalLogoUrl = brandItemForm.logoUrl;
    if (brandLogoFile) {
      setIsUploadingBrandLogo(true);
      try {
        finalLogoUrl = await uploadToCloudinary(brandLogoFile, "image");
      } catch (err) {
        addToast("Brand logo upload failed.", "error");
        setIsUploadingBrandLogo(false);
        return;
      }
      setIsUploadingBrandLogo(false);
    }
    if (!finalLogoUrl) {
      addToast("Brand logo is required.", "warning");
      return;
    }
    const item: BrandItem = { ...brandItemForm, id: editingBrandItemId || `brand-${Date.now()}`, logoUrl: finalLogoUrl };
    const items = [...getSupportedBrands(editableServicesContent)]; // 🔥 Fixed to use supportedBrandsSection.brands
    const existingIndex = items.findIndex(i => i.id === editingBrandItemId);
    if (existingIndex > -1) items[existingIndex] = item;
    else items.push(item);
    const sortedItems = items.sort((a,b)=>Number(a.order || 0)-Number(b.order || 0));
    setEditableServicesContent(prev => prev ? { ...prev, supportedBrands: sortedItems, supportedBrandsSection: { ...prev.supportedBrandsSection, brands: sortedItems } } : null); // 🔥 Fixed
    addToast("Brand item updated locally.", "info");
    setIsBrandItemModalOpen(false);
    setEditingBrandItemId(null);
  };

  const openBrandItemModal = (item?: BrandItem) => {
    if (item) {
      setBrandItemForm({ name: item.name, logoUrl: item.logoUrl, order: item.order });
      setBrandLogoPreview(item.logoUrl);
      setEditingBrandItemId(item.id);
    } else {
      setBrandItemForm(initialBrandItemForm);
      setBrandLogoPreview(null);
      setEditingBrandItemId(null);
    }
    setBrandLogoFile(null);
    setIsBrandItemModalOpen(true);
  };

  const deleteBrandItem = (id: string) => {
    if (!editableServicesContent) return;
    setEditableServicesContent(prev => { if (!prev) return null; const brands = getSupportedBrands(prev).filter(i => i.id !== id); return { ...prev, supportedBrands: brands, supportedBrandsSection: { ...prev.supportedBrandsSection, brands } }; }); // 🔥 Fixed
    addToast("Brand item removed locally.", "info");
  };

  const handleServicesBrandsTitleEdit = () => {
    if (editableServicesContent) {
      setServicesBrandsTitleForm(editableServicesContent.supportedBrandsSection?.title || "Supported Brands"); // 🔥 Fixed
      setIsServicesBrandsTitleModalOpen(true);
    }
  };

  const handleServicesBrandsTitleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editableServicesContent) return;
    setEditableServicesContent(prev => {
      if (!prev) return null;
      return {
        ...prev,
        supportedBrandsSection: {
          ...prev.supportedBrandsSection,
          title: servicesBrandsTitleForm
        }
      };
    });
    addToast("Supported brands title updated locally.", "info");
    setIsServicesBrandsTitleModalOpen(false);
  };

  const handleServicesCtaEdit = () => {
    if (editableServicesContent) {
      setServicesCtaForm(editableServicesContent.closingCta);
      setIsServicesCtaModalOpen(true);
    }
  };

  const handleServicesCtaSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editableServicesContent) return;
    setEditableServicesContent(prev => prev ? { ...prev, closingCta: servicesCtaForm } : null);
    addToast("Services CTA updated locally.", "info");
    setIsServicesCtaModalOpen(false);
  };

  const saveServicesPage = async () => {
    if (editableServicesContent) {
      try {
        await updateServicesContentAsAdmin(normalizeServicesContent(editableServicesContent));
        addToast("Services page saved successfully", "success");
      } catch (error: any) {
        addToast(`Failed to save services page: ${error.message || "An error occurred"}`, "error");
      }
    } else {
      addToast("No content to save", "warning");
    }
  };

  if (isAppContextLoading && !editableServicesContent) {
    return <LoadingSpinner />;
  }
  if (!editableServicesContent) {
    return <p>Services Page content not available or failed to load.</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Services Page Content</h2>
        <button onClick={saveServicesPage} className={smallSaveButton}>Save Services Page</button>
      </div>
      <div className="space-y-4">
        {/* Header Management */}
        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">Page Header</h3>
            <button onClick={handleServicePageHeaderEdit} className={editButtonStyle}>Edit Header</button>
          </div>
          <p className="text-xs">Title: {editableServicesContent?.header?.title || "Loading..."}</p> {/* 🔥 Added optional chaining */}
          {editableServicesContent?.headerBackgroundImageUrl && <img src={editableServicesContent.headerBackgroundImageUrl} alt="Header BG" className="h-12 w-auto my-1"/>}
          {editableServicesContent?.headerBackgroundVideoUrl && <p className="text-xs">Video BG: {editableServicesContent.headerBackgroundVideoUrl.slice(-30)}</p>}
        </div>
        {isServicesHeaderModalOpen && (
          <Modal isOpen={isServicesHeaderModalOpen} onClose={() => setIsServicesHeaderModalOpen(false)} title="Edit Services Page Header" maxWidthClass="max-w-lg">
            <form onSubmit={(e) => { e.preventDefault(); handleServicePageHeaderSubmit(); }} className={`${scrollableFormContainerStyle} space-y-3`}>
              <input type="text" placeholder="Title" value={servicesHeaderForm.title} onChange={e => genericFormChange(setServicesHeaderForm, "title", e.target.value)} className={inputStyle}/>
              <textarea placeholder="Subtitle" value={servicesHeaderForm.subtitle} onChange={e => genericFormChange(setServicesHeaderForm, "subtitle", e.target.value)} rows={2} className={inputStyle}/>
              <div className="text-sm font-medium text-gray-700">
                Background Type:
                <label className="ml-2"><input type="radio" name="services-bgType" value="none" checked={servicesFiles.bgType === "none"} onChange={() => setServicesFiles(s=>({...s, bgType: "none"}))} /> None</label>
                <label className="ml-2"><input type="radio" name="services-bgType" value="image" checked={servicesFiles.bgType === "image"} onChange={() => setServicesFiles(s=>({...s, bgType: "image"}))} /> Image</label>
                <label className="ml-2"><input type="radio" name="services-bgType" value="video" checked={servicesFiles.bgType === "video"} onChange={() => setServicesFiles(s=>({...s, bgType: "video"}))} /> Video</label>
              </div>
              {servicesFiles.bgType === "image" && (
                <div>
                  <label className={labelStyle}>Header Background Image (Max {MAX_IMAGE_SIZE_MB}MB)</label>
                  <input type="file" id="services-bgImageFile" accept="image/*" onChange={(e)=>handlePageContentFileChange(e,"image",setServicesFiles)} className={fileInputStyle}/>
                  <input type="url" placeholder="Or Image URL" value={servicesFiles.bgImageUrlToStore} onChange={e => {setServicesFiles(s=>({...s, bgImageUrlToStore: e.target.value, bgImageFile: null, bgImagePreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!servicesFiles.bgImageFile}/>
                  {servicesFiles.bgImagePreview && <div className="flex items-center"><img src={servicesFiles.bgImagePreview} alt="preview" className="h-16 w-auto my-1"/><button type="button" onClick={()=>clearPageContentFile("image", setServicesFiles, `services-bgImageFile`)} className="text-xs text-red-500 ml-1">Clear</button></div>}
                </div>
              )}
              {servicesFiles.bgType === "video" && (
                <div>
                  <label className={labelStyle}>Header Background Video (Max {MAX_VIDEO_SIZE_MB}MB)</label>
                  <input type="file" id="services-bgVideoFile" accept="video/*" onChange={(e)=>handlePageContentFileChange(e,"video",setServicesFiles)} className={fileInputStyle}/>
                  <input type="url" placeholder="Or Video URL (e.g. YouTube embed)" value={servicesFiles.bgVideoUrlToStore} onChange={e => {setServicesFiles(s=>({...s, bgVideoUrlToStore: e.target.value, bgVideoFile: null, bgVideoPreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!servicesFiles.bgVideoFile}/>
                  {servicesFiles.bgVideoPreview && servicesFiles.bgVideoFile && <video src={servicesFiles.bgVideoPreview} controls className="h-20 w-auto my-1" />}
                  {servicesFiles.bgVideoPreview && !servicesFiles.bgVideoFile && <p className="text-xs">URL: {servicesFiles.bgVideoPreview.slice(0,50)}...</p>}
                  {servicesFiles.bgVideoFile && <button type="button" onClick={()=>clearPageContentFile("video", setServicesFiles, `services-bgVideoFile`)} className="text-xs text-red-500">Clear File</button>}
                </div>
              )}
              <button type="submit" className={`${buttonStyle} w-full`} disabled={servicesFiles.isUploading}>{servicesFiles.isUploading ? "Uploading..." : "Save Header"}</button>
            </form>
          </Modal>
        )}

        {/* Service Items */}
        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">Service Items (for Header Slider & Page)</h3>
            <button onClick={() => openServiceItemModal()} className={editButtonStyle}>Add Item</button>
          </div>
          <div className="space-y-1 mt-1 max-h-40 overflow-y-auto">
            {(Array.isArray(editableServicesContent?.serviceItems) ? editableServicesContent.serviceItems : []).map((item: any) => (
              <div key={item.id} className="text-xs p-1 border-t flex justify-between items-center">
                <span>{item.title} (Icon: {item.iconIdentifier}, Ord: {item.order})</span>
                <div>
                  <button onClick={() => openServiceItemModal(item)} className={`${editButtonStyle} mr-1`}>Edit</button>
                  <button onClick={() => deleteServiceItem(item.id)} className={deleteButtonStyle}>Del</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        {isServiceItemModalOpen && (
          <Modal isOpen={isServiceItemModalOpen} onClose={() => setIsServiceItemModalOpen(false)} title={editingServiceItemId ? "Edit Service Item" : "Add Service Item"}>
            <form onSubmit={handleServiceItemSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
              <div>
                <label className={labelStyle}>Icon</label>
                <div className="mt-2 grid grid-cols-6 sm:grid-cols-8 gap-2 border p-2 rounded-md bg-gray-50">
                  {serviceIconMapKeys.map(iconKey => (
                    <button
                      type="button"
                      key={iconKey}
                      onClick={() => genericFormChange(setServiceItemForm, "iconIdentifier", iconKey)}
                      className={`p-2 rounded-md transition-colors ${serviceItemForm.iconIdentifier === iconKey ? "bg-blue-500 ring-2 ring-offset-1 ring-blue-500" : "bg-white hover:bg-gray-200"}`}
                      title={iconKey}
                    >
                      <ServiceIconMap iconIdentifier={iconKey} className={`h-6 w-6 mx-auto ${serviceItemForm.iconIdentifier === iconKey ? "text-white" : "text-gray-600"}`} />
                    </button>
                  ))}
                </div>
                <input type="text" placeholder="Or enter custom identifier" value={serviceItemForm.iconIdentifier} onChange={e => genericFormChange(setServiceItemForm, "iconIdentifier", e.target.value)} className={`${inputStyle} mt-2 text-sm`} required/>
              </div>
              <input type="text" placeholder="Title" value={serviceItemForm.title} onChange={e => genericFormChange(setServiceItemForm, "title", e.target.value)} className={inputStyle} required/>
              <textarea placeholder="Description" value={serviceItemForm.description} onChange={e => genericFormChange(setServiceItemForm, "description", e.target.value)} rows={2} className={inputStyle} required/>
              <input type="number" placeholder="Order" value={serviceItemForm.order} onChange={e => genericFormChange(setServiceItemForm, "order", e.target.value, true)} className={inputStyle} required/>
              <button type="submit" className={`${buttonStyle} w-full`}>Save Item</button>
            </form>
          </Modal>
        )}

        {/* Supported Brands Title */}
        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">Supported Brands Section Title</h3>
            <button onClick={handleServicesBrandsTitleEdit} className={editButtonStyle}>Edit Title</button>
          </div>
          <p className="text-xs">Current Title: {editableServicesContent?.supportedBrandsSection?.title || "Supported Brands"}</p> {/* 🔥 Added optional chaining */}
        </div>
        {isServicesBrandsTitleModalOpen && (
          <Modal isOpen={isServicesBrandsTitleModalOpen} onClose={() => setIsServicesBrandsTitleModalOpen(false)} title="Edit Supported Brands Section Title">
            <form onSubmit={handleServicesBrandsTitleSubmit} className={`${scrollableFormContainerStyle} space-y-2`}>
              <input type="text" placeholder="Section Title" value={servicesBrandsTitleForm} onChange={e => setServicesBrandsTitleForm(e.target.value)} className={inputStyle} required/>
              <button type="submit" className={`${buttonStyle} w-full`}>Save Title</button>
            </form>
          </Modal>
        )}

        {/* Supported Brands Items (Logos) */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Supported Brand Logos</h3>
              <p className="mt-1 text-xs text-gray-500">Upload a clear logo image. Max 3MB. Transparent PNG/WebP recommended.</p>
            </div>
            <button onClick={() => openBrandItemModal()} className={buttonStyle}>Add Brand</button>
          </div>
          {getSupportedBrands(editableServicesContent).length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-500">
              No supported brands added yet.
            </div>
          ) : (
            <div className="mt-4 grid max-h-[28rem] gap-4 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
              {[...getSupportedBrands(editableServicesContent)].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)).map((item: BrandItem) => (
                <article key={item.id} className="rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white p-2">
                      <img src={item.logoUrl} alt={`${item.name} logo`} className="max-h-12 max-w-12 object-contain"/>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-semibold text-gray-900">{item.name}</h4>
                      <p className="mt-1 text-xs text-gray-500">Order: {item.order}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button onClick={() => openBrandItemModal(item)} className={editButtonStyle}>Edit</button>
                    <button onClick={() => deleteBrandItem(item.id)} className={deleteButtonStyle}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {isBrandItemModalOpen && (
          <Modal isOpen={isBrandItemModalOpen} onClose={() => setIsBrandItemModalOpen(false)} title={editingBrandItemId ? "Edit Brand" : "Add Brand"} maxWidthClass="max-w-lg">
            <form onSubmit={handleBrandItemSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
              <input type="text" placeholder="Brand Name" value={brandItemForm.name} onChange={e => genericFormChange(setBrandItemForm, "name", e.target.value)} className={inputStyle} required/>
              <div>
                <label className={labelStyle}>Logo (Max {MAX_LOGO_SIZE_MB}MB)</label>
                <p className="mt-1 text-xs text-gray-500">Upload a clear logo image. Max 3MB. Transparent PNG/WebP recommended.</p>
                <input type="file" id="brandItemLogoFile" accept={LOGO_FILE_ACCEPT} onChange={handleBrandLogoFileChange} className={fileInputStyle} disabled={isUploadingBrandLogo}/>
                <input type="url" placeholder="Or Logo URL" value={brandItemForm.logoUrl} onChange={e => {genericFormChange(setBrandItemForm, "logoUrl", e.target.value); if(e.target.value) {setBrandLogoFile(null); setBrandLogoPreview(e.target.value);}}} className={`${inputStyle} text-xs mt-1`} disabled={!!brandLogoFile}/>
                {brandLogoPreview && (
                  <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="mb-2 text-xs font-medium text-gray-600">Logo preview</p>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-gray-200 bg-white p-3 shadow-inner">
                        <img src={brandLogoPreview} alt="Brand logo preview" className="max-h-16 max-w-16 object-contain"/>
                      </div>
                      <button type="button" onClick={clearBrandLogoFile} className="text-xs font-semibold text-red-500 hover:text-red-700" disabled={isUploadingBrandLogo}>Clear/Revert</button>
                    </div>
                  </div>
                )}
                {isUploadingBrandLogo && <p className="text-xs text-blue-500">Uploading...</p>}
              </div>
              <input type="number" placeholder="Order" value={brandItemForm.order} onChange={e => genericFormChange(setBrandItemForm, "order", e.target.value, true)} className={inputStyle} required/>
              <button type="submit" className={`${buttonStyle} w-full`} disabled={isUploadingBrandLogo}>{isUploadingBrandLogo ? "Uploading..." : "Save Brand"}</button>
            </form>
          </Modal>
        )}

        {/* Closing CTA */}
        <div className="p-3 border rounded">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">Closing CTA</h3>
            <button onClick={handleServicesCtaEdit} className={editButtonStyle}>Edit</button>
          </div>
          <p className="text-xs">Title: {editableServicesContent?.closingCta?.title || "Loading..."}</p> {/* 🔥 Added optional chaining */}
        </div>
        {isServicesCtaModalOpen && (
          <Modal isOpen={isServicesCtaModalOpen} onClose={() => setIsServicesCtaModalOpen(false)} title="Edit Services Closing CTA">
            <form onSubmit={handleServicesCtaSubmit} className={`${scrollableFormContainerStyle} space-y-2`}>
              <input type="text" placeholder="Title" value={servicesCtaForm.title} onChange={e => genericFormChange(setServicesCtaForm, "title", e.target.value)} className={inputStyle}/>
              <textarea placeholder="Description" value={servicesCtaForm.description} onChange={e => genericFormChange(setServicesCtaForm, "description", e.target.value)} rows={2} className={inputStyle}/>
              <input type="text" placeholder="CTA Text" value={servicesCtaForm.ctaText} onChange={e => genericFormChange(setServicesCtaForm, "ctaText", e.target.value)} className={inputStyle}/>
              <input type="text" placeholder="CTA Link" value={servicesCtaForm.ctaLink} onChange={e => genericFormChange(setServicesCtaForm, "ctaLink", e.target.value)} className={inputStyle}/>
              <button type="submit" className={`${buttonStyle} w-full`}>Save CTA</button>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default AdminPageContentServices;
