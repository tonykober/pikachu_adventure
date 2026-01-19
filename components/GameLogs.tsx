
import React, { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { GameLog, Enemy } from '../types';

interface GameLogsProps {
    logs: GameLog[];
    day: number;
    enemies: Enemy[];
}

export const GameLogs: React.FC<GameLogsProps> = ({ logs, day, enemies }) => {
    const logContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (logContainerRef.current) logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }, [logs]);

    return (
        <>
            <div className="bg-slate-900 border-b border-slate-700 py-0.5 px-1 flex items-center shadow-md shrink-0 relative z-20 min-h-[36px] overflow-hidden whitespace-nowrap">
                {enemies.length > 0 ? (
                    <div className="flex items-center flex-nowrap gap-0.5 w-full justify-center">
                        <span className="text-[12px] font-black text-rose-500 mr-0.5 shrink-0">敵方</span>
                        {enemies.map((e, i) => {
                            const isWeak = e.weakenedTurns > 0;
                            return (
                            <React.Fragment key={e.uid}>
                                {i > 0 && e.hp > 0 && enemies.some((prevE, prevI) => prevI < i && prevE.hp > 0) && <div className="w-0.5 h-4 bg-yellow-400 mx-1 shrink-0 shadow-[0_0_4px_rgba(250,204,21,0.8)]"></div>}
                                {e.hp > 0 && (
                                    <div className="flex items-center gap-0.5 shrink-0">
                                        <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                                            {e.rank === 2 && <span className="text-[11px] mr-1">👑</span>}
                                            <span className="text-[11px] font-black text-slate-500">攻擊</span>
                                            <span className={`text-[13px] font-black leading-none ${isWeak ? 'text-slate-500 line-through' : 'text-rose-400'}`}>{isWeak ? Math.floor(e.atk/2) : e.atk}</span>
                                        </div>
                                        <div className="flex items-center gap-0.5 bg-slate-900 px-1 py-0.5 rounded border border-slate-600 shadow-sm">
                                            <span className="text-[11px] font-black text-slate-500">防禦</span>
                                            <span className={`text-[13px] font-black leading-none ${isWeak ? 'text-slate-500 line-through' : 'text-blue-400'}`}>{isWeak ? Math.floor((e.def||0)/2) : (e.def || 0)}</span>
                                        </div>
                                    </div>
                                )}
                            </React.Fragment>
                        )})}
                    </div>
                ) : (
                    <div className="w-full text-center text-sm font-bold text-slate-500 tracking-widest uppercase animate-pulse py-1">
                        - 正在探索未知的區域 -
                    </div>
                )}
            </div>
            <div className="flex-1 bg-slate-900 p-4 flex flex-col overflow-hidden shadow-inner">
                <div className="flex justify-between items-center mb-2 text-slate-400 font-black text-sm uppercase italic tracking-widest border-b border-slate-800 pb-1">
                    <div className="flex items-center gap-2"><Icon name="ScrollText" size={16} className="text-amber-500" /> Adventure Logs</div>
                    <div className="text-amber-500">Day {day}</div>
                </div>
                <div ref={logContainerRef} className="flex-1 overflow-y-auto pr-1 space-y-1.5 scrollbar-hide relative">
                    {logs.map(log => (
                        <div key={log.id} className={`log-item text-[13px] leading-relaxed font-bold border-l-4 pl-2 ${
                            log.type === 'day_change' ? 'log-day-change border-0 pl-0' :
                            log.type === 'danger' ? 'text-rose-400 border-rose-500' : 
                            log.type === 'success' ? 'text-emerald-400 border-emerald-500' : 
                            log.type === 'special' ? 'text-purple-400 border-purple-500' : 
                            log.type === 'attack' ? 'text-orange-300 border-orange-400' : 
                            log.type === 'hit' ? 'text-red-300 border-red-400' : 
                            'text-slate-400 border-slate-700'
                        }`}>{log.text}</div>
                    ))}
                </div>
            </div>
        </>
    );
};
