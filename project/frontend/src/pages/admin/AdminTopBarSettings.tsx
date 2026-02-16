import React, { useEffect, useState } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { useToast } from "@/contexts/ToastContext";
import { ContactInfo } from "../../types";
import LoadingSpinner from "../../components/LoadingSpinner";

const inputStyle = "mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-800";
const labelStyle = "block text-sm font-medium text-gray-700";
const buttonStyle = "bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm disabled:opacity-50 transition-colors";

const defaultTopBarContactInfo: ContactInfo = {
  address: "",
  phones: [""],
  email: "",
  hours: "",
  whatsapp: "",
  messenger: "",
  phoneIcon: "default",
  emailIcon: "default",
  whatsappIcon: "default",
  messengerIcon: "default",
};

const getTopBarContactInfo = (contactInfo?: Partial<ContactInfo> | null): ContactInfo => {
  const normalizedPhones = Array.isArray(contactInfo?.phones)
    ? contactInfo.phones.filter((phone) => typeof phone === "string" && phone.trim().length > 0)
    : [];

  return {
    ...defaultTopBarContactInfo,
    ...contactInfo,
    phones: normalizedPhones.length > 0 ? normalizedPhones : defaultTopBarContactInfo.phones,
  };
};


const AdminTopBarSettings: React.FC = () => {
  const { contactContent, updateContactContentAsAdmin, isLoading } = useAdmin();
  const { addToast } = useToast();

  const [formState, setFormState] = useState<ContactInfo | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (contactContent) {
      setFormState(getTopBarContactInfo(contactContent.contactInfo));
    }
  }, [contactContent]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handlePhonesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setFormState(prev => prev ? { ...prev, phones: value.split(",").map(p => p.trim()) } : null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contactContent || !formState) {
      addToast("Content not loaded yet.", "error");
      return;
    }
    setIsSaving(true);
    const updatedContent = {
      ...contactContent,
      contactInfo: {
        ...getTopBarContactInfo(contactContent.contactInfo),
        ...formState,
      },
    };
    await updateContactContentAsAdmin(updatedContent);
    setIsSaving(false);
  };

  if (isLoading || !contactContent || !formState) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Top Bar Settings</h2>
      <p className="text-sm text-gray-500 mb-6">Edit the contact information displayed in the small bar above the main navigation. Professional top bar icons are applied automatically.</p>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="p-4 border rounded-lg bg-white">
            <h3 className="text-lg font-medium mb-4">Contact Details</h3>
            <div className="space-y-4">
                <div>
                  <label htmlFor="email" className={labelStyle}>Top Bar Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formState.email}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="phones" className={labelStyle}>Top Bar Phone Number(s)</label>
                  <input
                    type="text"
                    id="phones"
                    name="phones"
                    value={formState.phones.join(", ")}
                    onChange={handlePhonesChange}
                    className={inputStyle}
                    required
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    If you have multiple numbers, separate them with a comma. The first number will be displayed.
                  </p>
                </div>
                <div>
                  <label htmlFor="whatsapp" className={labelStyle}>WhatsApp Number</label>
                  <input
                    type="text"
                    id="whatsapp"
                    name="whatsapp"
                    value={formState.whatsapp || ""}
                    onChange={handleChange}
                    className={inputStyle}
                    placeholder="e.g. 9779800000000"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Enter the full number including country code without symbols (+, -).
                  </p>
                </div>
                 <div>
                  <label htmlFor="messenger" className={labelStyle}>Facebook Messenger Username</label>
                  <input
                    type="text"
                    id="messenger"
                    name="messenger"
                    value={formState.messenger || ""}
                    onChange={handleChange}
                    className={inputStyle}
                    placeholder="e.g. tvrepairkathmandu"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Just the username from your Facebook Page URL (m.me/username).
                  </p>
                </div>
            </div>
        </div>
                     
        <div className="pt-2">
          <button type="submit" disabled={isSaving} className={buttonStyle}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminTopBarSettings;
