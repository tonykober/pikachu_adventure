
import React from 'react';
import { Icon } from './Icon';
import { CHANGE_LOGS, VERSION } from '../constants';

interface GameMenuProps {
    hasSave: boolean;
    onLoad: () => void;
    onReset: () => void;
    onDeleteSave: (e: React.MouseEvent) => void;
    onBackupRestore: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ hasSave, onLoad, onReset, onDeleteSave, onBackupRestore }) => {
    return (
        <div className="flex flex-col h-full bg-slate-700 p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
            <div className="flex-1 flex flex-col items-center justify-center z-10 pb-72" style={{ transform: 'translateY(15px)' }}>
                <div className="flex flex-col items-center">
                    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" className="w-40 h-40 mb-2 floating-wrapper object-contain drop-shadow-xl" alt="Pikachu" />
                    <h1 className="text-4xl font-black text-slate-100 mb-1 text-center tracking-tighter">PIKACHU<br/><span className="text-orange-500">ADVENTURE</span></h1>
                    <div className="text-sm font-bold text-slate-300 uppercase tracking-[0.3em] mb-8">Roguelike Edition</div>
                </div>
                <div className="w-full max-sm flex flex-col gap-3 px-4">
                    <div className="flex gap-3">
                        {hasSave && (
                            <div className="flex-1 relative">
                                <button onClick={onLoad} className="w-full btn-poke-blue font-black text-lg py-3 rounded-2xl habby-shadow active:scale-95 transition-all flex flex-col items-center justify-center gap-0.5">
                                    <Icon name="Save" size={24} /> 接續進度
                                </button>
                                <button onClick={onDeleteSave} className="absolute -top-2 -right-2 bg-rose-500 text-white p-2 rounded-full shadow-md hover:bg-rose-600 transition-colors z-20 border border-slate-600">
                                    <Icon name="Trash" size={14} />
                                </button>
                            </div>
                        )}
                        <button onClick={onReset} className={`flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white border-2 border-red-700 font-black text-lg py-3 rounded-2xl habby-btn-shadow active:scale-95 transition-all flex flex-col items-center justify-center gap-0.5 ${!hasSave ? 'w-full' : ''}`}>
                            <Icon name="Sword" size={24} /> 新的冒險
                        </button>
                    </div>
                    <button onClick={onBackupRestore} className="w-full bg-slate-600 text-slate-300 font-black py-3 rounded-2xl habby-shadow active:scale-95 transition-all flex items-center justify-center gap-2 border border-slate-500 hover:bg-slate-500 hover:text-white">
                        <Icon name="FileUp" size={20} /> 存檔備份 / 還原
                    </button>
                </div>
            </div>
            
            <div className="z-10 bg-slate-800 rounded-3xl border-2 border-slate-600 backdrop-blur-md h-[34%] absolute bottom-6 left-5 right-5 flex flex-col shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center px-5 py-3 bg-slate-800 border-b border-slate-700 shrink-0 relative z-30 shadow-md">
                    <div className="text-sm font-black text-slate-300 uppercase tracking-wider">PATCH NOTES</div>
                    <div className="text-xs font-bold bg-slate-900 text-slate-200 px-2 py-0.5 rounded-full border border-slate-700">{VERSION}</div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide bg-slate-800 relative z-10">
                    {CHANGE_LOGS.slice(0, 5).map((log, i) => (
                        <div key={i} className={`${i === 0 ? 'bg-slate-900/80 -mx-2 px-3 py-3 rounded-xl border border-slate-700/80 shadow-sm' : ''}`}>
                            <div className={`text-xs font-black ${i === 0 ? 'text-green-400' : 'text-slate-300'} mb-1.5 flex justify-between items-center`}>
                                {log.ver}
                                {i === 0 && <span className="text-[9px] bg-green-500 text-slate-900 px-1.5 rounded uppercase font-bold animate-pulse">New</span>}
                            </div>
                            <ul className="list-disc list-inside text-[11px] text-slate-400 font-bold space-y-1.5">
                                {log.changes.map((c, ci) => <li key={ci} className="leading-snug pl-1">{c}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
