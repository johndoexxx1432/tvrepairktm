import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { Link } from 'react-router-dom';
import { Product, ProductCondition } from '../types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const displayImageUrl = (product.imageUrls && product.imageUrls.length > 0)
    ? product.imageUrls[0]
    : `https://picsum.photos/seed/${product.id}/400/300`;

  const getConditionColor = (condition: Product['condition']) => {
    switch (condition) {
      case ProductCondition.New: return 'bg-green-100 text-green-800';
      case ProductCondition.UsedLikeNew: return 'bg-blue-100 text-blue-800';
      case ProductCondition.UsedGood: return 'bg-yellow-100 text-yellow-800';
      case ProductCondition.ForParts: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getConditionLabel = (condition: Product['condition']) => {
      // Add spaces before capital letters for readability
      return condition.replace(/([A-Z])/g, ' $1').trim();
  }


  return (
    <Link to={`/products/${product.id}`} className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <div className="relative">
        <img src={displayImageUrl} alt={product.name} className="w-full h-48 object-cover" />
        <div className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-semibold rounded-full ${getConditionColor(product.condition)}`}>
          {getConditionLabel(product.condition)}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">{product.category}</p>
        <h3 className="text-lg font-semibold text-gray-800 mt-1 mb-2 line-clamp-2" title={product.name}>
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 flex-grow line-clamp-3 mb-3">
          {product.description}
        </p>
        <div className="flex justify-between items-center mt-auto">
          <p className="text-xl font-bold text-gray-900">
            Rs. {product.price.toLocaleString()}
          </p>
          <span className="bg-indigo-600 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-md group-hover:bg-indigo-700 transition-colors group-hover:scale-105 transform">
            View
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
