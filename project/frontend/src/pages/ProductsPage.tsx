import React, { useEffect, useState, useCallback, useContext, createContext } from "react";


import { useData } from "@/contexts/DataContext";
import LoadingSpinner from "../components/LoadingSpinner";
import ProductCard from "../components/ProductCard";
import { EmptyState, PageContainer, SectionHeader } from "../components/ui/design";

const ProductsPage: React.FC = () => {
  const { products, isLoading } = useData();

  const publishedProducts = products.filter(p => p.isPublished).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="bg-slate-50 py-10 sm:py-14 lg:py-16">
      <PageContainer className="space-y-8 sm:space-y-10">
        <SectionHeader
          eyebrow="Tested Electronics"
          title="Products for Sale"
          description="Browse our selection of refurbished TVs, accessories, and tested parts available for purchase."
        />

        {isLoading && products.length === 0 && <LoadingSpinner />}

        {!isLoading && publishedProducts.length === 0 && (
          <EmptyState>
            <h3 className="text-lg font-semibold text-slate-800 sm:text-xl">No Products Available</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              There are currently no products listed for sale. Please check back later!
            </p>
          </EmptyState>
        )}

        {publishedProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-8">
            {publishedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </PageContainer>
    </div>
  );
};

export default ProductsPage;
