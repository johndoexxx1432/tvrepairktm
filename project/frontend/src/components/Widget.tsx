import React, { useEffect, useState, useCallback, useContext, createContext } from "react";



interface WidgetProps {
  title: string;
  children: ReactNode;
  className?: string;
}

const Widget: React.FC<WidgetProps> = ({ title, children, className }) => {
  return (
    <div className={`widget-container bg-white rounded-2xl border border-slate-200 shadow-sm mb-6 ${className || ""}`}>
      <h3 className="widget-header bg-gray-100 text-gray-700 font-semibold text-sm p-3 border-b border-gray-200 rounded-t-lg">
        {title}
      </h3>
      <div className="widget-content p-4">
        {children}
      </div>
    </div>
  );
};

export default Widget;