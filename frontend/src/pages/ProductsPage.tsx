import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { useData } from '../contexts/DataContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';

const ProductsPage: React.FC = () => {
  const { products, isLoading } = useData();

  const publishedProducts = products.filter(p => p.isPublished).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">Products for Sale</h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our selection of refurbished TVs, accessories, and tested parts available for purchase.
          </p>
        </header>

        {isLoading && products.length === 0 && <LoadingSpinner />}

        {!isLoading && publishedProducts.length === 0 && (
          <div className="text-center bg-white p-12 rounded-lg shadow">
            <h3 className="text-xl font-semibold text-gray-700">No Products Available</h3>
            <p className="text-gray-500 mt-2">
              There are currently no products listed for sale. Please check back later!
            </p>
          </div>
        )}

        {publishedProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {publishedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
