import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { Product, ProductCategory } from "../../../types";
import Modal from "../../../components/Modal";
import { uploadToCloudinary } from "../../../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import { useAdmin } from "@/contexts/AdminContext";
import ImageHistoryButton from "../../../components/ImageHistoryButton";
import { DraftRestoredNotice, usePersistentDraft } from "../../../utils/usePersistentDraft";
import { PRODUCT_CONDITION_OPTIONS } from "../../../constants";

interface AdminProductFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingProduct: Product | null;
    onSubmitSuccess: () => void;
}

const initialFormData: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
  name: "",
  description: "",
  price: 0,
  category: ProductCategory.TV,
  condition: PRODUCT_CONDITION_OPTIONS[0].value as Product["condition"],
  imageUrls: [],
  isPublished: true,
};

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const AdminProductFormModal: React.FC<AdminProductFormModalProps> = ({ isOpen, onClose, editingProduct, onSubmitSuccess }) => {
    const { addProductAsAdmin, updateProductAsAdmin } = useAdmin();
    const { addToast } = useToast();
    
    const [formData, setFormData] = useState(initialFormData);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const productDraft = usePersistentDraft(
        `admin:product:${editingProduct?.id || "new"}`,
        formData,
        setFormData,
        { fileNotice: "Local image files are not saved; please reselect unsaved product images after refresh." },
    );

    useEffect(() => {
        if (productDraft.restored) return;
        if (editingProduct) {
            setFormData({
                name: editingProduct.name, description: editingProduct.description,
                price: editingProduct.price, category: editingProduct.category,
                condition: editingProduct.condition, imageUrls: editingProduct.imageUrls,
                isPublished: editingProduct.isPublished,
            });
            setImagePreviews(editingProduct.imageUrls);
        } else {
            setFormData(initialFormData);
            setImagePreviews([]);
        }
        setImageFiles([]);
    }, [editingProduct, isOpen, productDraft.restored]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setImageFiles(prev => [...prev, ...files]);
            files.forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => setImagePreviews(prev => [...prev, reader.result as string]);
                reader.readAsDataURL(file);
            });
        }
    };

    const handleRemoveImage = (index: number) => {
        const imageUrls = formData.imageUrls;
        if (index < imageUrls.length) {
            setFormData(prev => ({ ...prev, imageUrls: imageUrls.filter((_, i) => i !== index) }));
        } else {
            setImageFiles(prev => prev.filter((_, i) => i !== (index - imageUrls.length)));
        }
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };
    
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsUploading(true);
        let uploadedUrls = [...formData.imageUrls];
        try {
            for (const file of imageFiles) {
                uploadedUrls.push(await uploadToCloudinary(file, "image"));
            }
        } catch (error: any) {
            addToast(`Image upload failed: ${error.message}`, "error");
            setIsUploading(false);
            return;
        }
        
        const finalData = { ...formData, imageUrls: uploadedUrls };
        let success = false;
        if (editingProduct) {
            success = await updateProductAsAdmin(editingProduct.id, finalData);
        } else {
            success = await addProductAsAdmin(finalData);
        }
        setIsUploading(false);
        if (success) {
            productDraft.clearDraft();
            onSubmitSuccess();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={editingProduct ? "Edit Product" : "Add Product"} maxWidthClass="max-w-2xl">
            <DraftRestoredNotice restored={productDraft.restored} onClear={productDraft.clearDraft} fileNotice="Local image files are not saved; please reselect unsaved product images after refresh." />
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" required className={inputStyle} />
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" rows={3} required className={inputStyle} />
                <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder="Price" required className={inputStyle} />
                <select name="category" value={formData.category} onChange={handleChange} className={inputStyle}><option value="TV">TV</option><option value="Accessory">Accessory</option><option value="Part">Part</option><option value="Other">Other</option></select>
                <select name="condition" value={formData.condition} onChange={handleChange} className={inputStyle}>
                    {PRODUCT_CONDITION_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <div>
                    <label className={labelStyle}>Images</label>
                    <div className="flex items-center gap-2"><input type="file" multiple onChange={handleFileChange} className="text-sm flex-grow" /><ImageHistoryButton onSelect={(url) => { if ([...formData.imageUrls, ...imagePreviews].includes(url)) { addToast("Image already added.", "info"); return; } setFormData(prev => ({...prev, imageUrls: [...prev.imageUrls, url]})); setImagePreviews(prev => [...prev, url]); }} /></div>
                    <div className="mt-2 flex flex-wrap gap-2">{imagePreviews.map((preview, index) => (<div key={index} className="relative"><img src={preview} alt="preview" className="h-20 w-20 object-cover rounded"/><button type="button" onClick={() => handleRemoveImage(index)} className="absolute top-0 right-0 bg-red-500 text-white rounded-full h-4 w-4 text-xs flex items-center justify-center">&times;</button></div>))}</div>
                </div>
                <label className="flex items-center"><input type="checkbox" name="isPublished" checked={formData.isPublished} onChange={handleChange} className="h-4 w-4"/> <span className="ml-2 text-sm">Published</span></label>
                <button type="submit" disabled={isUploading} className={`${buttonStyle} w-full`}>{isUploading ? "Saving..." : "Save Product"}</button>
            </form>
        </Modal>
    );
};

export default AdminProductFormModal;
