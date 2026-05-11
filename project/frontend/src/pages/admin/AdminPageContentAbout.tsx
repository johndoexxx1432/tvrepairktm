import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



import { useAdmin } from "@/contexts/AdminContext";
import { 
    AboutUsPageContent, AboutUsSectionType, TextWithImageSection, 
    IconGridSection, TeamShowcaseSection, CallToActionSection, FullWidthTextSection, 
    LocationSection, TeamMember, IconGridItem 
} from "../../types";
import Modal from "../../components/Modal";
import { uploadToCloudinary } from "../../utils/cloudinaryUploader";
import { useToast } from "@/contexts/ToastContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import { DraftRestoredNotice, usePersistentDraft } from "../../utils/usePersistentDraft";

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800 disabled:bg-gray-100";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";
const editButtonStyle = "bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded";
const deleteButtonStyle = "bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded";
const smallSaveButton = "bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm";
const scrollableFormContainerStyle = "max-h-[70vh] md:max-h-[80vh] overflow-y-auto pr-3";
const fileInputStyle = "w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100";

const sectionTypes: { value: AboutUsSectionType["type"]; label: string }[] = [
    { value: "textWithImage", label: "Text with Image" },
    { value: "iconGrid", label: "Icon Grid" },
    { value: "teamShowcase", label: "Team Showcase" },
    { value: "callToAction", label: "Call to Action" },
    { value: "fullWidthText", label: "Full Width Text" },
    { value: "location", label: "Location" },
];

type Editable<T> = T & {
    _backgroundImageFile?: File;
    _backgroundImagePreview?: string;
    _imageFile?: File;
    _imagePreview?: string;
};
type EditableTeamMember = TeamMember & { _imageFile?: File; _imagePreview?: string; };
type EditableTeamShowcaseSection = Omit<TeamShowcaseSection, "members"> & { members: EditableTeamMember[] };
type EditableSection = Editable<Exclude<AboutUsSectionType, TeamShowcaseSection>> | Editable<EditableTeamShowcaseSection>;

const AdminPageContentAbout: React.FC = () => {
    const { aboutUsContent, updateAboutUsContentAsAdmin, isLoading: isAppContextLoading } = useAdmin();
    const { addToast } = useToast();
    
    // 🔥 ADMIN ADAPTER: Handle simple API data
  const adaptedAboutUsContent = aboutUsContent?.sections ? aboutUsContent : {
    ...aboutUsContent,
    sections: [
      {
        id: "admin-adapted-section",
        type: "fullWidthText" as const,
        title: aboutUsContent?.title || "About Us",
        paragraphs: aboutUsContent?.body ? [aboutUsContent.body] : ["Content not available."],
        order: 0,
        textSide: "left" as const
      }
    ]
  };

  // Use adapted data instead of original
  const [editableContent, setEditableContent] = useState<AboutUsPageContent | null>(adaptedAboutUsContent);

    const [isSaving, setIsSaving] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntity, setEditingEntity] = useState<AboutUsSectionType | null>(null);
    const [sectionFormState, setSectionFormState] = useState<EditableSection | null>(null);
    const [newSectionType, setNewSectionType] = useState<AboutUsSectionType["type"] | "">("");
    const [isUploading, setIsUploading] = useState(false);
    const aboutDraft = usePersistentDraft(
        "admin:about-us",
        editableContent,
        setEditableContent,
        { fileNotice: "Local image files are not saved; please reselect unsaved images after refresh." },
    );

    useEffect(() => {
        if (aboutDraft.restored) return;
        if (adaptedAboutUsContent) {
            setEditableContent(JSON.parse(JSON.stringify(adaptedAboutUsContent)));
        }
    }, [adaptedAboutUsContent, aboutDraft.restored]);
    
    const handleSave = async () => {
        if (editableContent) {
            setIsSaving(true);
            try {
                await updateAboutUsContentAsAdmin(editableContent);
                aboutDraft.clearDraft();
                addToast("Page saved successfully", "success");
            } catch (error: any) {
                addToast(`Failed to save page: ${error.message || "An error occurred"}`, "error");
            } finally {
                setIsSaving(false);
            }
        } else {
            addToast("No content to save", "warning");
        }
    };

    const openModal = (entity: AboutUsSectionType) => {
        setSectionFormState(JSON.parse(JSON.stringify(entity)));
        setEditingEntity(entity);
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!sectionFormState) return;

        setIsUploading(true);
        let formStateWithUrls = JSON.parse(JSON.stringify(sectionFormState));

        try {
            if (sectionFormState._backgroundImageFile) {
                formStateWithUrls.backgroundImageUrl = await uploadToCloudinary(sectionFormState._backgroundImageFile, "image");
            }
            if (sectionFormState.type === "textWithImage" && sectionFormState._imageFile) {
                 formStateWithUrls.imageUrl = await uploadToCloudinary(sectionFormState._imageFile, "image");
            } else if (sectionFormState.type === "teamShowcase") {
                for (const [index, member] of (sectionFormState as EditableTeamShowcaseSection).members.entries()) {
                    if (member._imageFile) {
                        formStateWithUrls.members[index].imageUrl = await uploadToCloudinary(member._imageFile, "image");
                    }
                }
            }

            delete formStateWithUrls._backgroundImageFile;
            delete formStateWithUrls._backgroundImagePreview;
            delete formStateWithUrls._imageFile;
            delete formStateWithUrls._imagePreview;
            if (formStateWithUrls.members) {
                formStateWithUrls.members.forEach((m: any) => {
                    delete m._imageFile;
                    delete m._imagePreview;
                });
            }

            setEditableContent(prev => prev ? { ...prev, sections: prev.sections.map(s => s.id === formStateWithUrls.id ? formStateWithUrls : s) } : null);
            addToast("Changes applied. Remember to save the page.", "info");
            setIsModalOpen(false);
        } catch (error: any) {
            addToast(`An error occurred during upload: ${error.message}`, "error");
        } finally {
            setIsUploading(false);
        }
    };

    const handleFileChange = (file: File, field: "_backgroundImageFile" | "_imageFile", nestedPath?: { path: "members", index: number }) => {
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const previewUrl = reader.result as string;
            const previewField = field === "_backgroundImageFile" ? "_backgroundImagePreview" : "_imagePreview";
            const urlField = field === "_backgroundImageFile" ? "backgroundImageUrl" : "imageUrl";

            if (nestedPath) {
                const { path, index } = nestedPath;
                setSectionFormState(prev => {
                    if (!prev || prev.type !== "teamShowcase") return prev;
                    const newSection = { ...prev } as Editable<EditableTeamShowcaseSection>;
                    const newMembers = [...newSection.members];
                    newMembers[index] = { ...newMembers[index], [field]: file, [previewField]: previewUrl, [urlField]: "" };
                    newSection.members = newMembers;
                    return newSection;
                });
            } else {
                setSectionFormState(prev => prev ? { ...prev, [field]: file, [previewField]: previewUrl, [urlField]: "" } : null);
            }
        };
        reader.readAsDataURL(file);
    };

    const addSection = (type: AboutUsSectionType["type"]) => {
        if(!editableContent) return;
        let newSection: AboutUsSectionType;

        const baseSection = {
            id: `section-${Date.now()}`,
            order: editableContent.sections.length,
            title: `New ${type.replace(/([A-Z])/g, " $1")} Section`,
        };
        
        switch(type) {
            case "textWithImage": newSection = { ...baseSection, type, textSide: "left", paragraphs: ["New paragraph."], imageUrl: "" }; break;
            case "iconGrid": newSection = { ...baseSection, type, items: [], columns: 3 }; break;
            case "teamShowcase": newSection = { ...baseSection, type, members: [], displayStyle: "grid" }; break;
            case "callToAction": newSection = { ...baseSection, type, text: "Engaging call to action text.", primaryCtaText: "Click Me", primaryCtaLink: "/" }; break;
            case "fullWidthText": newSection = { ...baseSection, type, paragraphs: ["New paragraph."], alignment: "left" }; break;
            case "location": newSection = { ...baseSection, type, address: "Our address...", accessibilityInfo: "" }; break;
            default: return;
        }
        setEditableContent(prev => prev ? { ...prev, sections: [...prev.sections, newSection] } : null);
        setNewSectionType("");
    };

    const deleteSection = (id: string) => { 
        if (!editableContent || !window.confirm("Delete section?")) return; 
        setEditableContent(p => p ? {...p, sections: p.sections.filter(s => s.id !== id)} : null); 
    };

    const moveSection = (index: number, dir: "up"|"down") => { 
        if(!editableContent) return; 
        const newSections = [...editableContent.sections]; 
        const item = newSections[index]; 
        const swapIdx = dir === "up" ? index - 1 : index + 1; 
        if(swapIdx < 0 || swapIdx >= newSections.length) return; 
        newSections[index] = newSections[swapIdx]; 
        newSections[swapIdx] = item; 
        newSections.forEach((s, i) => s.order = i); 
        setEditableContent(p => p ? {...p, sections: newSections} : null); 
    };

    const handleNestedItemChange = (path: string, index: number, field: string, value: any) => {
        setSectionFormState(prev => {
            if (!prev) return null;
            const newSection = { ...prev } as any;
            const items = [...newSection[path]];
            items[index] = { ...items[index], [field]: value };
            newSection[path] = items;
            return newSection;
        });
    };

    const addNestedItem = (path: string, newItem: IconGridItem | TeamMember) => {
        setSectionFormState(prev => {
            if (!prev) return null;
            const newSection = { ...prev } as any;
            newSection[path] = [...(newSection[path] || []), newItem];
            return newSection;
        });
    };

    const removeNestedItem = (path: string, index: number) => {
        setSectionFormState(prev => {
            if (!prev) return null;
            const newSection = { ...prev } as any;
            newSection[path] = (newSection[path] || []).filter((_: any, i: number) => i !== index);
            return newSection;
        });
    };

    if (isAppContextLoading && !editableContent) return <LoadingSpinner />;
    if (!editableContent) return <p>About Us page content not available.</p>;

    const renderSectionForm = () => {
        if (!sectionFormState) return null;

        const commonFields = (
            <>
                <div><label className={labelStyle}>Title</label><input type="text" value={sectionFormState.title || ""} onChange={e => setSectionFormState(s => s ? {...s, title: e.target.value} : null)} className={inputStyle} /></div>
                <div><label className={labelStyle}>Subtitle</label><input type="text" value={sectionFormState.subtitle || ""} onChange={e => setSectionFormState(s => s ? {...s, subtitle: e.target.value} : null)} className={inputStyle} /></div>
                <div>
                    <label className={labelStyle}>Background Image (URL or Upload)</label>
                    <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleFileChange(e.target.files[0], "_backgroundImageFile")} className={`${fileInputStyle} mb-1`}/>
                    <input type="text" placeholder="Or paste image URL" value={sectionFormState.backgroundImageUrl || ""} onChange={e => setSectionFormState(s => s ? {...s, backgroundImageUrl: e.target.value, _backgroundImageFile: undefined, _backgroundImagePreview: e.target.value } : null)} className={inputStyle} disabled={!!sectionFormState._backgroundImageFile} />
                    {(sectionFormState._backgroundImagePreview || sectionFormState.backgroundImageUrl) && <img src={sectionFormState._backgroundImagePreview || sectionFormState.backgroundImageUrl} className="h-20 w-auto mt-2 rounded" alt="preview"/>}
                </div>
                <div><label className={labelStyle}>Background Color</label><input type="color" value={sectionFormState.backgroundColor || "#ffffff"} onChange={e => setSectionFormState(s => s ? {...s, backgroundColor: e.target.value} : null)} className="w-full h-10 p-0 border-gray-300 rounded"/></div>
                <div><label className={labelStyle}>Text Color</label><input type="color" value={sectionFormState.textColor || "#000000"} onChange={e => setSectionFormState(s => s ? {...s, textColor: e.target.value} : null)} className="w-full h-10 p-0 border-gray-300 rounded"/></div>
            </>
        );

        switch (sectionFormState.type) {
            case "textWithImage":
                const twiSection = sectionFormState as Editable<TextWithImageSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Paragraphs (one per line)</label><textarea value={twiSection.paragraphs.join("\n")} onChange={e => setSectionFormState(s => s ? {...s, paragraphs: e.target.value.split("\n")} as Editable<TextWithImageSection> : null)} className={inputStyle} rows={4}/></div>
                    <div>
                        <label className={labelStyle}>Image (URL or Upload)</label>
                        <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleFileChange(e.target.files[0], "_imageFile")} className={`${fileInputStyle} mb-1`}/>
                        <input type="text" placeholder="Or paste image URL" value={twiSection.imageUrl} onChange={e => setSectionFormState(s => s ? {...s, imageUrl: e.target.value, _imageFile: undefined, _imagePreview: e.target.value } as Editable<TextWithImageSection> : null)} className={inputStyle} disabled={!!twiSection._imageFile}/>
                        {(twiSection._imagePreview || twiSection.imageUrl) && <img src={twiSection._imagePreview || twiSection.imageUrl} className="h-20 w-auto mt-2 rounded" alt="preview"/>}
                    </div>
                    <div><label className={labelStyle}>Text Side</label><select value={twiSection.textSide} onChange={e => setSectionFormState(s => s ? {...s, textSide: e.target.value as "left"|"right"} as Editable<TextWithImageSection> : null)} className={inputStyle}><option value="left">Left</option><option value="right">Right</option></select></div>
                    <div><label className={labelStyle}>CTA Button Text (Optional)</label><input type="text" value={twiSection.ctaButtonText || ""} onChange={e => setSectionFormState(s => s ? {...s, ctaButtonText: e.target.value} as Editable<TextWithImageSection> : null)} className={inputStyle} /></div>
                    <div><label className={labelStyle}>CTA Button Link (Optional)</label><input type="text" value={twiSection.ctaButtonLink || ""} onChange={e => setSectionFormState(s => s ? {...s, ctaButtonLink: e.target.value} as Editable<TextWithImageSection> : null)} className={inputStyle} /></div>
                </>;
            case "iconGrid":
                const igSection = sectionFormState as Editable<IconGridSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Columns</label><select value={igSection.columns} onChange={e => setSectionFormState(s => s ? {...s, columns: Number(e.target.value) as 2|3|4} as Editable<IconGridSection> : null)} className={inputStyle}><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></div>
                    <div className="space-y-2 border p-2 rounded"><h4 className="text-sm font-medium">Grid Items</h4>{igSection.items.map((item, index) => (<div key={item.id} className="p-2 border rounded space-y-1 bg-gray-50"><div className="flex justify-end"><button type="button" onClick={() => removeNestedItem("items", index)} className={deleteButtonStyle}>Remove</button></div><input placeholder="Icon ID (e.g., quality)" value={item.iconIdentifier} onChange={e=>handleNestedItemChange("items", index, "iconIdentifier", e.target.value)} className={`${inputStyle} text-xs`}/><input placeholder="Title" value={item.title} onChange={e=>handleNestedItemChange("items", index, "title", e.target.value)} className={`${inputStyle} text-xs`}/><textarea placeholder="Description" value={item.description} onChange={e=>handleNestedItemChange("items", index, "description", e.target.value)} rows={2} className={`${inputStyle} text-xs`}/></div>))}<button type="button" onClick={() => addNestedItem("items", {id: `item-${Date.now()}`, iconIdentifier: "trust", title: "New Item", description: "Description."})} className="text-xs bg-green-200 p-1 rounded mt-1">Add Item</button></div>
                </>;
            case "teamShowcase":
                const tsSection = sectionFormState as Editable<EditableTeamShowcaseSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Display Style</label><select value={tsSection.displayStyle} onChange={e => setSectionFormState(s => s ? {...s, displayStyle: e.target.value as "grid"|"list"} as Editable<EditableTeamShowcaseSection> : null)} className={inputStyle}><option value="grid">Grid</option><option value="list">List</option></select></div>
                    <div><label className={labelStyle}>Introduction Text</label><textarea value={tsSection.introductionText || ""} onChange={e => setSectionFormState(s => s ? {...s, introductionText: e.target.value} as Editable<EditableTeamShowcaseSection> : null)} className={inputStyle} rows={2}/></div>
                    <div className="space-y-2 border p-2 rounded"><h4 className="text-sm font-medium">Team Members</h4>{tsSection.members.map((member, index) => (<div key={member.id} className="p-2 border rounded space-y-1 bg-gray-50">
                        <div className="flex justify-end"><button type="button" onClick={() => removeNestedItem("members", index)} className={deleteButtonStyle}>Remove</button></div>
                        <input placeholder="Name" value={member.name} onChange={e=>handleNestedItemChange("members", index, "name", e.target.value)} className={`${inputStyle} text-xs`}/>
                        <input placeholder="Role" value={member.role} onChange={e=>handleNestedItemChange("members", index, "role", e.target.value)} className={`${inputStyle} text-xs`}/>
                        <textarea placeholder="Bio Snippet" value={member.bioSnippet} onChange={e=>handleNestedItemChange("members", index, "bioSnippet", e.target.value)} rows={2} className={`${inputStyle} text-xs`}/>
                        <label className="text-xs">Image</label>
                        <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleFileChange(e.target.files[0], "_imageFile", {path: "members", index})} className={`${fileInputStyle} text-xs`}/>
                        <input placeholder="Image URL" value={member.imageUrl} onChange={e=>handleNestedItemChange("members", index, "imageUrl", e.target.value)} className={`${inputStyle} text-xs`} disabled={!!member._imageFile}/>
                        {(member._imagePreview || member.imageUrl) && <img src={member._imagePreview || member.imageUrl} className="h-12 w-12 rounded-full mt-1" alt="preview"/>}
                        </div>))}<button type="button" onClick={() => addNestedItem("members", {id: `member-${Date.now()}`, name: "New Member", role: "Role", bioSnippet: "Bio", imageUrl: "", order: tsSection.members.length})} className="text-xs bg-green-200 p-1 rounded mt-1">Add Member</button></div>
                </>;
            case "callToAction":
                const ctaSection = sectionFormState as Editable<CallToActionSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Text</label><textarea value={ctaSection.text} onChange={e => setSectionFormState(s => s ? {...s, text: e.target.value} as Editable<CallToActionSection> : null)} className={inputStyle} rows={2}/></div>
                    <div><label className={labelStyle}>Primary CTA Text</label><input type="text" value={ctaSection.primaryCtaText} onChange={e => setSectionFormState(s => s ? {...s, primaryCtaText: e.target.value} as Editable<CallToActionSection> : null)} className={inputStyle} /></div>
                    <div><label className={labelStyle}>Primary CTA Link</label><input type="text" value={ctaSection.primaryCtaLink} onChange={e => setSectionFormState(s => s ? {...s, primaryCtaLink: e.target.value} as Editable<CallToActionSection> : null)} className={inputStyle} /></div>
                    <div><label className={labelStyle}>Secondary CTA Text</label><input type="text" value={ctaSection.secondaryCtaText || ""} onChange={e => setSectionFormState(s => s ? {...s, secondaryCtaText: e.target.value} as Editable<CallToActionSection> : null)} className={inputStyle} /></div>
                    <div><label className={labelStyle}>Secondary CTA Link</label><input type="text" value={ctaSection.secondaryCtaLink || ""} onChange={e => setSectionFormState(s => s ? {...s, secondaryCtaLink: e.target.value} as Editable<CallToActionSection> : null)} className={inputStyle} /></div>
                </>;
            case "fullWidthText":
                const fwtSection = sectionFormState as Editable<FullWidthTextSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Paragraphs (one per line)</label><textarea value={fwtSection.paragraphs.join("\n")} onChange={e => setSectionFormState(s => s ? {...s, paragraphs: e.target.value.split("\n")} as Editable<FullWidthTextSection> : null)} className={inputStyle} rows={5}/></div>
                    <div><label className={labelStyle}>Alignment</label><select value={fwtSection.alignment} onChange={e => setSectionFormState(s => s ? {...s, alignment: e.target.value as "left"|"center"|"right"} as Editable<FullWidthTextSection> : null)} className={inputStyle}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div>
                </>;
            case "location":
                const locSection = sectionFormState as Editable<LocationSection>;
                return <>
                    {commonFields}
                    <div><label className={labelStyle}>Address</label><textarea value={locSection.address} onChange={e => setSectionFormState(s => s ? {...s, address: e.target.value} as Editable<LocationSection> : null)} className={inputStyle} rows={3}/></div>
                    <div><label className={labelStyle}>Map Embed URL</label><input type="url" value={locSection.mapEmbedUrl || ""} onChange={e => setSectionFormState(s => s ? {...s, mapEmbedUrl: e.target.value} as Editable<LocationSection> : null)} className={inputStyle} /></div>
                    <div><label className={labelStyle}>Accessibility Info</label><input type="text" value={locSection.accessibilityInfo || ""} onChange={e => setSectionFormState(s => s ? {...s, accessibilityInfo: e.target.value} as Editable<LocationSection> : null)} className={inputStyle} /></div>
                </>;
            default: return <>Unsupported section type.</>;
        }
    };

    return (
        <div>
            <DraftRestoredNotice restored={aboutDraft.restored} onClear={aboutDraft.clearDraft} fileNotice="Local image files are not saved; please reselect unsaved images after refresh." />
            <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">About Us Page Content</h2><button onClick={handleSave} disabled={isSaving} className={smallSaveButton}>{isSaving ? "Saving..." : "Save Page"}</button></div>
            
            <div className="p-3 border rounded"><h3 className="font-medium mb-2">Sections</h3>
                <div className="space-y-2">{editableContent.sections.sort((a,b)=>a.order-b.order).map((s, i) => (<div key={s.id} className="p-2 border rounded bg-gray-50 flex justify-between items-center"><div><p className="font-semibold text-sm">{s.title}</p><p className="text-xs text-gray-500 capitalize">{s.type.replace(/([A-Z])/g, " $1")}</p></div><div className="flex items-center space-x-1"><button onClick={() => moveSection(i, "up")} disabled={i === 0}>&uarr;</button><button onClick={() => moveSection(i, "down")} disabled={i === editableContent.sections.length - 1}>&darr;</button><button onClick={() => openModal(s)} className={editButtonStyle}>Edit</button><button onClick={() => deleteSection(s.id)} className={deleteButtonStyle}>Del</button></div></div>))}</div>
                <div className="mt-4"><select value={newSectionType} onChange={e => setNewSectionType(e.target.value as any)} className="text-sm p-1 border rounded"><option value="">-- Add section --</option>{sectionTypes.map(st=><option key={st.value} value={st.value}>{st.label}</option>)}</select><button onClick={() => newSectionType && addSection(newSectionType)} disabled={!newSectionType} className="ml-2 text-sm bg-blue-500 text-white px-2 py-1 rounded disabled:opacity-50">Add</button></div>
            </div>
            
            {isModalOpen && <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Edit Section" maxWidthClass="max-w-2xl">
                <form onSubmit={handleFormSubmit} className={`${scrollableFormContainerStyle} space-y-3`}>
                    {typeof editingEntity === "object" && sectionFormState && renderSectionForm()}
                    <button type="submit" disabled={isUploading} className={`${buttonStyle} w-full mt-4`}>{isUploading ? "Uploading..." : "Apply Changes Locally"}</button>
                </form>
            </Modal>}
        </div>
    );
};

export default AdminPageContentAbout;
