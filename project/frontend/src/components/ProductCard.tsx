import React from "react";

import { Link } from "react-router-dom";
import { Product, ProductCondition } from "../types";

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const displayImageUrl = product.imageUrls?.[0];

  const getConditionColor = (condition: Product["condition"]) => {
    switch (condition) {
      case ProductCondition.New:
        return "bg-green-100 text-green-800";
      case ProductCondition.UsedLikeNew:
        return "bg-blue-100 text-blue-800";
      case ProductCondition.UsedGood:
        return "bg-yellow-100 text-yellow-800";
      case ProductCondition.ForParts:
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getConditionLabel = (condition: Product["condition"]) => {
    // Add spaces before capital letters for readability
    return condition.replace(/([A-Z])/g, " $1").trim();
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      <div className="relative">
        {displayImageUrl ? (
          <img
            src={displayImageUrl}
            alt={product.name}
            className="w-full h-48 object-cover"
            loading="lazy"
            decoding="async"
            width={384}
            height={192}
          />
        ) : (
          <div
            className="w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center text-slate-500"
            aria-label="No product image available"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mb-2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v10.5c0 .621.504 1.125 1.125 1.125z"
              />
            </svg>
            <span className="text-sm font-medium">No image available</span>
          </div>
        )}
        <div
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${getConditionColor(product.condition)}`}
        >
          {getConditionLabel(product.condition)}
        </div>
      </div>
      <div className="flex flex-grow flex-col p-5 sm:p-6">
        <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
          {product.category}
        </p>
        <h3
          className="mt-2 mb-2 line-clamp-2 text-lg font-semibold text-slate-900 sm:text-xl"
          title={product.name}
        >
          {product.name}
        </h3>
        <p className="mb-4 line-clamp-3 flex-grow text-sm leading-relaxed text-slate-600 sm:text-base">
          {product.description}
        </p>
        <div className="flex justify-between items-center mt-auto">
          <p className="text-xl font-bold text-gray-900">
            Rs. {product.price.toLocaleString()}
          </p>
          <span className="inline-flex min-h-10 items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition group-hover:bg-blue-700">
            View
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
