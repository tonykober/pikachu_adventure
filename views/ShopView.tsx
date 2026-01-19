
import React from 'react';
import { Icon } from '../components/Icon';
import { formatGold } from '../utils/helpers';
import { SHOP_ITEMS } from '../constants';
import { PlayerBase, ShopItem, ModalData } from '../types';

interface ShopViewProps {
    player: PlayerBase;
    setView: (view: any) => void;
    showModal: (data: ModalData) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({ player, setView, showModal }) => {
    return (
        <div className="absolute inset-0 bg-slate-800 z-40 flex flex-col p-6 pt-12 animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black italic text-slate-100 flex items-center gap-2"><Icon name="Store" size={28} className="text-orange-500" /> 皮卡丘商店</h2>
                <div className="flex items-center gap-1 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700 shadow-inner"><Icon name="Coins" size={14} className="text-amber-500" /><span className="text-sm font-black text-slate-200">{formatGold(player.gold)}</span></div>
                <button onClick={() => setView('adventure')} className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-black habby-shadow text-slate-400 ml-2 hover:bg-rose-500 hover:text-white transition-colors border border-slate-600">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide pb-6">
                <div className="grid grid-cols-2 gap-2">
                    {SHOP_ITEMS.map(item => {
                        const canAfford = player.gold >= item.price;
                        return (
                            <div key={item.id} className="poke-panel rounded-2xl p-2 border-2 flex flex-col items-center gap-1.5 habby-shadow text-center">
                                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center shadow-inner border border-slate-600 shrink-0"><Icon name={item.icon} size={20} className="text-amber-500" /></div>
                                <div className="flex-1 w-full flex flex-col justify-center">
                                    <div className="font-black text-slate-100 text-sm leading-tight truncate">{item.name}</div>
                                    <div className="text-[11px] font-bold text-slate-400 mt-0.5 line-clamp-2">{item.desc}</div>
                                </div>
                                <button onClick={() => canAfford ? showModal({ type: 'buy', item, qty: 1 }) : null} disabled={!canAfford} className={`w-full px-2 py-1.5 rounded-lg font-black flex items-center justify-center gap-1 transition-all h-8 ${canAfford ? 'bg-orange-500 text-white active:scale-95' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                                    <Icon name="Coins" size={14} /> <span>{item.price}</span>
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
