import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

const Skeleton = ({ height = "20px", width = "100%" }) => {
  return (
    <div
      style={{
        background: "#e2e8f0",
        borderRadius: "8px",
        width,
        height,
        animation: "pulse 1.5s infinite",
      }}
    />
  );
};

export default Skeleton;
