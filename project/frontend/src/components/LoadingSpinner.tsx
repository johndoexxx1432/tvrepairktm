import React from "react";

type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  label?: string;
  fullScreen?: boolean;
  inline?: boolean;
  className?: string;
};

const sizeClasses = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-16 w-16 border-4",
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "lg",
  label,
  fullScreen = false,
  inline = true,
  className = "",
}) => {
  const spinner = (
    <div className={`flex items-center justify-center gap-3 ${inline ? "my-4" : ""} ${className}`} role="status" aria-live="polite">
      <div className={`animate-spin rounded-full border-blue-200 border-t-blue-600 ${sizeClasses[size]}`} aria-hidden="true" />
      {label && <span className="text-sm font-medium text-gray-600">{label}</span>}
      <span className="sr-only">{label || "Loading"}</span>
    </div>
  );

  if (!fullScreen) return spinner;

  return <div className="flex min-h-screen items-center justify-center bg-white/80">{spinner}</div>;
};

export default LoadingSpinner;
