
import React from 'react';
import { PlayerBase } from '../types';

interface StatusPanelProps {
    player: PlayerBase;
    playerDoubleStrikeTurns: number;
    playerBlessedTurns: number;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ player, playerDoubleStrikeTurns, playerBlessedTurns }) => {
    return (
        <div className="bg-slate-900 border-b border-slate-700 py-0.5 px-1 flex items-center shadow-inner shrink-0 relative z-20 gap-0.5 overflow-x-auto scrollbar-hide min-h-[30px] flex-nowrap whitespace-nowrap">
            <span className="text-[12px] font-black text-amber-500 mr-0.5 shrink-0">我方</span>
            {playerDoubleStrikeTurns > 0 && <span className="text-[11px] bg-blue-500 text-white px-1 py-0.5 rounded font-black animate-pulse whitespace-nowrap shadow-sm border border-blue-400 mr-0.5">⚔️ x2</span>}
            {playerBlessedTurns > 0 && <span className="text-[11px] bg-purple-500 text-white px-1 py-0.5 rounded font-black animate-pulse whitespace-nowrap shadow-sm border border-purple-400 mr-0.5">🔥 祝福 ({playerBlessedTurns})</span>}
            <div className="flex items-center gap-0.5">
                <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                    <span className="text-[11px] font-black text-slate-500">攻擊</span>
                    <span className="text-[13px] font-black text-orange-500 leading-none">{player.atk}</span>
                </div>
                <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                    <span className="text-[11px] font-black text-slate-500">防禦</span>
                    <span className="text-[13px] font-black text-blue-500 leading-none">{player.def}</span>
                </div>
                <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                    <span className="text-[11px] font-black text-slate-500">生命</span>
                    <span className="text-[13px] font-black text-red-500 leading-none">{player.maxHp}</span>
                </div>
                <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                    <span className="text-[11px] font-black text-slate-500">暴擊</span>
                    <span className="text-[13px] font-black text-purple-400 leading-none">{(player.crit*100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                    <span className="text-[11px] font-black text-slate-500">閃避</span>
                    <span className="text-[13px] font-black text-teal-400 leading-none">{(player.evade*100).toFixed(0)}%</span>
                </div>
            </div>
        </div>
    );
};
