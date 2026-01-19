
import React from 'react';

interface IconProps {
    name: string;
    size?: number;
    className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, className = "" }) => {
    const icons: Record<string, React.ReactNode> = {
        Swords: <path d="m14.5 17.5-2.5 2.5-10-10 2.5-2.5m10 10 7 7m-7-7-10-10M5.5 8.5l7 7m-3.5-3.5 10-10 2.5 2.5-10 10-2.5-2.5m10-10-7 7m7-7 10 10" />,
        CrossedSwords: <g><path d="m2 2 20 20"/><path d="m22 2-20 20"/></g>, 
        Box: <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />,
        Sparkles: <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.937A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z" />,
        Coins: <g><circle cx="12" cy="12" r="9" strokeWidth="2" /><circle cx="12" cy="12" r="5" strokeWidth="1" opacity="0.3" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" strokeWidth="2" /></g>,
        Store: <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-1-1.73h-2v4" />,
        Backpack: <path d="M4 20V10a4 4 0 0 1 4-4h8a4 4 0 0 1 4-4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Zm4-14V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
        Sword: <path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6 6M16 16l6 6" />,
        Shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
        Crown: <path d="M2 4 5 12 12 6 19 12 22 4 12 2Z" />,
        ScrollText: <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4M14 2v6h6M8 18h8M8 14h8" />,
        Coffee: <path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />,
        ChevronRight: <path d="m9 18 6-6-6-6" />,
        Zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
        Shirt: <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.62 1.96V10a2 2 0 0 0 2 2h2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8h2a2 2 0 0 0 2-2V5.42a2 2 0 0 0-1.62-1.96Z" />,
        Gem: <path d="M6 3h12l4 6-10 12L2 9z" />,
        Footprints: <path d="M4 16v-2.3a2 2 0 1 1 2-2.9 4.4 4.4 0 0 0-2 3.5v1.7ZM14 4v2.3a2 2 0 1 0 2 2.9 4.4 4.4 0 0 1-2-3.5V4ZM10 12v2.3a2 2 0 1 1 2-2.9 4.4 4.4 0 0 0-2 3.5v1.7Z" />,
        Trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />,
        Settings: <g><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1-1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></g>,
        Hammer: <path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9M17.64 15 22 10.64M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.23V5a2 2 0 0 0-2-2h-3.23c-.82 0-1.62.33-2.22.93L10.03 5.18a2 2 0 0 0 0 2.82L15 13a2 2 0 0 0 2.82 0l1.1-1.1a2 2 0 0 0 0-2.82L15 5" />,
        History: <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M12 7v5l4 2" />,
        LogOut: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
        Save: <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8" />,
        HeartPulse: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />,
        Flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
        Droplet: <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z" />,
        Plus: <path d="M5 12h14M12 5v14" />,
        Minus: <path d="M5 12h14" />,
        Check: <polyline points="20 6 9 17 4 12" />,
        Play: <polygon points="5 3 19 12 5 21 5 3" />,
        PlayCircle: <g><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></g>,
        PauseCircle: <g><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></g>,
        FastForward: <g><polygon points="13 19 22 12 13 5 13 19" /><polygon points="2 19 11 12 2 5 2 19" /></g>,
        Target: <g><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></g>,
        Wind: <path d="M17.7 7.7A2.5 2.5 0 1 1 15.8 12H3 M9.9 19a2.5 2.5 0 1 0 1.9-4.3H3 M20 4a2 2 0 1 1-2 2" />,
        Milk: <g><path d="M8 2h8v4H8z"/><path d="M6 6h12l1 5v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9l1-5z"/><path d="M10 12h4"/><path d="M10 16h4"/></g>,
        ChevronLeft: <path d="m15 18-6-6 6-6" />,
        User: <g><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></g>,
        ArrowUp: <path d="m18 15-6-6-6 6" />,
        ArrowDown: <path d="m6 9 6 6 6-6" />,
        Bot: <path d="M12 8V4H8 M12 8v4h4 M8 12h8v9a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-9 M9 16h1 M14 16h1 M11 11h2" />,
        StopCircle: <g><circle cx="12" cy="12" r="10" /><rect x="9" y="9" width="6" height="6" /></g>,
        Gavel: <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />,
        FileUp: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/></>,
        Trophy: <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z" />,
        Skull: <><path d="M12 12v6"/><path d="m16 20 2-2"/><path d="m6 20 2-2"/><circle cx="12" cy="12" r="10"/><path d="M12 8v.01"/><path d="M9 9v.01"/><path d="M15 9v.01"/></>,
        Download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
        Sliders: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
        Copy: <path d="M4 2h12a2 2 0 0 1 2 2v1h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-1H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v14h12V4H4zm14 4v12H8v1h10V8h-2z" />
    };

    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width={size} 
            height={size} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className={className}
        >
            {icons[name] || <circle cx="12" cy="12" r="10" />}
        </svg>
    );
};
