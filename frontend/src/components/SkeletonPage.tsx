import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

const SkeletonPage = () => {
  return (
    <div style={{ padding: "20px" }}>
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />

      <style>
        {`
          .skeleton {
            background: #e5e7eb;
            border-radius: 6px;
            margin-bottom: 12px;
            animation: pulse 1.5s infinite;
          }
          .skeleton-title {
            width: 40%;
            height: 24px;
          }
          .skeleton-line {
            width: 100%;
            height: 14px;
          }
          .skeleton-line.short {
            width: 60%;
          }
          @keyframes pulse {
            0% { opacity: .6; }
            50% { opacity: 1; }
            100% { opacity: .6; }
          }
        `}
      </style>
    </div>
  );
};

export default SkeletonPage;
