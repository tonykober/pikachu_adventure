
import React from 'react';
import { Icon } from '../components/Icon';
import { Item, PlayerBase, Slot } from '../types';
import { getRarityColor, formatGold, getExpReq, getFodderExp, getEffectDesc, getItemStats } from '../utils/helpers';

interface InventoryViewProps {
    inventory: Item[];
    equipped: Record<string, Item | null>;
    player: PlayerBase;
    upgradeTarget: Item | null;
    fodderIds: string[];
    newItems: string[];
    inventoryTab: string;
    highlightedSlot: string | null;
    setUpgradeTarget: (item: Item | null) => void;
    setFodderIds: (ids: string[]) => void;
    setInventoryTab: (tab: string) => void;
    setView: (view: any) => void;
    setNewItems: (items: string[]) => void;
    handleItemClick: (item: Item | null, source: 'inventory' | 'equipped') => void;
    handleQuickUpgrade: (e: React.MouseEvent, item: Item) => void;
    handleQuickSell: (e: React.MouseEvent, item: Item) => void;
    executeUpgrade: () => void;
    toggleFodder: (uid: string) => void;
    showModal: (data: any) => void;
    playerBase: PlayerBase;
    filteredInventory: Item[];
}

// Internal component for stat display logic
const ItemStatsDisplay: React.FC<{ item: Item; equippedItem: Item | null; isEquippedContext: boolean }> = ({ item, equippedItem, isEquippedContext }) => {
    const stats = getItemStats(item);
    const equippedStats = equippedItem ? getItemStats(equippedItem) : { atk: 0, def: 0, hp: 0, evade: 0 };

    const renderStat = (label: string, val: number, comparedVal: number) => {
        if (val <= 0) return null;
        let colorClass = "text-slate-400"; // Default Gray (Equal)

        if (isEquippedContext) {
            colorClass = "text-orange-400"; // Always Orange if currently equipped
        } else {
            if (!equippedItem) {
                colorClass = "text-green-400"; // Better (because slot is empty)
            } else if (val > comparedVal) {
                colorClass = "text-green-400"; // Better
            } else if (val < comparedVal) {
                colorClass = "text-rose-400"; // Worse
            }
        }

        return (
            <div className={`text-[11px] font-black ${colorClass} whitespace-nowrap`}>
                {label}+{val}
            </div>
        );
    };

    return (
        <div className="flex flex-col items-center w-full mt-1">
            <div className="flex flex-wrap gap-x-1.5 justify-center leading-none mb-0.5">
                {renderStat("ATK", stats.atk, equippedStats.atk)}
                {renderStat("DEF", stats.def, equippedStats.def)}
                {renderStat("HP", stats.hp, equippedStats.hp)}
            </div>
            {item.effects && item.effects.length > 0 && (
                <div className="flex flex-wrap gap-x-1 justify-center leading-none mt-0.5">
                    {item.effects.map((e, idx) => (
                        <span key={idx} className="text-[10px] font-black text-purple-300 whitespace-nowrap">
                            [{e.name}]
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export const InventoryView: React.FC<InventoryViewProps> = ({
    inventory, equipped, player, upgradeTarget, fodderIds, newItems, inventoryTab, highlightedSlot,
    setUpgradeTarget, setFodderIds, setInventoryTab, setView, setNewItems, handleItemClick,
    handleQuickUpgrade, handleQuickSell, executeUpgrade, toggleFodder, showModal, playerBase, filteredInventory
}) => {
    return (
        <div className="absolute inset-0 bg-slate-800 z-40 flex flex-col p-6 pt-12 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black italic text-slate-100 flex items-center gap-2 tracking-tighter">
                    <Icon name={upgradeTarget ? "Hammer" : "Backpack"} size={28} className="text-orange-500" /> 
                    {upgradeTarget ? '裝備強化' : '裝備與背包'}
                </h2>
                
                {upgradeTarget && (
                    <div className="flex items-center gap-1 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700 shadow-inner">
                        <Icon name="Coins" size={14} className="text-amber-500" />
                        <span className="text-sm font-black text-slate-200">{formatGold(player.gold)}</span>
                    </div>
                )}

                <button 
                    onClick={() => { 
                        if(upgradeTarget){ 
                            const targetSlot = upgradeTarget.slot;
                            setUpgradeTarget(null); 
                            setFodderIds([]); 
                            const slotTabMap: any = {
                                'weapon': 'Weapon', 'head': 'Head', 'body': 'Body',
                                'ring': 'Ring', 'trinket': 'Trinket', 'shoes': 'Shoes'
                            };
                            setInventoryTab(slotTabMap[targetSlot] || 'All');
                        } else { 
                            setView('adventure'); 
                            setNewItems([]); 
                        } 
                    }} 
                    className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-black habby-shadow text-slate-300 hover:bg-rose-500 hover:text-white transition-colors border border-slate-600"
                >
                    ✕
                </button>
            </div>
            {upgradeTarget ? (
                <div className="poke-panel rounded-2xl p-3 habby-shadow border-2 mb-2 shrink-0 animate-in slide-in-from-top duration-300">
                        <div className="flex items-center gap-3 mb-2">
                        <div className={`w-14 h-14 rounded-xl bg-slate-800 border-2 flex items-center justify-center relative shrink-0 ${upgradeTarget.rarity === 'Legendary' ? 'border-amber-400 bg-amber-900/30' : 'border-slate-600'}`}>
                                <Icon name={upgradeTarget.icon} size={28} className={getRarityColor(upgradeTarget.rarity)} />
                                <div className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow border border-slate-600">Lv.{upgradeTarget.level}</div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline">
                                <div className={`font-black truncate flex items-center gap-1 text-sm ${getRarityColor(upgradeTarget.rarity)}`}>
                                    {upgradeTarget.name}
                                    <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-1.5 rounded uppercase border border-slate-600">{upgradeTarget.slot}</span>
                                </div>
                                {(() => {
                                        const totalFodderExp = inventory.filter(i => fodderIds.includes(i.uid)).reduce((acc, i) => acc + getFodderExp(i, upgradeTarget.slot), 0);
                                        let tempExp = upgradeTarget.exp + totalFodderExp;
                                        let tempLvl = upgradeTarget.level;
                                        while(tempExp >= getExpReq(tempLvl)) { tempExp -= getExpReq(tempLvl); tempLvl++; }
                                        return tempLvl > upgradeTarget.level ? <span className="text-xs font-black text-green-400 ml-1">⮕ Lv.{tempLvl}</span> : null;
                                })()}
                            </div>
                            <div className="text-xs font-bold text-slate-400 mt-1 leading-tight space-y-0.5">
                                {upgradeTarget.effects && upgradeTarget.effects.length > 0 ? (
                                    upgradeTarget.effects.map((eff, i) => (
                                        <div key={i} className={eff.color}>
                                            {eff.name}：{getEffectDesc(eff, upgradeTarget.level || 1)}
                                        </div>
                                    ))
                                ) : <span className="opacity-50">無特殊屬性</span>}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                            <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-600 relative">
                            <div className="h-full bg-orange-500 transition-all duration-300 absolute top-0 left-0 z-10" style={{width: `${(upgradeTarget.exp / getExpReq(upgradeTarget.level)) * 100}%`}}></div>
                            <div className="h-full bg-green-500 transition-all duration-300 absolute top-0 left-0 z-0" 
                                style={{width: `${Math.min(100, ((upgradeTarget.exp + inventory.filter(i => fodderIds.includes(i.uid)).reduce((acc, i) => acc + getFodderExp(i, upgradeTarget.slot), 0)) / getExpReq(upgradeTarget.level)) * 100)}%`}}>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setFodderIds([])} disabled={fodderIds.length === 0} className="px-4 py-2 bg-slate-700 text-slate-300 font-black rounded-lg text-xs hover:bg-slate-600 transition-colors border border-slate-600">取消全部</button>
                        <button onClick={executeUpgrade} disabled={fodderIds.length===0} className={`flex-1 py-2 font-black rounded-lg text-xs flex items-center justify-center gap-1 transition-all border border-transparent ${fodderIds.length>0 ? 'btn-poke-yellow' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                            <Icon name="Hammer" size={14} /> 
                            {fodderIds.length > 0 ? `確認強化 (消耗 ${fodderIds.length * 80} G)` : '選擇祭品'}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-2 mb-4 shrink-0">
                    {['weapon', 'head', 'body', 'ring', 'trinket', 'shoes'].map(slot => (
                        <button key={slot} onClick={() => handleItemClick(equipped[slot] || null, 'equipped')} disabled={!equipped[slot] && !!upgradeTarget} 
                            className={`min-h-[110px] rounded-2xl border-2 flex flex-col items-center justify-center habby-shadow relative overflow-hidden transition-all group p-1 ${equipped[slot] ? (equipped[slot]?.rarity === 'Legendary' ? 'bg-amber-950 border-amber-500' : 'bg-slate-800 border-amber-600') : 'poke-panel'} ${highlightedSlot === slot ? 'equip-highlight-red' : (inventoryTab !== 'All' && inventoryTab.toLowerCase() === slot ? 'active-slot-anim border-green-500 z-10' : '')}`}>
                            {equipped[slot] ? (
                                <>
                                    <div onClick={(e) => handleQuickUpgrade(e, equipped[slot] as Item)} className="absolute top-1 left-1 bg-orange-500 text-white w-7 h-7 rounded-lg flex items-center justify-center shadow-md z-20"><Icon name="Hammer" size={16} /></div>
                                    <Icon name={equipped[slot]?.icon || ""} size={24} className={`${getRarityColor(equipped[slot]?.rarity || 'Common')} mb-0.5`} />
                                    <div className={`text-[13px] font-black uppercase leading-none w-full truncate text-center ${getRarityColor(equipped[slot]?.rarity || 'Common')} mb-1`}>Lv.{equipped[slot]?.level||1} {equipped[slot]?.name}</div>
                                    <ItemStatsDisplay 
                                        item={equipped[slot] as Item} 
                                        equippedItem={equipped[slot]} 
                                        isEquippedContext={true} 
                                    />
                                </>
                            ) : (
                                <>
                                    <Icon name={slot === 'weapon' ? 'Sword' : slot === 'head' ? 'Crown' : slot === 'body' ? 'Shirt' : slot === 'ring' ? 'Gem' : slot === 'trinket' ? 'Zap' : 'Footprints'} size={24} className="text-slate-600" />
                                    <div className="text-[10px] font-black uppercase text-slate-500 mt-1">{slot}</div>
                                </>
                            )}
                        </button>
                    ))}
                </div>
            )}
            <div className="flex gap-1 mb-2 shrink-0 overflow-x-auto pb-1 scrollbar-hide">
                {['All', 'Weapon', 'Head', 'Body', 'Ring', 'Trinket', 'Shoes'].map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setInventoryTab(tab)} 
                        className={`px-3 py-1.5 rounded-full text-[10px] font-black transition-all ${inventoryTab === tab ? 'bg-orange-500 text-white habby-shadow' : 'bg-slate-700 text-slate-400 border border-slate-600'}`}
                    >
                        {tab === 'All' ? '全部' : tab === 'Weapon' ? '武器' : tab === 'Head' ? '頭部' : tab === 'Body' ? '身體' : tab === 'Shoes' ? '鞋子' : tab === 'Ring' ? '戒指' : '護符'}
                    </button>
                ))}
            </div>
            <div className="flex-1 overflow-y-auto mb-2 pr-1 scrollbar-hide">
                <div className="grid grid-cols-3 gap-2">
                    {filteredInventory.map(item => {
                        const isSelected = fodderIds.includes(item.uid);
                        const isNew = newItems.includes(item.uid);
                        return (
                        <div key={item.uid} onClick={() => handleItemClick(item, 'inventory')} className={`min-h-[110px] rounded-2xl border-2 flex flex-col items-center justify-center habby-shadow relative overflow-hidden transition-all poke-panel cursor-pointer group p-1 ${isSelected ? 'border-orange-500 ring-2 ring-orange-900 scale-95' : (item.rarity === 'Legendary' ? 'border-amber-400 bg-amber-950/30' : 'border-slate-600 bg-slate-800/50')} ${isNew ? 'new-item-anim border-red-500 z-20' : ''}`}>
                            {!upgradeTarget && (
                                <>
                                    <div onClick={(e) => handleQuickUpgrade(e, item)} className="absolute top-1 left-1 bg-orange-500 text-white w-7 h-7 rounded-lg flex items-center justify-center shadow-md z-20"><Icon name="Hammer" size={16} /></div>
                                    <div onClick={(e) => handleQuickSell(e, item)} className="absolute top-1 right-1 bg-rose-500 text-white w-7 h-7 rounded-lg flex items-center justify-center shadow-md z-20"><Icon name="Trash" size={16} /></div>
                                </>
                            )}
                            {isNew && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[8px] font-black px-2 py-0.5 rounded-b-md shadow-md z-30 animate-pulse border-b border-x border-red-800 leading-none tracking-wider pointer-events-none">
                                    NEW
                                </div>
                            )}
                            {isSelected && <div className="absolute inset-0 bg-slate-900/90 z-10 flex items-center justify-center"><Icon name="Check" className="text-green-500" size={24} /></div>}
                            <Icon name={item.icon} size={24} className={`${getRarityColor(item.rarity)} mb-0.5`} />
                            <div className={`text-[13px] font-black leading-none text-center px-0.5 truncate w-full ${getRarityColor(item.rarity)} mb-1`}>Lv.{item.level||1} {item.name}</div>
                            <ItemStatsDisplay 
                                item={item} 
                                equippedItem={equipped[item.slot]} 
                                isEquippedContext={false} 
                            />
                        </div>
                    )})}
                </div>
            </div>
            {!upgradeTarget && (
                <div className="poke-panel px-3 py-4 rounded-[1.5rem] shadow-inner border-2 shrink-0 flex items-center gap-2">
                    <button onClick={() => showModal({ type: 'stat_allocation', tempAllocated: { ...playerBase.allocated }, tempPoints: playerBase.statPoints })} className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center habby-btn-shadow border border-amber-600 active:scale-95 transition-all text-white shrink-0 group">
                        <Icon name="Sliders" size={24} />
                    </button>
                    <div className="flex-1 grid grid-cols-5 gap-1 text-center min-w-0">
                        <div><div className="text-[12px] font-black text-slate-500 uppercase whitespace-nowrap">總攻擊</div><div className="text-xl font-black text-orange-500 tracking-tighter leading-none whitespace-nowrap">{player.atk}</div></div>
                        <div><div className="text-[12px] font-black text-slate-500 uppercase whitespace-nowrap">總防禦</div><div className="text-xl font-black text-blue-500 tracking-tighter leading-none whitespace-nowrap">{player.def}</div></div>
                        <div><div className="text-[12px] font-black text-slate-500 uppercase whitespace-nowrap">總生命</div><div className="text-xl font-black text-red-500 tracking-tighter leading-none whitespace-nowrap">{player.maxHp}</div></div>
                        <div><div className="text-[12px] font-black text-slate-500 uppercase whitespace-nowrap">暴擊率</div><div className="text-xl font-black text-purple-400 tracking-tighter leading-none whitespace-nowrap">{Math.round(player.crit*100)}%</div></div>
                        <div><div className="text-[12px] font-black text-slate-500 uppercase whitespace-nowrap">閃避率</div><div className="text-xl font-black text-teal-400 tracking-tighter leading-none whitespace-nowrap">{Math.round(player.evade*100)}%</div></div>
                    </div>
                </div>
            )}
        </div>
    );
};
