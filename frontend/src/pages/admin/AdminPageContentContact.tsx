import React, { useEffect, useState, useCallback, useContext, createContext } from "react";




import { useAdmin } from '../../contexts/AdminContext';
import { ContactPageContent, PageHeader, ContactInfo, ContactLocationInfo } from '../../types';
import Modal from '../../components/Modal';
import { uploadToCloudinary } from '../../utils/cloudinaryUploader';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const MAX_IMAGE_SIZE_MB = 5;
const MAX_VIDEO_SIZE_MB = 15; 
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

type PageBackgroundType = 'image' | 'video' | 'none';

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

const initialPageHeaderForm: PageHeader = { title: '', subtitle: '' };
const initialPageContentFileStates: PageContentFileStates = {
  bgType: 'none',
  bgImageFile: null, bgImageUrlToStore: '', bgImagePreview: null,
  bgVideoFile: null, bgVideoUrlToStore: '', bgVideoPreview: null,
  isUploading: false,
};
const initialContactInfoForm: ContactInfo = {address: '', phones: [], email: '', hours: ''};
const initialContactLocationForm: ContactLocationInfo = {mapPlaceholderText: '', accessibilityInfo: '', mapEmbedUrl: ''};


// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const AdminPageContentContact: React.FC = () => {
  const { contactContent, updateContactContentAsAdmin, isLoading: isAppContextLoading } = useAdmin();
  const { addToast } = useToast();

  const [editableContactContent, setEditableContactContent] = useState<ContactPageContent | null>(null);
  const [isContactHeaderModalOpen, setIsContactHeaderModalOpen] = useState(false);
  const [contactHeaderForm, setContactHeaderForm] = useState<PageHeader>(initialPageHeaderForm);
  const [contactFiles, setContactFiles] = useState<PageContentFileStates>(initialPageContentFileStates);
  const [contactInfoForm, setContactInfoForm] = useState<ContactInfo>(initialContactInfoForm);
  const [contactLocationForm, setContactLocationForm] = useState<ContactLocationInfo>(initialContactLocationForm);
  const [isContactInfoModalOpen, setIsContactInfoModalOpen] = useState(false);
  const [isContactLocationModalOpen, setIsContactLocationModalOpen] = useState(false);

  useEffect(() => {
    if (contactContent) {
      const contentCopy = JSON.parse(JSON.stringify(contactContent));
      setEditableContactContent(contentCopy);
    }
  }, [contactContent]);

  const genericFormChange = (setter: Function, field: string, value: any) => { setter((prev: any) => ({ ...prev, [field]: value })); };
  const handleStringListChange = (setter: Function, formStateKey: keyof ContactInfo, value: string) => { setter((prev: any) => ({ ...prev, [formStateKey]: value.split(',').map(s => s.trim()).filter(s => s) })); };
  const handlePageContentFileChange = (e: ChangeEvent<HTMLInputElement>, fileType: 'image' | 'video', setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>> ) => { const file = e.target.files?.[0]; if (!file) { setFileStates(prev => ({ ...prev, ...(fileType === 'image' ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) })); e.target.value = ''; return; } const MAX_SIZE = fileType === 'image' ? MAX_IMAGE_SIZE_BYTES : MAX_VIDEO_SIZE_BYTES; if (file.size > MAX_SIZE) { addToast(`File too large (max ${fileType === 'image' ? MAX_IMAGE_SIZE_MB : MAX_VIDEO_SIZE_MB}MB).`, 'error'); e.target.value = ''; return; } if (fileType === 'image' && !file.type.startsWith('image/')) { addToast('Invalid image file.', 'error'); e.target.value = ''; return; } if (fileType === 'video' && !file.type.startsWith('video/')) { addToast('Invalid video file.', 'error'); e.target.value = ''; return; } const reader = new FileReader(); reader.onloadend = () => { if (fileType === 'image') setFileStates(prev => ({ ...prev, bgImageFile: file, bgImagePreview: reader.result as string })); else setFileStates(prev => ({ ...prev, bgVideoFile: file, bgVideoPreview: reader.result as string })); }; reader.readAsDataURL(file); };
  const clearPageContentFile = (fileType: 'image' | 'video', setFileStates: React.Dispatch<React.SetStateAction<PageContentFileStates>>, inputId: string) => { setFileStates(prev => ({ ...prev, ...(fileType === 'image' ? {bgImageFile: null, bgImagePreview: prev.bgImageUrlToStore} : {bgVideoFile: null, bgVideoPreview: prev.bgVideoUrlToStore}) })); const input = document.getElementById(inputId) as HTMLInputElement; if(input) input.value = ''; };

  const handleContactPageHeaderEdit = () => { if (editableContactContent) { setContactHeaderForm(editableContactContent.header); setContactFiles({ ...initialPageContentFileStates, bgImageUrlToStore: editableContactContent.headerBackgroundImageUrl || '', bgVideoUrlToStore: editableContactContent.headerBackgroundVideoUrl || '', bgImagePreview: editableContactContent.headerBackgroundImageUrl || null, bgVideoPreview: editableContactContent.headerBackgroundVideoUrl || null, bgType: editableContactContent.headerBackgroundVideoUrl ? 'video' : (editableContactContent.headerBackgroundImageUrl ? 'image' : 'none')}); setIsContactHeaderModalOpen(true); }};
  const handleContactPageHeaderSubmit = async () => { if (!editableContactContent) return; setContactFiles(prev => ({ ...prev, isUploading: true })); let finalImageUrl = contactFiles.bgImageUrlToStore; let finalVideoUrl = contactFiles.bgVideoUrlToStore; try { if (contactFiles.bgType === 'image' && contactFiles.bgImageFile) { finalImageUrl = await uploadToCloudinary(contactFiles.bgImageFile, 'image'); finalVideoUrl = ''; } else if (contactFiles.bgType === 'video' && contactFiles.bgVideoFile) { finalVideoUrl = await uploadToCloudinary(contactFiles.bgVideoFile, 'video'); finalImageUrl = ''; } else if (contactFiles.bgType === 'none') { finalImageUrl = ''; finalVideoUrl = ''; } const updatedContent = { ...editableContactContent, header: contactHeaderForm, headerBackgroundImageUrl: finalImageUrl || undefined, headerBackgroundVideoUrl: finalVideoUrl || undefined }; setEditableContactContent(updatedContent); setIsContactHeaderModalOpen(false); addToast("Contact Header updated locally. Save page to persist.", "info"); } catch (error: any) { addToast(`Background upload failed: ${error.message}`, 'error'); } finally { setContactFiles(prev => ({ ...prev, isUploading: false, bgImageFile: null, bgVideoFile: null })); }};
  const handleContactInfoEdit = () => { if(editableContactContent) { setContactInfoForm(editableContactContent.contactInfo); setIsContactInfoModalOpen(true); }};
  const handleContactInfoSubmit = (e: FormEvent) => { e.preventDefault(); if (!editableContactContent) return; setEditableContactContent(prev => prev ? { ...prev, contactInfo: contactInfoForm } : null); addToast("Contact info updated locally.", "info"); setIsContactInfoModalOpen(false); };
  const handleContactLocationEdit = () => { if(editableContactContent) { setContactLocationForm(editableContactContent.locationInfo); setIsContactLocationModalOpen(true); }};
  const handleContactLocationSubmit = (e: FormEvent) => { e.preventDefault(); if (!editableContactContent) return; setEditableContactContent(prev => prev ? { ...prev, locationInfo: contactLocationForm } : null); addToast("Location info updated locally.", "info"); setIsContactLocationModalOpen(false); };

  const saveContactPage = async () => { if (editableContactContent) await updateContactContentAsAdmin(editableContactContent); };

  if (isAppContextLoading && !editableContactContent) {
    return <LoadingSpinner />;
  }
  if (!editableContactContent) {
    return <p>Contact Page content not available or failed to load.</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Contact Page Content</h2>
        <button onClick={saveContactPage} className={smallSaveButton}>Save Contact Page</button>
      </div>
      <div className="space-y-4">
        {/* Header Management */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Page Header</h3><button onClick={handleContactPageHeaderEdit} className={editButtonStyle}>Edit Header</button></div> <p className="text-xs">Title: {editableContactContent.header.title}</p> {editableContactContent.headerBackgroundImageUrl && <img src={editableContactContent.headerBackgroundImageUrl} alt="Header BG" className="h-12 w-auto my-1"/>} {editableContactContent.headerBackgroundVideoUrl && <p className="text-xs">Video BG: {editableContactContent.headerBackgroundVideoUrl.slice(-30)}</p>} </div>
        {isContactHeaderModalOpen && (<Modal isOpen={isContactHeaderModalOpen} onClose={()=>setIsContactHeaderModalOpen(false)} title="Edit Contact Page Header" maxWidthClass="max-w-lg">
            <form onSubmit={(e) => { e.preventDefault(); handleContactPageHeaderSubmit(); }} className={`${scrollableFormContainerStyle} space-y-3`}>
                <input type="text" placeholder="Title" value={contactHeaderForm.title} onChange={e => genericFormChange(setContactHeaderForm, 'title', e.target.value)} className={inputStyle}/>
                <textarea placeholder="Subtitle" value={contactHeaderForm.subtitle} onChange={e => genericFormChange(setContactHeaderForm, 'subtitle', e.target.value)} rows={2} className={inputStyle}/>
                <div className="text-sm font-medium text-gray-700">Background Type: <label className="ml-2"><input type="radio" name="contact-bgType" value="none" checked={contactFiles.bgType === 'none'} onChange={() => setContactFiles(s=>({...s, bgType: 'none'}))} /> None</label> <label className="ml-2"><input type="radio" name="contact-bgType" value="image" checked={contactFiles.bgType === 'image'} onChange={() => setContactFiles(s=>({...s, bgType: 'image'}))} /> Image</label> <label className="ml-2"><input type="radio" name="contact-bgType" value="video" checked={contactFiles.bgType === 'video'} onChange={() => setContactFiles(s=>({...s, bgType: 'video'}))} /> Video</label> </div>
                {contactFiles.bgType === 'image' && (<div><label className={labelStyle}>Header Background Image (Max {MAX_IMAGE_SIZE_MB}MB)</label><input type="file" id="contact-bgImageFile" accept="image/*" onChange={(e)=>handlePageContentFileChange(e,'image',setContactFiles)} className={fileInputStyle}/><input type="url" placeholder="Or Image URL" value={contactFiles.bgImageUrlToStore} onChange={e => {setContactFiles(s=>({...s, bgImageUrlToStore: e.target.value, bgImageFile: null, bgImagePreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!contactFiles.bgImageFile}/> {contactFiles.bgImagePreview && <div className="flex items-center"><img src={contactFiles.bgImagePreview} alt="preview" className="h-16 w-auto my-1"/><button type="button" onClick={()=>clearPageContentFile('image', setContactFiles, `contact-bgImageFile`)} className="text-xs text-red-500 ml-1">Clear</button></div>} </div>)}
                {contactFiles.bgType === 'video' && (<div><label className={labelStyle}>Header Background Video (Max {MAX_VIDEO_SIZE_MB}MB)</label><input type="file" id="contact-bgVideoFile" accept="video/*" onChange={(e)=>handlePageContentFileChange(e,'video',setContactFiles)} className={fileInputStyle}/><input type="url" placeholder="Or Video URL (e.g. YouTube embed)" value={contactFiles.bgVideoUrlToStore} onChange={e => {setContactFiles(s=>({...s, bgVideoUrlToStore: e.target.value, bgVideoFile: null, bgVideoPreview: e.target.value}));}} className={`${inputStyle} text-xs mt-1`} disabled={!!contactFiles.bgVideoFile}/> {contactFiles.bgVideoPreview && contactFiles.bgVideoFile && <video src={contactFiles.bgVideoPreview} controls className="h-20 w-auto my-1" />} {contactFiles.bgVideoPreview && !contactFiles.bgVideoFile && <p className="text-xs">URL: {contactFiles.bgVideoPreview.slice(0,50)}...</p>} {contactFiles.bgVideoFile && <button type="button" onClick={()=>clearPageContentFile('video', setContactFiles, `contact-bgVideoFile`)} className="text-xs text-red-500">Clear File</button>} </div>)}
                <button type="submit" className={`${buttonStyle} w-full`} disabled={contactFiles.isUploading}>{contactFiles.isUploading ? 'Uploading...' : 'Save Header'}</button>
            </form>
        </Modal>)}
        
        {/* Contact Info */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Contact Information</h3><button onClick={handleContactInfoEdit} className={editButtonStyle}>Edit</button></div> <p className="text-xs">Address: {editableContactContent.contactInfo.address}</p> </div>
        {isContactInfoModalOpen && (<Modal isOpen={isContactInfoModalOpen} onClose={()=>setIsContactInfoModalOpen(false)} title="Edit Contact Info" maxWidthClass="max-w-lg">
            <form onSubmit={handleContactInfoSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
                <div><label className={labelStyle}>Address</label><input type="text" value={contactInfoForm.address} onChange={e=>genericFormChange(setContactInfoForm,'address',e.target.value)} className={inputStyle}/></div>
                <div><label className={labelStyle}>Phones (comma-separated)</label><input type="text" value={contactInfoForm.phones.join(', ')} onChange={e=>handleStringListChange(setContactInfoForm,'phones' as any, e.target.value)} className={inputStyle}/></div>
                <div><label className={labelStyle}>Email</label><input type="email" value={contactInfoForm.email} onChange={e=>genericFormChange(setContactInfoForm,'email',e.target.value)} className={inputStyle}/></div>
                <div><label className={labelStyle}>Hours</label><input type="text" value={contactInfoForm.hours} onChange={e=>genericFormChange(setContactInfoForm,'hours',e.target.value)} className={inputStyle}/></div>
                <button type="submit" className={`${buttonStyle} w-full`}>Save Contact Info</button>
            </form>
        </Modal>)}

        {/* Location Info */}
        <div className="p-3 border rounded"> <div className="flex justify-between items-center"><h3 className="font-medium">Location Information</h3><button onClick={handleContactLocationEdit} className={editButtonStyle}>Edit</button></div> <p className="text-xs">Map Placeholder: {editableContactContent.locationInfo.mapPlaceholderText}</p> </div>
        {isContactLocationModalOpen && (<Modal isOpen={isContactLocationModalOpen} onClose={()=>setIsContactLocationModalOpen(false)} title="Edit Location Info"><form onSubmit={handleContactLocationSubmit} className={`${scrollableFormContainerStyle} space-y-2`}>
                <input type="url" placeholder="Map Embed URL (optional)" value={contactLocationForm.mapEmbedUrl || ''} onChange={e=>genericFormChange(setContactLocationForm,'mapEmbedUrl',e.target.value)} className={inputStyle}/>
                <input type="text" placeholder="Map Placeholder Text" value={contactLocationForm.mapPlaceholderText} onChange={e=>genericFormChange(setContactLocationForm,'mapPlaceholderText',e.target.value)} className={inputStyle}/>
                <textarea placeholder="Accessibility Info" value={contactLocationForm.accessibilityInfo} onChange={e=>genericFormChange(setContactLocationForm,'accessibilityInfo',e.target.value)} rows={2} className={inputStyle}/>
                <button type="submit" className={`${buttonStyle} w-full`}>Save Location Info</button>
            </form>
        </Modal>)}
      </div>
    </div>
  );
};

export default AdminPageContentContact;
