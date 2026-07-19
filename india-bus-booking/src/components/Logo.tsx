import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'icon' | 'header';
  size?: number | string;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'full',
  size
}) => {
  const widthHeightStyle = size ? { width: size, height: size } : {};

  // 1. Icon-only variant (New sleek bus with speed lines, wheels, and ground shadow)
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 400 240"
        className={`${className} overflow-visible`}
        style={widthHeightStyle}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g id="bus-and-swoosh" className="transition-transform duration-300 hover:scale-[1.02]">
          {/* Ground Shadow */}
          <path d="M 75,198 C 140,195 240,203 335,204 C 240,207 140,201 75,198 Z" fill="#0C2340" />

          {/* Orange Speed Lines */}
          <path d="M 80,114 C 110,113 140,111 175,108 C 140,115 110,117 80,114 Z" fill="#F97316" />
          <path d="M 63,129 C 90,128 120,126 150,123 C 120,130 90,132 63,129 Z" fill="#F97316" />
          <path d="M 48,144 C 75,143 105,141 130,138 C 105,145 75,147 48,144 Z" fill="#F97316" />

          {/* Green Dynamic Swoop & Body Stripe */}
          <path
            d="M 35,182 
               C 90,178 140,172 200,166 
               C 250,161 300,161 326,167 
               L 324,173 
               C 298,167 248,167 198,172 
               C 138,178 88,185 35,182 
               Z"
            fill="#16A34A"
          />

          {/* Bus Outer White Body */}
          <path
            d="M 115,178 
               C 115,160 116,138 120,132 
               C 123,127 135,123 155,119 
               C 185,113 245,107 290,111 
               C 310,113 325,118 335,126 
               C 342,132 344,142 344,158 
               C 344,172 340,186 332,194 
               C 328,198 318,200 305,200
               L 115,188 Z"
            fill="white"
            stroke="#0C2340"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Side Window Pane */}
          <path
            d="M 125,136 
               L 280,121 
               C 285,121 288,124 288,130 
               L 284,154 
               C 284,157 280,159 275,159 
               L 125,162 
               Z"
            fill="#0C2340"
          />

          {/* Side Window Pillars */}
          <line x1="165" y1="131" x2="165" y2="161" stroke="white" strokeWidth="1.2" opacity="0.3" />
          <line x1="205" y1="127" x2="205" y2="160" stroke="white" strokeWidth="1.2" opacity="0.3" />
          <line x1="245" y1="124" x2="245" y2="157" stroke="white" strokeWidth="1.2" opacity="0.3" />

          {/* Front Windshield */}
          <path
            d="M 292,121 
               C 298,121 318,125 328,131 
               C 334,135 336,141 336,151 
               C 336,163 332,172 328,176 
               C 324,180 316,177 308,173 
               C 296,167 292,152 292,135 
               Z"
            fill="#0C2340"
          />

          {/* Mirror Horns */}
          <path
            d="M 292,121 C 288,110 278,112 280,122"
            stroke="#0C2340"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 328,131 C 336,118 348,120 346,134"
            stroke="#0C2340"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Front Headlights & Details */}
          <path d="M 302,181 Q 310,182 311,176" stroke="#0C2340" strokeWidth="3" strokeLinecap="round" />
          <path d="M 324,184 Q 332,185 334,178" stroke="#0C2340" strokeWidth="3" strokeLinecap="round" />
          <line x1="314" y1="192" x2="324" y2="192" stroke="#0C2340" strokeWidth="2.5" strokeLinecap="round" />

          {/* Wheels */}
          {/* Rear Wheel */}
          <circle cx="152" cy="192" r="11" fill="#0C2340" />
          <circle cx="152" cy="192" r="4.5" fill="white" />
          {/* Front Wheel */}
          <circle cx="262" cy="198" r="11" fill="#0C2340" />
          <circle cx="262" cy="198" r="4.5" fill="white" />
        </g>
      </svg>
    );
  }

  // 2. Header variant: Optimized for horizontal topbars
  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-xs border border-slate-200 p-0.5 shrink-0 overflow-hidden">
          <svg
            viewBox="0 0 400 320"
            className="w-full h-full object-contain"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Ground Shadow */}
            <path d="M 75,198 C 140,195 240,203 335,204 C 240,207 140,201 75,198 Z" fill="#0C2340" />

            {/* Orange Speed Lines */}
            <path d="M 80,114 C 110,113 140,111 175,108 C 140,115 110,117 80,114 Z" fill="#F97316" />
            <path d="M 63,129 C 90,128 120,126 150,123 C 120,130 90,132 63,129 Z" fill="#F97316" />
            <path d="M 48,144 C 75,143 105,141 130,138 C 105,145 75,147 48,144 Z" fill="#F97316" />

            {/* Green Dynamic Swoop & Body Stripe */}
            <path
              d="M 35,182 
                 C 90,178 140,172 200,166 
                 C 250,161 300,161 326,167 
                 L 324,173 
                 C 298,167 248,167 198,172 
                 C 138,178 88,185 35,182 
                 Z"
              fill="#16A34A"
            />

            {/* Bus Outer White Body */}
            <path
              d="M 115,178 
                 C 115,160 116,138 120,132 
                 C 123,127 135,123 155,119 
                 C 185,113 245,107 290,111 
                 C 310,113 325,118 335,126 
                 C 342,132 344,142 344,158 
                 C 344,172 340,186 332,194 
                 C 328,198 318,200 305,200
                 L 115,188 Z"
              fill="white"
              stroke="#0C2340"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Side Window Pane */}
            <path
              d="M 125,136 
                 L 280,121 
                 C 285,121 288,124 288,130 
                 L 284,154 
                 C 284,157 280,159 275,159 
                 L 125,162 
                 Z"
              fill="#0C2340"
            />

            {/* Front Windshield */}
            <path
              d="M 292,121 
                 C 298,121 318,125 328,131 
                 C 334,135 336,141 336,151 
                 C 336,163 332,172 328,176 
                 C 324,180 316,177 308,173 
                 C 296,167 292,152 292,135 
                 Z"
              fill="#0C2340"
            />

            {/* Mirror Horns */}
            <path
              d="M 292,121 C 288,110 278,112 280,122"
              stroke="#0C2340"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 328,131 C 336,118 348,120 346,134"
              stroke="#0C2340"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Wheels */}
            <circle cx="152" cy="192" r="11" fill="#0C2340" />
            <circle cx="152" cy="192" r="4.5" fill="white" />
            <circle cx="262" cy="198" r="11" fill="#0C2340" />
            <circle cx="262" cy="198" r="4.5" fill="white" />
          </svg>
        </div>
        <div className="flex flex-col text-left">
          <span className="text-xl font-black tracking-tight leading-none font-display flex items-center select-none">
            <span className="text-[#0C2340]">India</span>
            <span className="text-[#F97316]">One</span>
            <span className="text-[#0C2340]">Bus</span>
          </span>
          <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-widest font-mono mt-0.5">
            Where India Travels Together
          </span>
        </div>
      </div>
    );
  }

  // 3. Compact Wordmark + Logo badge
  if (variant === 'compact') {
    return (
      <div className={`flex flex-col items-center text-center p-4 bg-white border border-slate-100 rounded-none shadow-xs ${className}`} style={widthHeightStyle}>
        <div className="w-24 h-20 mb-2 relative">
          <svg
            viewBox="0 0 400 240"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Ground Shadow */}
            <path d="M 75,198 C 140,195 240,203 335,204 C 240,207 140,201 75,198 Z" fill="#0C2340" />

            {/* Orange Speed Lines */}
            <path d="M 80,114 C 110,113 140,111 175,108 C 140,115 110,117 80,114 Z" fill="#F97316" />
            <path d="M 63,129 C 90,128 120,126 150,123 C 120,130 90,132 63,129 Z" fill="#F97316" />
            <path d="M 48,144 C 75,143 105,141 130,138 C 105,145 75,147 48,144 Z" fill="#F97316" />

            {/* Green Dynamic Swoop & Body Stripe */}
            <path
              d="M 35,182 
                 C 90,178 140,172 200,166 
                 C 250,161 300,161 326,167 
                 L 324,173 
                 C 298,167 248,167 198,172 
                 C 138,178 88,185 35,182 
                 Z"
              fill="#16A34A"
            />

            {/* Bus Outer White Body */}
            <path
              d="M 115,178 
                 C 115,160 116,138 120,132 
                 C 123,127 135,123 155,119 
                 C 185,113 245,107 290,111 
                 C 310,113 325,118 335,126 
                 C 342,132 344,142 344,158 
                 C 344,172 340,186 332,194 
                 C 328,198 318,200 305,200
                 L 115,188 Z"
              fill="white"
              stroke="#0C2340"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Side Window Pane */}
            <path
              d="M 125,136 
                 L 280,121 
                 C 285,121 288,124 288,130 
                 L 284,154 
                 C 284,157 280,159 275,159 
                 L 125,162 
                 Z"
              fill="#0C2340"
            />

            {/* Front Windshield */}
            <path
              d="M 292,121 
                 C 298,121 318,125 328,131 
                 C 334,135 336,141 336,151 
                 C 336,163 332,172 328,176 
                 C 324,180 316,177 308,173 
                 C 296,167 292,152 292,135 
                 Z"
              fill="#0C2340"
            />

            {/* Mirror Horns */}
            <path
              d="M 292,121 C 288,110 278,112 280,122"
              stroke="#0C2340"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 328,131 C 336,118 348,120 346,134"
              stroke="#0C2340"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Wheels */}
            <circle cx="152" cy="192" r="11" fill="#0C2340" />
            <circle cx="152" cy="192" r="4.5" fill="white" />
            <circle cx="262" cy="198" r="11" fill="#0C2340" />
            <circle cx="262" cy="198" r="4.5" fill="white" />
          </svg>
        </div>
        <h2 className="text-xl font-black tracking-tight leading-none font-display">
          <span className="text-[#0C2340]">India</span>
          <span className="text-[#F97316]">One</span>
          <span className="text-[#0C2340]">Bus</span>
        </h2>
        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest font-mono mt-1.5">
          WHERE INDIA TRAVELS TOGETHER
        </p>
      </div>
    );
  }

  // 4. Default FULL circular emblem variant - Exact layout, colors, and design of the newly uploaded brand logo!
  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center rounded-full bg-white shadow-md border border-slate-200 overflow-hidden ${className}`}
      style={{
        width: size || '320px',
        height: size || '320px',
        ...widthHeightStyle
      }}
    >
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Exact circular border matching the uploaded brand logo */}
        <circle cx="200" cy="200" r="195" stroke="#0C2340" strokeWidth="2.5" />

        {/* Dynamic Bus Drawing Area */}
        <g id="sleek-bus-group" transform="translate(10, 10)">
          {/* Ground Shadow */}
          <path d="M 65,198 C 130,195 230,203 325,204 C 230,207 130,201 65,198 Z" fill="#0C2340" />

          {/* Orange Motion Trails */}
          <path d="M 70,114 C 100,113 130,111 165,108 C 130,115 100,117 70,114 Z" fill="#F97316" />
          <path d="M 53,129 C 80,128 110,126 140,123 C 110,130 80,132 53,129 Z" fill="#F97316" />
          <path d="M 38,144 C 65,143 95,141 120,138 C 95,145 65,147 38,144 Z" fill="#F97316" />

          {/* Green Dynamic Swoop & Body Stripe */}
          <path
            d="M 25,182 
               C 80,178 130,172 190,166 
               C 240,161 290,161 316,167 
               L 314,173 
               C 288,167 238,167 188,172 
               C 128,178 78,185 25,182 
               Z"
            fill="#16A34A"
          />

          {/* Bus Outer White Body */}
          <path
            d="M 105,178 
               C 105,160 106,138 110,132 
               C 113,127 125,123 145,119 
               C 175,113 235,107 280,111 
               C 300,113 315,118 325,126 
               C 332,132 334,142 334,158 
               C 334,172 330,186 322,194 
               C 318,198 308,200 295,200
               L 105,188 Z"
            fill="white"
            stroke="#0C2340"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Side Window Pane */}
          <path
            d="M 115,136 
               L 270,121 
               C 275,121 278,124 278,130 
               L 274,154 
               C 274,157 270,159 265,159 
               L 115,162 
               Z"
            fill="#0C2340"
          />

          {/* Side Window Pillars */}
          <line x1="155" y1="131" x2="155" y2="161" stroke="white" strokeWidth="1.2" opacity="0.3" />
          <line x1="195" y1="127" x2="195" y2="160" stroke="white" strokeWidth="1.2" opacity="0.3" />
          <line x1="235" y1="124" x2="235" y2="157" stroke="white" strokeWidth="1.2" opacity="0.3" />

          {/* Front Windshield */}
          <path
            d="M 282,121 
               C 288,121 308,125 318,131 
               C 324,135 326,141 326,151 
               C 326,163 322,172 318,176 
               C 314,180 306,177 298,173 
               C 286,167 282,152 282,135 
               Z"
            fill="#0C2340"
          />

          {/* Mirror Horns */}
          <path
            d="M 282,121 C 278,110 268,112 270,122"
            stroke="#0C2340"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M 318,131 C 326,118 338,120 336,134"
            stroke="#0C2340"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Front Headlights & Details */}
          <path d="M 292,181 Q 300,182 301,176" stroke="#0C2340" strokeWidth="3" strokeLinecap="round" />
          <path d="M 314,184 Q 322,185 324,178" stroke="#0C2340" strokeWidth="3" strokeLinecap="round" />
          <line x1="304" y1="192" x2="314" y2="192" stroke="#0C2340" strokeWidth="2.5" strokeLinecap="round" />

          {/* Wheels */}
          {/* Rear Wheel */}
          <circle cx="142" cy="192" r="11" fill="#0C2340" />
          <circle cx="142" cy="192" r="4.5" fill="white" />
          {/* Front Wheel */}
          <circle cx="252" cy="198" r="11" fill="#0C2340" />
          <circle cx="252" cy="198" r="4.5" fill="white" />
        </g>

        {/* Wordmark: IndiaOneBus */}
        <g id="wordmark" transform="translate(0, 15)">
          <text
            x="200"
            y="250"
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="-1.5"
          >
            <tspan fill="#0C2340">India</tspan>
            <tspan fill="#F97316">One</tspan>
            <tspan fill="#0C2340">Bus</tspan>
          </text>
        </g>

        {/* Tagline & Accent Lines: WHERE INDIA TRAVELS TOGETHER */}
        {/* Double lines left */}
        <line x1="35" y1="298" x2="72" y2="298" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="35" y1="304" x2="72" y2="304" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />

        {/* Tagline Text */}
        <text
          x="200"
          y="304"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="11.5"
          letterSpacing="0.8"
          fill="#0C2340"
        >
          WHERE INDIA TRAVELS TOGETHER
        </text>

        {/* Double lines right */}
        <line x1="328" y1="298" x2="365" y2="298" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="328" y1="304" x2="365" y2="304" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
