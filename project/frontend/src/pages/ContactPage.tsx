import React, { type ChangeEvent, type FormEvent, useEffect, useState } from "react";



import { Link } from "react-router-dom";
import { useToast } from "@/contexts/ToastContext";
import { useContent } from "@/contexts/ContentContext";
import { useData } from "@/contexts/DataContext";
import { useAuth } from "@/contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { GUEST_USER_ID } from "../constants";
import { DraftRestoredNotice, usePersistentDraft } from "../utils/usePersistentDraft";

// Expected contact content structure
interface ExpectedContactContent {
  header: {
    title: string;
    subtitle?: string;
    backgroundImageUrl?: string;
    backgroundVideoUrl?: string;
  };
  contactInfo: {
    address: string;
    phones: string[];
    email: string;
    hours: string;
  };
  locationInfo: {
    mapEmbedUrl?: string;
    mapPlaceholderText: string;
    accessibilityInfo: string;
  };
  formSection: {
    title: string;
    backgroundImageUrl?: string;
  };
  detailsSection: {
    title: string;
    backgroundImageUrl?: string;
  };
  headerBackgroundImageUrl?: string;
  headerBackgroundVideoUrl?: string;
}

  const ContactPage: React.FC = () => {
  const { addToast } = useToast();
  const { contactContent, isLoading } = useContent();
  const { submitReview } = useData();
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const contactDraft = usePersistentDraft(
    `client:contact:${currentUser?.id || "guest"}`,
    formData,
    setFormData,
    { isEmpty: (draft) => !draft.subject.trim() && !draft.message.trim() && !draft.name.trim() && !draft.email.trim() },
  );

  useEffect(() => {
   console.log("🔍 ContactPage: Original contactContent:", contactContent); // Debug
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        name: currentUser.name || "",
        email: currentUser.email || "",
      }));
    }
  }, [currentUser]);



  const adaptedContactContent: ExpectedContactContent = {
    ...contactContent,
    header: {
      title: contactContent?.header?.title || contactContent?.title || "Contact Us",
      subtitle: contactContent?.header?.subtitle || "Get in touch with our TV repair experts in Kathmandu",
      backgroundImageUrl: contactContent?.header?.backgroundImageUrl || "",
      backgroundVideoUrl: contactContent?.header?.backgroundVideoUrl || "",
    },
    contactInfo: {
      address: contactContent?.contactInfo?.address || contactContent?.body || "New Road, Kathmandu, Nepal",
      phones: Array.isArray(contactContent?.contactInfo?.phones) ? contactContent.contactInfo.phones : ["+977-980-000-0000"],
      email: contactContent?.contactInfo?.email || "info@tvrepairkathmandu.com",
      hours: contactContent?.contactInfo?.hours || "Sun-Sat: 9AM-6PM, Everyday: Open",
    },
    locationInfo: {
      mapEmbedUrl: contactContent?.locationInfo?.mapEmbedUrl || "",
      mapPlaceholderText: contactContent?.locationInfo?.mapPlaceholderText || "Map will be available soon",
      accessibilityInfo: contactContent?.locationInfo?.accessibilityInfo || "Our shop is located on the ground floor with easy access.",
    },
    formSection: {
      title: contactContent?.formSection?.title || "Send Us a Message",
      backgroundImageUrl: contactContent?.formSection?.backgroundImageUrl || "",
    },
    detailsSection: {
      title: contactContent?.detailsSection?.title || "Contact Information",
      backgroundImageUrl: contactContent?.detailsSection?.backgroundImageUrl || "",
    },
    headerBackgroundImageUrl: contactContent?.headerBackgroundImageUrl || "",
    headerBackgroundVideoUrl: contactContent?.headerBackgroundVideoUrl || "",
  };

  // 🔥 USE ADAPTED DATA FOR DESTRUCTURING
  const {
    header,
    contactInfo,
    locationInfo,
    formSection,
    detailsSection,
    headerBackgroundImageUrl,
    headerBackgroundVideoUrl
  } = adaptedContactContent;

 // Debug logging
  useEffect(() => {
    console.log("🔍 ContactPage: Adapted contactContent:", adaptedContactContent);
    console.log("🔍 ContactPage: contactInfo:", contactInfo);
  }, [contactContent]);


  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const success = await submitReview({
      targetId: "contact-form-submission",
      targetType: "general",
      subject: `Contact Form: ${formData.subject}`,
      userId: currentUser?.id || GUEST_USER_ID,
      authorName: formData.name,
      authorEmail: formData.email,
      rating: 5,
      comment: formData.message,
    });

    if (success) {
      addToast("Your message has been sent! We will get back to you soon.", "success");
      if (!currentUser) {
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setFormData(prev => ({ ...prev, subject: "", message: "" }));
      }
      contactDraft.clearDraft();
    }
    setIsSubmitting(false);
  };

  if (isLoading || !contactContent) {
    return (
      <div className="min-h-[calc(100vh-128px)] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

 /* const { header, contactInfo, locationInfo, headerBackgroundImageUrl, headerBackgroundVideoUrl, formSection, detailsSection } = contactContent;*/

  const headerStyle: React.CSSProperties = headerBackgroundImageUrl
    ? { backgroundImage: `url(${headerBackgroundImageUrl})` }
    : { backgroundColor: "#2c3e50" };

  const sectionBgStyle = (url?: string): React.CSSProperties => url ? { backgroundImage: `url(${url})` } : {};

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-128px)]">
      {/* Page Banner Header */}
      <div
        className="w-full px-0.5 py-0.5 bg-cover bg-center relative text-white overflow-hidden min-h-[200px] flex flex-col justify-center items-center rounded-lg shadow-lg"
        style={headerStyle}
        role="banner"
        aria-label={header?.title || "Contact Us"}
      >
        {headerBackgroundVideoUrl && (
          <video
            className="absolute top-0 left-0 w-full h-full object-cover z-0 rounded-lg"
            src={headerBackgroundVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 z-10 rounded-lg"></div>
        <div className="relative z-20 max-w-[98%] mx-auto px-0.5 text-center">
          <h1 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold tracking-tight mt-0.5 mb-0.5">
            {header?.title || "Contact Us"}
          </h1>
          {header?.subtitle && (
            <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-200 max-w-3xl mx-auto mt-0.5 mb-0.5">
              {header?.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-[98%] mx-auto px-0.5 py-7">
        <div className="grid md:grid-cols-2 gap-4 xs:gap-6 sm:gap-8">
          {/* Contact Form */}
          <section
            className={`my-7 px-0.5 py-0.5 rounded-lg shadow-lg section-with-custom-bg ${formSection?.backgroundImageUrl ? "" : "bg-white"}`}
            style={sectionBgStyle(formSection?.backgroundImageUrl)}
          >
            {formSection?.backgroundImageUrl && (
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 rounded-lg z-0"></div>
            )}
            <div className="relative z-10 px-0.5 py-0.5">
              <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-gray-800 mb-0.5 mt-0.5">
                {formSection?.title || "Send Us a Message"}
              </h2>
              <DraftRestoredNotice restored={contactDraft.restored} onClear={contactDraft.clearDraft} />
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-medium mb-0.5 text-gray-800"
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]"
                    disabled={!!currentUser}
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-medium mb-0.5 text-gray-800"
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]"
                    disabled={!!currentUser}
                  />
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="block text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-medium mb-0.5 text-gray-800"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    id="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] font-medium mb-0.5 text-gray-800"
                  >
                    Message
                  </label>
                  <textarea
                    name="message"
                    id="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    required
                    className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-800 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full font-semibold py-1.5 px-3 rounded-md shadow-sm transition duration-300 transform hover:scale-105 disabled:opacity-60 ${
                    formSection?.backgroundImageUrl
                      ? "bg-yellow-400 hover:bg-yellow-500 text-gray-800"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  } text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)]`}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </section>

          {/* Contact Information & Map */}
          <section
            className={`my-7 px-0.5 py-0.5 rounded-lg shadow-lg section-with-custom-bg ${detailsSection?.backgroundImageUrl ? "" : "bg-white"}`}
            style={sectionBgStyle(detailsSection?.backgroundImageUrl)}
          >
            {detailsSection?.backgroundImageUrl && (
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 rounded-lg z-0"></div>
            )}
            <div className="relative z-10 px-0.5 py-0.5">
              <div className={`${detailsSection?.backgroundImageUrl ? "bg-white/10 backdrop-blur-sm px-0.5 py-0.5 rounded-md" : ""}`}>
                <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-gray-800 mb-0.5 mt-0.5">
                  {detailsSection?.title || "Contact Information"}
                </h2>
                <div className="space-y-2">
                  <p className="flex items-start">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-blue-400 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">
                      {contactInfo?.address}
                    </span>
                  </p>
                  <p className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-blue-400 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.308 1.155a9.97 9.97 0 004.772 4.772l1.155-2.308a1 1 0 011.21-.502l4.493 1.498A1 1 0 0119 15.72V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">
                      {contactInfo?.phones?.map((phone, index) => (
                        <a key={index} href={`tel:${phone}`} className="hover:text-blue-500">
                          {phone}{index < (contactInfo?.phones?.length || 0) - 1 ? ", " : ""}
                        </a>
                      ))}
                    </span>
                  </p>
                  <p className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-blue-400 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <a
                      href={`mailto:${contactInfo?.email}`}
                      className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600 hover:text-blue-500"
                    >
                      {contactInfo?.email}
                    </a>
                  </p>
                  <p className="flex items-start">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2 text-blue-400 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">
                      {contactInfo?.hours}
                    </span>
                  </p>
                </div>
              </div>

              <div className={`${detailsSection?.backgroundImageUrl ? "bg-white/10 backdrop-blur-sm px-0.5 py-0.5 rounded-md mt-0.5" : "mt-0.5"}`}>
                <h2 className="text-lg xs:text-[clamp(1rem,3vw,1.125rem)] sm:text-[clamp(1.125rem,2.5vw,1.5rem)] md:text-[clamp(1.5rem,2vw,1.75rem)] font-bold text-gray-800 mb-0.5 mt-0.5">
                  Our Location
                </h2>
                {locationInfo?.mapEmbedUrl ? (
                  <iframe
                    src={locationInfo.mapEmbedUrl}
                    width="100%"
                    style={{ border: 0, borderRadius: "0.375rem" }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Shop Location"
                    className="w-full h-48 xs:h-[clamp(12rem,20vw,14rem)] sm:h-[clamp(14rem,20vw,16rem)] rounded-lg shadow-sm"
                  ></iframe>
                ) : (
                  <div className="w-full h-48 xs:h-[clamp(12rem,20vw,14rem)] sm:h-[clamp(14rem,20vw,16rem)] bg-gray-200 rounded-lg flex items-center justify-center">
                    <p className="text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-500">
                      {locationInfo?.mapPlaceholderText || "Map unavailable"}
                    </p>
                  </div>
                )}
                {locationInfo?.accessibilityInfo && (
                  <p className="mt-0.5 text-xs xs:text-[clamp(0.75rem,2.5vw,0.875rem)] sm:text-[clamp(0.875rem,2vw,1rem)] text-gray-600">
                    {locationInfo.accessibilityInfo}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
