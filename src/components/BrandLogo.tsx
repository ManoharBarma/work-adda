import React from "react";

interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = "w-9 h-9" }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Work Adda Mark"
    >
      <rect width="64" height="64" rx="16" fill="#0F172A" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="2"
      />
      {/* Left & center white W strokes */}
      <path
        d="M12.5 21L22.5 45L32 25.5L40.5 45L45.5 34"
        stroke="#FFFFFF"
        strokeWidth="6.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Terracotta Saffron center roofline cap */}
      <path d="M26.5 27.5L32 18L37.5 27.5L32 24.5L26.5 27.5Z" fill="#EA580C" />
      {/* Terracotta Saffron wrench terminal on upper-right stroke */}
      <path
        d="M44.2 35.5L47.5 28.2"
        stroke="#EA580C"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M48.5 17.5C45.2 18.2 43.3 21.5 44.3 24.7L47.8 29.5C51.1 30.1 54.4 27.9 55 24.5C55.4 22.4 54.7 20.4 53.3 19.1L50.8 22.8L47.6 21.8L48.5 17.5Z"
        fill="#EA580C"
      />
    </svg>
  );
}
