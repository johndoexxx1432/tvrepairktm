import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { HeroSlide } from '../../../types';
import Modal from '../../../components/Modal';
import { uploadToCloudinary } from '../../../utils/cloudinaryUploader'; 
import { useToast } from '../../../contexts/ToastContext';
import { useAdmin } from '../../../contexts/AdminContext';
import ImageHistoryButton from '../../../components/ImageHistoryButton';

interface AdminHeroSlideFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingSlide: HeroSlide | null;
    onSubmitSuccess: () => void;
}

const initialHeroSlideFormData: Omit<HeroSlide, 'id'> = {
  title: '',
  subtitle: '',
  imageUrl: '',
  videoUrl: '',
  ctaText: '',
  ctaLink: '',
  order: 0,
  isActive: true,
  backgroundColor: '#333333',
  textColor: '#FFFFFF',
};

// Common Styles
const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const AdminHeroSlideFormModal: React.FC<AdminHeroSlideFormModalProps> = ({ isOpen, onClose, editingSlide, onSubmitSuccess }) => {
    const { addHeroSlideAsAdmin, updateHeroSlideAsAdmin } = useAdmin();
    const { addToast } = useToast();

    const [formData, setFormData] = useState<Omit<HeroSlide, 'id'>>(initialHeroSlideFormData);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [selectedVideoFileName, setSelectedVideoFileName] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (editingSlide) {
            setFormData({
                title: editingSlide.title,
                subtitle: editingSlide.subtitle,
                imageUrl: editingSlide.imageUrl,
                videoUrl: editingSlide.videoUrl || '',
                ctaText: editingSlide.ctaText,
                ctaLink: editingSlide.ctaLink,
                order: editingSlide.order,
                isActive: editingSlide.isActive,
                backgroundColor: editingSlide.backgroundColor || '#333333',
                textColor: editingSlide.textColor || '#FFFFFF',
            });
            setImagePreview(editingSlide.imageUrl);
            setSelectedVideoFileName(editingSlide.videoUrl || null);
        } else {
            setFormData(initialHeroSlideFormData);
            setImagePreview(null);
            setSelectedVideoFileName(null);
        }
        setImageFile(null);
        setVideoFile(null);
    }, [editingSlide, isOpen]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value,
        }));
        if (name === 'imageUrl' && !value.startsWith('blob:')) {
            setImageFile(null);
            setImagePreview(value);
        }
        if (name === 'videoUrl' && !value.startsWith('blob:')) {
            setVideoFile(null);
            setSelectedVideoFileName(value || null);
        }
    };

    const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                setFormData(p => ({ ...p, imageUrl: '' }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const clearImageFile = () => {
        setImageFile(null);
        setImagePreview(editingSlide?.imageUrl || '');
        setFormData(p => ({...p, imageUrl: editingSlide?.imageUrl || ''}));
        const input = document.getElementById('heroImageUrlFile') as HTMLInputElement;
        if(input) input.value = '';
    };
    
    const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('video/')) {
                addToast('Please select a valid video file.', 'error');
                e.target.value = '';
                return;
            }
            setVideoFile(file);
            setSelectedVideoFileName(file.name);
            setFormData(p => ({ ...p, videoUrl: '' }));
        }
    };
    
    const clearVideoFile = () => {
        setVideoFile(null);
        setSelectedVideoFileName(editingSlide?.videoUrl || '');
        setFormData(p => ({...p, videoUrl: editingSlide?.videoUrl || ''}));
        const input = document.getElementById('heroVideoUrlFile') as HTMLInputElement;
        if(input) input.value = '';
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsUploading(true);
        
        let finalImageUrl = formData.imageUrl;
        let finalVideoUrl = formData.videoUrl;
    
        try {
            if (imageFile) {
              finalImageUrl = await uploadToCloudinary(imageFile, 'image');
            }
            if (videoFile) {
              finalVideoUrl = await uploadToCloudinary(videoFile, 'video');
            }
        } catch (err: any) {
            addToast(`Media upload failed: ${err.message}.`, 'error');
            setIsUploading(false);
            return;
        }
    
        if (!finalImageUrl) {
            addToast('An image is required.', 'warning');
            setIsUploading(false);
            return;
        }
    
        const finalData = { ...formData, imageUrl: finalImageUrl, videoUrl: finalVideoUrl };
        let success = false;

        if (editingSlide) {
            success = await updateHeroSlideAsAdmin(editingSlide.id, finalData);
        } else {
            success = await addHeroSlideAsAdmin(finalData);
        }
        
        setIsUploading(false);
        if (success) {
            onSubmitSuccess();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={editingSlide ? "Edit Hero Slide" : "Add New Hero Slide"} maxWidthClass="max-w-lg">
            <form onSubmit={handleSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
                <div>
                    <label htmlFor="hs-title" className={labelStyle}>Title</label>
                    <input type="text" id="hs-title" name="title" value={formData.title} onChange={handleChange} required className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="hs-subtitle" className={labelStyle}>Subtitle</label>
                    <textarea id="hs-subtitle" name="subtitle" value={formData.subtitle} onChange={handleChange} required rows={2} className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="heroImageUrlFile" className={labelStyle}>Image (Required, Poster for Video)</label>
                    <div className="flex items-center gap-2">
                        <input type="file" id="heroImageUrlFile" accept="image/*" onChange={handleImageFileChange} className={`${fileInputStyle} mb-1 flex-grow`} disabled={isUploading}/>
                        <ImageHistoryButton onSelect={(url) => { setFormData(p => ({...p, imageUrl: url})); setImagePreview(url); setImageFile(null); const input = document.getElementById('heroImageUrlFile') as HTMLInputElement; if(input) input.value = ''; }} />
                    </div>
                    {imagePreview && <div className="my-1 flex items-center space-x-2"><img src={imagePreview} alt="Preview" className="h-16 w-auto rounded"/><button type="button" onClick={clearImageFile} className="text-xs text-red-500 hover:text-red-700" disabled={isUploading}>Clear/Revert</button></div>}
                    <label htmlFor="hs-imageUrl" className={`${labelStyle} text-xs`}>Or Image URL:</label>
                    <input type="url" id="hs-imageUrl" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://example.com/image.jpg" className={`${inputStyle} text-xs`} disabled={!!imageFile}/>
                </div>
                <div>
                    <label htmlFor="heroVideoUrlFile" className={labelStyle}>Video (Optional)</label>
                    <input type="file" id="heroVideoUrlFile" accept="video/*" onChange={handleVideoFileChange} className={`${fileInputStyle} mb-1`} disabled={isUploading}/>
                    {selectedVideoFileName && <div className="my-1 flex items-center space-x-2"><p className="text-xs text-gray-500 truncate">File: {selectedVideoFileName}</p><button type="button" onClick={clearVideoFile} className="text-xs text-red-500 hover:text-red-700" disabled={isUploading}>Clear</button></div>}
                    <label htmlFor="hs-videoUrl" className={`${labelStyle} text-xs`}>Or Video URL:</label>
                    <input type="url" id="hs-videoUrl" name="videoUrl" value={formData.videoUrl || ''} onChange={handleChange} placeholder="https://example.com/video.mp4" className={`${inputStyle} text-xs`} disabled={!!videoFile}/>
                </div>
                <div>
                    <label htmlFor="hs-ctaText" className={labelStyle}>CTA Text</label>
                    <input type="text" id="hs-ctaText" name="ctaText" value={formData.ctaText} onChange={handleChange} required className={inputStyle}/>
                </div>
                <div>
                    <label htmlFor="hs-ctaLink" className={labelStyle}>CTA Link</label>
                    <input type="text" id="hs-ctaLink" name="ctaLink" value={formData.ctaLink} onChange={handleChange} required className={inputStyle} placeholder="/example-page"/>
                </div>
                <div>
                    <label htmlFor="hs-order" className={labelStyle}>Order</label>
                    <input type="number" id="hs-order" name="order" value={formData.order} onChange={handleChange} required className={inputStyle}/>
                </div>
                <div className="flex items-center">
                    <input type="checkbox" id="hs-isActive" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"/>
                    <label htmlFor="hs-isActive" className="ml-2 text-sm text-gray-700">Is Active?</label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div><label htmlFor="hs-bgColor" className={labelStyle}>Background Color</label><input type="color" id="hs-bgColor" name="backgroundColor" value={formData.backgroundColor} onChange={handleChange} className="w-full h-10 p-0 border-gray-300 rounded"/></div>
                    <div><label htmlFor="hs-textColor" className={labelStyle}>Text Color</label><input type="color" id="hs-textColor" name="textColor" value={formData.textColor} onChange={handleChange} className="w-full h-10 p-0 border-gray-300 rounded"/></div>
                </div>
                <button type="submit" className={`${buttonStyle} w-full mt-2`} disabled={isUploading}>
                    {isUploading? 'Uploading...' : (editingSlide ? 'Save Changes' : 'Add Slide')}
                </button>
            </form>
        </Modal>
    );
};

export default AdminHeroSlideFormModal;
