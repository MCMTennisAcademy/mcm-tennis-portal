import React from 'react';

export function McmCrestLogo({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 105" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      {/* Shield Outline */}
      <path 
        d="M20,15 C20,15 35,13 50,17 C65,13 80,15 80,15 C80,15 83,45 80,55 C76,68 64,80 50,87 C36,80 24,68 20,55 C17,45 20,15 20,15 Z" 
        stroke="#b89753" 
        strokeWidth="2.5" 
        strokeLinejoin="round"
        fill="#fcfbfa"
      />
      {/* Horizontal Divider inside shield */}
      <path 
        d="M21,35 L79,35" 
        stroke="#b89753" 
        strokeWidth="1.5" 
      />
      {/* Vertical Dividers inside top section */}
      <path 
        d="M38,15 L38,35" 
        stroke="#b89753" 
        strokeWidth="1.5" 
      />
      <path 
        d="M62,15 L62,35" 
        stroke="#b89753" 
        strokeWidth="1.5" 
      />

      {/* Cross Pattee (Left Panel) */}
      <g transform="translate(25, 21) scale(0.15)">
        <path 
          d="M0,25 C15,25 15,10 25,15 C25,0 40,0 35,15 C45,10 45,25 60,25 C45,25 45,40 35,35 C40,50 25,50 25,35 C15,40 15,25 0,25 Z" 
          fill="#b89753" 
        />
      </g>

      {/* Bishop's Mitre (Middle Panel) */}
      <g transform="translate(42, 17)">
        {/* Mitre body */}
        <path 
          d="M3,12 L8,1 L13,12 C13,12 11,14 8,14 C5,14 3,12 3,12 Z" 
          stroke="#b89753" 
          strokeWidth="1.5" 
          fill="none" 
        />
        {/* Mitre cross */}
        <path d="M8,1 L8,4 M6.5,2.5 L9.5,2.5" stroke="#b89753" strokeWidth="1" />
        {/* Mitre vertical line */}
        <path d="M8,4 L8,14" stroke="#b89753" strokeWidth="1" />
        {/* Ribbons hanging down */}
        <path d="M5,13 L2,17 M11,13 L14,17" stroke="#b89753" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Cross Pattee (Right Panel) */}
      <g transform="translate(65, 21) scale(0.15)">
        <path 
          d="M0,25 C15,25 15,10 25,15 C25,0 40,0 35,15 C45,10 45,25 60,25 C45,25 45,40 35,35 C40,50 25,50 25,35 C15,40 15,25 0,25 Z" 
          fill="#b89753" 
        />
      </g>

      {/* Open Book (Lower Panel) */}
      <g transform="translate(32, 43)">
        {/* Book cover / back pages */}
        <path 
          d="M1,25 C10,21 17,24 18,24 C19,24 26,21 35,25" 
          stroke="#b89753" 
          strokeWidth="1.5" 
          strokeLinecap="round"
        />
        {/* Pages outline */}
        <path 
          d="M2,2 L17,6 L17,21 L2,17 Z" 
          stroke="#b89753" 
          strokeWidth="1.2" 
          fill="#fcfbfa"
          strokeLinejoin="round"
        />
        <path 
          d="M34,2 L19,6 L19,21 L34,17 Z" 
          stroke="#b89753" 
          strokeWidth="1.2" 
          fill="#fcfbfa"
          strokeLinejoin="round"
        />
        {/* Central bind */}
        <path d="M18,6 L18,23" stroke="#b89753" strokeWidth="1.5" />
        
        {/* Stylized lines for letters */}
        <path d="M5,7 L14,9 M5,11 L14,13 M5,15 L11,16" stroke="#b89753" strokeWidth="0.8" opacity="0.6" />
        <path d="M31,7 L22,9 M31,11 L22,13 M31,15 L25,16" stroke="#b89753" strokeWidth="0.8" opacity="0.6" />
      </g>

      {/* Text "MALAYSIA" */}
      <text 
        x="50" 
        y="99" 
        fill="#b89753" 
        fontSize="8" 
        fontWeight="800" 
        fontFamily="Cinzel, 'Playfair Display', Georgia, serif" 
        textAnchor="middle" 
        letterSpacing="2.2"
      >
        MALAYSIA
      </text>
    </svg>
  );
}

export function YonexLogo({ className = "h-5" }: { className?: string }) {
  return (
    <div className={`inline-flex items-center rounded overflow-hidden select-none border border-slate-300/20 shadow-sm ${className}`}>
      {/* Blue and Green split block representing the Yonex logo */}
      <div 
        className="h-full px-1.5 flex items-center gap-1 relative overflow-hidden" 
        style={{ 
          background: 'linear-gradient(180deg, #103070 50%, #008744 50%)',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <svg viewBox="0 0 32 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-3 w-6 shrink-0">
          {/* Top flared shapes */}
          <path d="M8,3 L13,11 L7,11 L4,3 Z" fill="#ffffff" />
          <path d="M15,3 L20,11 L14,11 L11,3 Z" fill="#ffffff" />
          {/* Bottom circles */}
          <circle cx="5.5" cy="13.5" r="2.5" fill="#ffffff" />
          <circle cx="12.5" cy="13.5" r="2.5" fill="#ffffff" />
        </svg>
        <span 
          className="text-white font-extrabold tracking-widest text-[8px] font-sans pr-1"
          style={{ 
            fontFamily: 'system-ui, -apple-system, sans-serif',
            transform: 'scale(0.95)'
          }}
        >
          YONEX
        </span>
      </div>
    </div>
  );
}
