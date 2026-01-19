
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from './Icon';
import { formatGold } from '../utils/helpers';
import { PlayerBase, ModalData } from '../types';
import { VERSION } from '../constants';

interface HeaderProps {
    player: PlayerBase;
    isAutoAttack: boolean;
    autoSave: boolean;
    setAutoSave: (val: boolean) => void;
    setView: (view: 'menu' | 'adventure' | 'inventory' | 'shop') => void;
    showModal: (modal: ModalData) => void;
    saveGame: () => void;
    setNewItems: (items: string[]) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
    player, isAutoAttack, autoSave, setAutoSave, setView, showModal, saveGame, setNewItems 
}) => {
    const [showSettingsMenu, setShowSettingsMenu] = useState(false);
    const settingsMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showSettingsMenu && settingsMenuRef.current && !settingsMenuRef.current.contains(event.target as Node)) {
                setShowSettingsMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSettingsMenu]);

    return (
        <div className="bg-slate-900 px-3 pt-6 pb-3 border-b-4 border-slate-700 flex justify-between items-end z-30 shrink-0 relative shadow-lg min-h-[80px]">
            <div className="flex items-center gap-2" onClick={() => showModal({ type: 'profile' })}>
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center habby-shadow text-2xl border-2 border-slate-600 overflow-hidden cursor-pointer active:scale-95 transition-transform hover:border-slate-400">
                    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" className="w-8 h-8 object-contain scale-x-[-1]" alt="Pikachu" />
                </div>
                
                <div className="flex flex-col justify-center h-full pt-1">
                    <div className="text-sm font-black text-orange-400 leading-none mb-1 truncate max-w-[140px] tracking-wide filter drop-shadow-sm">{player.title}</div>
                    <div className="flex items-center gap-2">
                            <div className="text-xs font-black text-slate-300 italic uppercase leading-none">Lv.{player.level}</div>
                            <div className="w-20 h-1.5 bg-slate-800 rounded-full border border-slate-600 overflow-hidden shadow-inner"><div className="h-full bg-orange-500 transition-all duration-300" style={{width: `${(player.exp/player.maxExp)*100}%`}}></div></div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 relative">
                <div className="flex items-center gap-1 bg-slate-800 px-2.5 py-1.5 rounded-full habby-shadow text-xs font-black border border-slate-600 text-slate-200 mr-1"><Icon name="Coins" size={14} className="text-amber-500" /> {formatGold(player.gold)}</div>
                <button 
                    onClick={() => setView('shop')} 
                    disabled={isAutoAttack} 
                    className={`h-10 px-3 rounded-xl flex items-center justify-center habby-btn-shadow transition-all gap-1.5 ${isAutoAttack ? 'bg-slate-700 opacity-50 cursor-not-allowed border-2 border-slate-600' : 'btn-poke-yellow active:scale-90'}`}
                >
                    <Icon name="Store" size={18} className="text-white" /><span className="text-sm font-black text-white leading-none mt-0.5">商店</span>
                </button>
                <div className="relative" ref={settingsMenuRef}>
                    <button 
                        onClick={() => setShowSettingsMenu(!showSettingsMenu)} 
                        className="w-10 h-10 rounded-xl flex items-center justify-center habby-btn-shadow active:scale-90 transition-all btn-poke-blue"
                    >
                        <Icon name="Settings" size={20} />
                    </button>
                    {showSettingsMenu && (
                        <div className="absolute top-full right-0 mt-3 w-max bg-slate-800 rounded-xl border-2 border-slate-600 shadow-2xl flex flex-col p-1.5 z-50 animate-in slide-in-from-top-2 duration-200">
                            <div className="px-3 py-2 flex items-center justify-between gap-3 border-b border-slate-700">
                                <span className="text-xs font-bold text-slate-300">戰鬥前自動存檔</span>
                                <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${autoSave ? 'bg-green-500' : 'bg-slate-600'}`} onClick={() => setAutoSave(!autoSave)}>
                                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${autoSave ? 'left-[22px]' : 'left-0.5'}`}></div>
                                </div>
                            </div>
                            <button onClick={() => { showModal({ type: 'log' }); setShowSettingsMenu(false); }} className="flex items-center gap-2 px-3 py-2.5 hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition-colors whitespace-nowrap">
                                <Icon name="History" size={14} /> 修改日誌 ({VERSION})
                            </button>
                            <div className="h-px bg-slate-700 my-1"></div>
                            <button onClick={() => saveGame()} className="flex items-center gap-2 px-3 py-3 hover:bg-slate-700 rounded-lg text-sm font-black text-teal-400 hover:bg-teal-900/30 transition-colors whitespace-nowrap">
                                <Icon name="Save" size={18} /> 儲存進度
                            </button>
                            <button onClick={() => { 
                                showModal({ 
                                    type: 'exit_confirm', 
                                    title: '結束冒險', 
                                    msg: '要結束目前的冒險並回到主選單嗎？未儲存的進度將會遺失。', 
                                    onConfirm: () => { setView('menu'); setNewItems([]); } 
                                });
                                setShowSettingsMenu(false);
                            }} className="flex items-center gap-2 px-3 py-3 hover:bg-slate-700 rounded-lg text-sm font-black text-rose-400 hover:bg-rose-900/30 transition-colors whitespace-nowrap">
                                <Icon name="LogOut" size={18} /> 結束遊戲
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
