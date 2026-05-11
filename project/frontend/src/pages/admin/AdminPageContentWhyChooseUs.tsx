import React, { type ChangeEvent, type FormEvent, useEffect, useState } from "react";




import { useAdmin } from "@/contexts/AdminContext";
import { WhyChooseUsPageContent, PageHeader, BenefitItemDetail, WhyChooseUsPageClosingCta } from "../../types";
import Modal from "../../components/Modal";
import { uploadToCloudinary } from "../../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import LoadingSpinner from "../../components/LoadingSpinner";

const MAX_IMAGE_SIZE_MB = 5;
const MAX_VIDEO_SIZE_MB = 15;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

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
const initialBenefitItemForm: Omit<BenefitItemDetail, "id"> = { iconIdentifier: "", title: "", description: "", order: 0 };
const initialWhyChooseUsCtaForm: WhyChooseUsPageClosingCta = { title: "", description: "", cta1Text: "", cta1Link: "" };

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const normalizeWhyChooseUsContent = (content: any): WhyChooseUsPageContent => ({
  id: content?.id || "why-choose-us",
  ...content,
  header: {
    title: content?.header?.title || content?.title || "Why Choose Us",
    subtitle: content?.header?.subtitle || content?.body || "Reasons customers trust our TV repair team.",
  },
  benefitItems: Array.isArray(content?.benefitItems) ? content.benefitItems : [],
  benefitItemsSection: {
    title: content?.benefitItemsSection?.title || "Our Core Benefits",
    backgroundImageUrl: content?.benefitItemsSection?.backgroundImageUrl || "",
  },
  closingCta: {
    title: content?.closingCta?.title || "Ready to repair your TV?",
    description: content?.closingCta?.description || "Contact us today for dependable service.",
    cta1Text: content?.closingCta?.cta1Text || "Contact Us",
    cta1Link: content?.closingCta?.cta1Link || "/contact",
    cta2Text: content?.closingCta?.cta2Text || "",
    cta2Link: content?.closingCta?.cta2Link || "",
    backgroundImageUrl: content?.closingCta?.backgroundImageUrl || "",
  },
  headerBackgroundImageUrl: content?.headerBackgroundImageUrl || "",
  headerBackgroundVideoUrl: content?.headerBackgroundVideoUrl || "",
});

const AdminPageContentWhyChooseUs: React.FC = () => {
  const { whyChooseUsContent, updateWhyChooseUsContentAsAdmin, isLoading: isAdminContextLoading } = useAdmin();
  const { addToast } = useToast();

  const [editableWhyChooseUsContent, setEditableWhyChooseUsContent] = useState<WhyChooseUsPageContent | null>(null);
  const [isWhyChooseUsHeaderModalOpen, setIsWhyChooseUsHeaderModalOpen] = useState(false);
  const [whyChooseUsHeaderForm, setWhyChooseUsHeaderForm] = useState<PageHeader>(initialPageHeaderForm);
  const [whyChooseUsFiles, setWhyChooseUsFiles] = useState<PageContentFileStates>(initialPageContentFileStates);
  const [isBenefitItemModalOpen, setIsBenefitItemModalOpen] = useState(false);
  const [benefitItemForm, setBenefitItemForm] = useState(initialBenefitItemForm);
  const [editingBenefitItemId, setEditingBenefitItemId] = useState<string | null>(null);
  const [isWhyChooseUsCtaModalOpen, setIsWhyChooseUsCtaModalOpen] = useState(false);
  const [whyChooseUsCtaForm, setWhyChooseUsCtaForm] = useState<WhyChooseUsPageClosingCta>(initialWhyChooseUsCtaForm);

  useEffect(() => {
    if (whyChooseUsContent) {
      const contentCopy = JSON.parse(JSON.stringify(normalizeWhyChooseUsContent(whyChooseUsContent)));
      setEditableWhyChooseUsContent(contentCopy);
      setWhyChooseUsHeaderForm(contentCopy.header || initialPageHeaderForm);
      setWhyChooseUsFiles({
        ...initialPageContentFileStates,
        bgImageUrlToStore: contentCopy.headerBackgroundImageUrl || "",
        bgVideoUrlToStore: contentCopy.headerBackgroundVideoUrl || "",
        bgImagePreview: contentCopy.headerBackgroundImageUrl || null,
        bgVideoPreview: contentCopy.headerBackgroundVideoUrl || null,
        bgType: contentCopy.headerBackgroundVideoUrl ? "video" : (contentCopy.headerBackgroundImageUrl ? "image" : "none"),
      });
    } else {
      setEditableWhyChooseUsContent(null);
    }
  }, [whyChooseUsContent]);

  const genericFormChange = (setter: Function, field: string, value: any, isNumber: boolean = false) => { setter((prev: any) => ({ ...prev, [field]: isNumber ? parseFloat(value) : value })); };
  const handlePageContentFileChange = (e: ChangeEvent<HTMLInputElement>, fileType: "image" | "video", setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>> ) => { const file = e.target.files?.[0]; if (!file) { setFileStates(prev => ({ ...prev, ...(fileType === "image" ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) })); e.target.value = ""; return; } const MAX_SIZE = fileType === "image" ? MAX_IMAGE_SIZE_BYTES : MAX_VIDEO_SIZE_BYTES; if (file.size > MAX_SIZE) { addToast(`File too large (max ${fileType === "image" ? MAX_IMAGE_SIZE_MB : MAX_VIDEO_SIZE_MB}MB).`, "error"); e.target.value = ""; return; } if (fileType === "image" && !file.type.startsWith("image/")) { addToast("Invalid image file.", "error"); e.target.value = ""; return; } if (fileType === "video" && !file.type.startsWith("video/")) { addToast("Invalid video file.", "error"); e.target.value = ""; return; } const reader = new FileReader(); reader.onloadend = () => { if (fileType === "image") setFileStates(prev => ({ ...prev, bgImageFile: file, bgImagePreview: reader.result as string })); else setFileStates(prev => ({ ...prev, bgVideoFile: file, bgVideoPreview: reader.result as string })); }; reader.readAsDataURL(file); };
  const clearPageContentFile = (fileType: "image" | "video", setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>>, inputId: string) => { setFileStates(prev => ({ ...prev, ...(fileType === "image" ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) })); const input = document.getElementById(inputId) as HTMLInputElement; if(input) input.value = ""; };


  const handleWhyChooseUsPageHeaderEdit = () => { if (editableWhyChooseUsContent) { setWhyChooseUsHeaderForm(editableWhyChooseUsContent.header); setIsWhyChooseUsHeaderModalOpen(true); }};
  const handleWhyChooseUsPageHeaderSubmit = async () => { if (!editableWhyChooseUsContent) return; setWhyChooseUsFiles(prev => ({ ...prev, isUploading: true })); let finalImageUrl = whyChooseUsFiles.bgImageUrlToStore; let finalVideoUrl = whyChooseUsFiles.bgVideoUrlToStore; try { if (whyChooseUsFiles.bgType === "image" && whyChooseUsFiles.bgImageFile) { finalImageUrl = await uploadToCloudinary(whyChooseUsFiles.bgImageFile, "image"); finalVideoUrl = ""; } else if (whyChooseUsFiles.bgType === "video" && whyChooseUsFiles.bgVideoFile) { finalVideoUrl = await uploadToCloudinary(whyChooseUsFiles.bgVideoFile, "video"); finalImageUrl = ""; } else if (whyChooseUsFiles.bgType === "none") { finalImageUrl = ""; finalVideoUrl = ""; } const updatedContent = { ...editableWhyChooseUsContent, header: whyChooseUsHeaderForm, headerBackgroundImageUrl: finalImageUrl || undefined, headerBackgroundVideoUrl: finalVideoUrl || undefined }; setEditableWhyChooseUsContent(updatedContent); setIsWhyChooseUsHeaderModalOpen(false); addToast("Why Choose Us Header updated locally. Save page to persist.", "info"); } catch (error: any) { addToast(`Background upload failed: ${error.message}`, "error"); } finally { setWhyChooseUsFiles(prev => ({ ...prev, isUploading: false, bgImageFile: null, bgVideoFile: null })); }};
  const handleBenefitItemSubmit = (e: FormEvent) => { e.preventDefault(); if (!editableWhyChooseUsContent) return; const item = { ...benefitItemForm, id: editingBenefitItemId || `benefit-${Date.now()}` }; const items = [...(Array.isArray(editableWhyChooseUsContent.benefitItems) ? editableWhyChooseUsContent.benefitItems : [])]; const existingIndex = items.findIndex(i => i.id === editingBenefitItemId); if (existingIndex > -1) items[existingIndex] = item; else items.push(item); setEditableWhyChooseUsContent(prev => prev ? { ...prev, benefitItems: items.sort((a,b)=>a.order-b.order) } : null); addToast("Benefit item updated locally.", "info"); setIsBenefitItemModalOpen(false); setEditingBenefitItemId(null); };
  const openBenefitItemModal = (item?: BenefitItemDetail) => { if (item) { setBenefitItemForm({ iconIdentifier: item.iconIdentifier, title: item.title, description: item.description, order: item.order }); setEditingBenefitItemId(item.id); } else { setBenefitItemForm(initialBenefitItemForm); setEditingBenefitItemId(null); } setIsBenefitItemModalOpen(true); };
  const deleteBenefitItem = (id: string) => { if (!editableWhyChooseUsContent) return; setEditableWhyChooseUsContent(prev => prev ? { ...prev, benefitItems: (Array.isArray(prev.benefitItems) ? prev.benefitItems : []).filter(i => i.id !== id) } : null); addToast("Benefit item removed locally.", "info"); };
  const handleWhyChooseUsCtaEdit = () => { if (editableWhyChooseUsContent) { setWhyChooseUsCtaForm({ ...initialWhyChooseUsCtaForm, ...editableWhyChooseUsContent.closingCta }); setIsWhyChooseUsCtaModalOpen(true); }};
  const handleWhyChooseUsCtaSubmit = (e: FormEvent) => { e.preventDefault(); if (!editableWhyChooseUsContent) return; setEditableWhyChooseUsContent(prev => prev ? { ...prev, closingCta: whyChooseUsCtaForm } : null); addToast("Why Choose Us CTA updated locally.", "info"); setIsWhyChooseUsCtaModalOpen(false); };

  const saveWhyChooseUsPage = async () => { if (editableWhyChooseUsContent) { await updateWhyChooseUsContentAsAdmin(normalizeWhyChooseUsContent(editableWhyChooseUsContent)); addToast("Why Choose Us page saved successfully", "success"); } };

  if (isAppContextLoading && !editableWhyChooseUsContent) {
    return <LoadingSpinner />;
  }
  if (!editableWhyChooseUsContent) {
    return <p>Why Choose Us Page content not available or failed to load.</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Why Choose Us Page Content</h2>
        <button onClick={saveWhyChooseUsPage} className={smallSaveButton}>Save Why Choose Us Page</button>
      </div>
      <div className="space-y-4">
        {/* Header Management */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Page Header</h3><button onClick={handleWhyChooseUsPageHeaderEdit} className={editButtonStyle}>Edit Header</button></div> <p className="text-xs">Title: {editableWhyChooseUsContent.header?.title || "Why Choose Us"}</p> {editableWhyChooseUsContent.headerBackgroundImageUrl && <img src={editableWhyChooseUsContent.headerBackgroundImageUrl} alt="Header BG" className="h-12 w-auto my-1"/>} {editableWhyChooseUsContent.headerBackgroundVideoUrl && <p className="text-xs">Video BG: {editableWhyChooseUsContent.headerBackgroundVideoUrl.slice(-30)}</p>} </div>
        {isWhyChooseUsHeaderModalOpen && (<Modal isOpen={isWhyChooseUsHeaderModalOpen} onClose={()=>setIsWhyChooseUsHeaderModalOpen(false)} title="Edit Why Choose Us Page Header" maxWidthClass="max-w-lg">
            <form onSubmit={(e) => { e.preventDefault(); handleWhyChooseUsPageHeaderSubmit(); }} className={`${scrollableFormContainerStyle} space-y-3`}>
                <input type="text" placeholder="Title" value={whyChooseUsHeaderForm.title} onChange={e => genericFormChange(setWhyChooseUsHeaderForm, "title", e.target.value)} className={inputStyle}/>
                <textarea placeholder="Subtitle" value={whyChooseUsHeaderForm.subtitle} onChange={e => genericFormChange(setWhyChooseUsHeaderForm, "subtitle", e.target.value)} rows={2} className={inputStyle}/>
                <div className="text-sm font-medium text-gray-700">Background Type: <label className="ml-2"><input type="radio" name="whyCU-bgType" value="none" checked={whyChooseUsFiles.bgType === "none"} onChange={() => setWhyChooseUsFiles(s=>({...s, bgType: "none"}))} /> None</label> <label className="ml-2"><input type="radio" name="whyCU-bgType" value="image" checked={whyChooseUsFiles.bgType === "image"} onChange={() => setWhyChooseUsFiles(s=>({...s, bgType: "image"}))} /> Image</label> <label className="ml-2"><input type="radio" name="whyCU-bgType" value="video" checked={whyChooseUsFiles.bgType === "video"} onChange={() => setWhyChooseUsFiles(s=>({...s, bgType: "video"}))} /> Video</label> </div>
                {whyChooseUsFiles.bgType === "image" && (<div><label className={labelStyle}>Header Background Image (Max {MAX_IMAGE_SIZE_MB}MB)</label><input type="file" id="whyCU-bgImageFile" accept="image/*" onChange={(e)=>handlePageContentFileChange(e,"image",setWhyChooseUsFiles)} className={fileInputStyle}/><input type="url" placeholder="Or Image URL" value={whyChooseUsFiles.bgImageUrlToStore} onChange={e => {setWhyChooseUsFiles(s=>({...s, bgImageUrlToStore: e.target.value, bgImageFile: null, bgImagePreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!whyChooseUsFiles.bgImageFile}/> {whyChooseUsFiles.bgImagePreview && <div className="flex items-center"><img src={whyChooseUsFiles.bgImagePreview} alt="preview" className="h-16 w-auto my-1"/><button type="button" onClick={()=>clearPageContentFile("image", setWhyChooseUsFiles, `whyCU-bgImageFile`)} className="text-xs text-red-500 ml-1">Clear</button></div>} </div>)}
                {whyChooseUsFiles.bgType === "video" && (<div><label className={labelStyle}>Header Background Video (Max {MAX_VIDEO_SIZE_MB}MB)</label><input type="file" id="whyCU-bgVideoFile" accept="video/*" onChange={(e)=>handlePageContentFileChange(e,"video",setWhyChooseUsFiles)} className={fileInputStyle}/><input type="url" placeholder="Or Video URL (e.g. YouTube embed)" value={whyChooseUsFiles.bgVideoUrlToStore} onChange={e => {setWhyChooseUsFiles(s=>({...s, bgVideoUrlToStore: e.target.value, bgVideoFile: null, bgVideoPreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!whyChooseUsFiles.bgVideoFile}/> {whyChooseUsFiles.bgVideoPreview && whyChooseUsFiles.bgVideoFile && <video src={whyChooseUsFiles.bgVideoPreview} controls className="h-20 w-auto my-1" />} {whyChooseUsFiles.bgVideoPreview && !whyChooseUsFiles.bgVideoFile && <p className="text-xs">URL: {whyChooseUsFiles.bgVideoPreview.slice(0,50)}...</p>} {whyChooseUsFiles.bgVideoFile && <button type="button" onClick={()=>clearPageContentFile("video", setWhyChooseUsFiles, `whyCU-bgVideoFile`)} className="text-xs text-red-500">Clear File</button>} </div>)}
                <button type="submit" className={`${buttonStyle} w-full`} disabled={whyChooseUsFiles.isUploading}>{whyChooseUsFiles.isUploading ? "Uploading..." : "Save Header"}</button>
            </form>
        </Modal>)}

        {/* Benefit Items */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Benefit Items</h3><button onClick={() => openBenefitItemModal()} className={editButtonStyle}>Add Item</button></div> <div className="space-y-1 mt-1 max-h-40 overflow-y-auto">{(Array.isArray(editableWhyChooseUsContent.benefitItems) ? editableWhyChooseUsContent.benefitItems : []).map((item:any) => (<div key={item.id} className="text-xs p-1 border-t flex justify-between items-center"><span>{item.title} (Ord: {item.order})</span><div><button onClick={()=>openBenefitItemModal(item)} className={`${editButtonStyle} mr-1`}>Edit</button><button onClick={()=>deleteBenefitItem(item.id)} className={deleteButtonStyle}>Del</button></div></div>))}</div> </div>
        {isBenefitItemModalOpen && (<Modal isOpen={isBenefitItemModalOpen} onClose={()=>setIsBenefitItemModalOpen(false)} title={editingBenefitItemId ? "Edit Benefit Item" : "Add Benefit Item"}><form onSubmit={handleBenefitItemSubmit} className={`${scrollableFormContainerStyle} space-y-2`}><input type="text" placeholder="Icon ID" value={benefitItemForm.iconIdentifier} onChange={e=>genericFormChange(setBenefitItemForm, "iconIdentifier", e.target.value)} className={inputStyle}/><input type="text" placeholder="Title" value={benefitItemForm.title} onChange={e=>genericFormChange(setBenefitItemForm, "title", e.target.value)} className={inputStyle}/><textarea placeholder="Description" value={benefitItemForm.description} onChange={e=>genericFormChange(setBenefitItemForm, "description", e.target.value)} rows={2} className={inputStyle}/><input type="number" placeholder="Order" value={benefitItemForm.order} onChange={e=>genericFormChange(setBenefitItemForm, "order", e.target.value, true)} className={inputStyle}/><button type="submit" className={`${buttonStyle} w-full`}>Save Item</button></form></Modal>)}

        {/* Closing CTA */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Closing CTA</h3><button onClick={handleWhyChooseUsCtaEdit} className={editButtonStyle}>Edit</button></div> <p className="text-xs">Title: {editableWhyChooseUsContent.closingCta?.title || ""}</p> </div>
        {isWhyChooseUsCtaModalOpen && (<Modal isOpen={isWhyChooseUsCtaModalOpen} onClose={()=>setIsWhyChooseUsCtaModalOpen(false)} title="Edit Why Choose Us CTA"><form onSubmit={handleWhyChooseUsCtaSubmit} className={`${scrollableFormContainerStyle} space-y-2`}><input type="text" placeholder="Title" value={whyChooseUsCtaForm.title} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "title", e.target.value)} className={inputStyle}/><textarea placeholder="Description" value={whyChooseUsCtaForm.description} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "description", e.target.value)} rows={2} className={inputStyle}/><input type="text" placeholder="CTA 1 Text" value={whyChooseUsCtaForm.cta1Text} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "cta1Text", e.target.value)} className={inputStyle}/><input type="text" placeholder="CTA 1 Link" value={whyChooseUsCtaForm.cta1Link} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "cta1Link", e.target.value)} className={inputStyle}/><input type="text" placeholder="CTA 2 Text" value={whyChooseUsCtaForm.cta2Text || ""} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "cta2Text", e.target.value)} className={inputStyle}/><input type="text" placeholder="CTA 2 Link" value={whyChooseUsCtaForm.cta2Link || ""} onChange={e=>genericFormChange(setWhyChooseUsCtaForm, "cta2Link", e.target.value)} className={inputStyle}/><button type="submit" className={`${buttonStyle} w-full`}>Save CTA</button></form></Modal>)}
      </div>
    </div>
  );
};

export default AdminPageContentWhyChooseUs;
