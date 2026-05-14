import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { useParams, Link } from "react-router-dom";
import { useData } from "@/contexts/DataContext";
import { useContent } from "@/contexts/ContentContext";
import { useAuth } from "@/contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import StarRating from "../components/StarRating";
import ReviewList from "../components/ReviewList";
import ReviewForm from "../components/ReviewForm";

const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { products, reviews, isLoading, refetchData } = useData();
  const { contactContent } = useContent();
  const { currentUser } = useAuth();
  const [showContactOptions, setShowContactOptions] = useState(false);

  const product = products.find(p => p.id === productId);
  const productReviews = reviews.filter(r => r.targetType === 'product' && r.targetId === productId);

  const hasUserReviewed = currentUser && reviews.some(r => r.targetType === 'product' && r.targetId === productId && r.userId === currentUser.id);

  const phoneNumber = contactContent?.contactInfo?.phones?.[0];
  const cleanPhoneNumber = (phone: string) => phone.replace(/[^+\d]/g, ''); // Keep '+' for international numbers
  const whatsappNumber = phoneNumber ? cleanPhoneNumber(phoneNumber) : "";
  const messengerUsername = "tvrepairkathmandu"; // Hardcoded as no data available

  if (isLoading && !product) {
    return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>;
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Product not found</h2>
        <Link to="/products" className="text-blue-600 hover:underline mt-4 inline-block">
          &larr; Back to all products
        </Link>
      </div>
    );
  }

  const averageRating = productReviews.length > 0
    ? productReviews.reduce((acc, review) => acc + review.rating, 0) / productReviews.length
    : 0;
    const productImageUrl = product.imageUrls?.[0];

  return (
    <div className="bg-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div>
            {productImageUrl ? (
              <img src={productImageUrl} alt={product.name} className="w-full h-auto object-cover rounded-2xl shadow-sm border border-slate-200" />
            ) : (
              <div className="min-h-[320px] rounded-lg border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-slate-100 shadow-inner flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v10.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
                <p className="text-lg font-semibold text-slate-600">No image available</p>
                <p className="mt-1 text-sm">Please contact us for more product details.</p>
              </div>
            )}
          </div>
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-800">{product.name}</h1>
            <div className="mt-3 flex items-center">
              <StarRating rating={averageRating} readOnly />
              <span className="ml-2 text-sm text-gray-500">({productReviews.length} reviews)</span>
            </div>
            <p className="mt-4 text-3xl font-semibold text-gray-900">Rs. {product.price.toLocaleString()}</p>
            <div className="mt-4 text-sm">
              <span className="font-semibold">Condition:</span> {product.condition} | <span className="font-semibold">Category:</span> {product.category}
            </div>
            <p className="mt-6 text-gray-700 leading-relaxed">{product.description}</p>
            <div className="mt-8">
                <button 
                  onClick={() => setShowContactOptions(!showContactOptions)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors flex items-center justify-center gap-2"
                  aria-expanded={showContactOptions}
                  aria-controls="contact-options"
                >
                  Contact to Purchase
                  <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform ${showContactOptions ? 'rotate-180' : ""}`} viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                
                {showContactOptions && (
                  <div 
                    id="contact-options"
                    className="mt-2 p-4 border rounded-lg bg-gray-50 flex flex-col sm:flex-row gap-3 justify-around transition-all duration-300 ease-in-out"
                  >
                    {phoneNumber ? (
                      <>
                        <a href={`tel:${phoneNumber}`} className="flex-1 text-center bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-md shadow-sm flex items-center justify-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
                          Call Us
                        </a>
                        <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-2 px-4 rounded-md shadow-sm flex items-center justify-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.506 1.905 6.371l-1.164 4.254 4.375-1.15z" /></svg>
                          WhatsApp
                        </a>
                        <a href={`https://m.me/${messengerUsername}`} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md shadow-sm flex items-center justify-center gap-2">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12c0 3.322 1.354 6.323 3.545 8.455V24l4.02-2.01c1.19.426 2.45.66 3.747.66 6.627 0 12-5.373 12-12S18.627 0 12 0zm1.14 15.225L7.17 9.255l7.97-3.32c.28-.117.545.21.39.47l-2.78 6.03c-.15.33.045.71.41.76l2.8.38c.49.07.49.76 0 .83l-7.07.99z"></path></svg>
                          Messenger
                        </a>
                      </>
                    ) : (
                      <p className="text-sm text-gray-600 text-center w-full">Contact information is not available. Please try again later.</p>
                    )}
                  </div>
                )}
              </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
          
          {!hasUserReviewed ? (
            <div className="mb-8 p-6 bg-gray-50 rounded-lg shadow-inner">
              <h3 className="text-xl font-semibold mb-4">Leave Your Review</h3>
              <ReviewForm targetId={product.id} targetType="product" onSubmitSuccess={refetchData} />
            </div>
          ) : (
             <p className="mb-8 p-4 bg-blue-50 text-blue-700 rounded-md text-center">You have already reviewed this product. Thank you for your feedback!</p>
          )}
          
          <ReviewList reviews={productReviews} />
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
