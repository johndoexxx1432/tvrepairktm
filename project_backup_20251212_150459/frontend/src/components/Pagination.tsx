import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {

  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = [];
  const maxPagesToShow = 5; // Show up to 5 page numbers, including ellipses
  const halfPagesToShow = Math.floor(maxPagesToShow / 2);

  if (totalPages <= maxPagesToShow) {
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(i);
    }
  } else {
    if (currentPage <= halfPagesToShow + 1) {
      for (let i = 1; i <= maxPagesToShow - 1; i++) {
        pageNumbers.push(i);
      }
      pageNumbers.push('...');
      pageNumbers.push(totalPages);
    } else if (currentPage >= totalPages - halfPagesToShow) {
      pageNumbers.push(1);
      pageNumbers.push('...');
      for (let i = totalPages - (maxPagesToShow - 2); i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      pageNumbers.push(1);
      pageNumbers.push('...');
      for (let i = currentPage - halfPagesToShow + 1; i <= currentPage + halfPagesToShow -1; i++) {
        pageNumbers.push(i);
      }
      pageNumbers.push('...');
      pageNumbers.push(totalPages);
    }
  }


  const buttonBaseClasses = "px-3 py-1.5 text-sm font-medium border rounded-md transition-colors duration-150";
  const buttonActiveClasses = "bg-indigo-600 text-white border-indigo-600";
  const buttonDefaultClasses = "bg-white text-gray-700 border-gray-300 hover:bg-gray-50";
  const buttonDisabledClasses = "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed";

  return (
    <nav aria-label="Pagination" className="flex justify-center items-center space-x-2 my-8">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${buttonBaseClasses} ${currentPage === 1 ? buttonDisabledClasses : buttonDefaultClasses}`}
        aria-label={"Previous Page"}
      >
        Previous
      </button>

      {pageNumbers.map((num, index) => (
        typeof num === 'number' ? (
          <button
            key={index}
            onClick={() => onPageChange(num)}
            className={`${buttonBaseClasses} ${currentPage === num ? buttonActiveClasses : buttonDefaultClasses}`}
            aria-current={currentPage === num ? 'page' : undefined}
          >
            {num}
          </button>
        ) : (
          <span key={`ellipsis-${index}`} className="px-3 py-1.5 text-sm text-gray-500">
            {num}
          </span>
        )
      ))}
      
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${buttonBaseClasses} ${currentPage === totalPages ? buttonDisabledClasses : buttonDefaultClasses}`}
        aria-label={"Next Page"}
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;