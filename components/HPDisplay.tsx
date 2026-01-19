
import React from 'react';

interface HPDisplayProps {
    current: number;
    max: number;
}

export const HPDisplay: React.FC<HPDisplayProps> = ({ current, max }) => (
    <div className="bg-black/40 px-1.5 py-0.5 rounded-lg mt-1 border border-white/20 shadow-md flex items-center justify-center gap-0.5 min-w-[50px]">
         <span className="text-[10px] font-black text-white leading-none">{current}</span>
         <span className="text-[10px] font-black text-white leading-none">/</span>
         <span className="text-[10px] font-black text-amber-400 leading-none">{max}</span>
    </div>
);
