
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from './Icon';
import { GameState, PlayerBase } from '../types';

interface ControlPanelProps {
    gameState: GameState;
    needsResume: boolean;
    combatStep: number;
    playerAction: 'idle' | 'attacking';
    turnLock: boolean;
    isAutoAttack: boolean;
    isAutoAdventure: boolean;
    setIsAutoAttack: (val: boolean) => void;
    setIsAutoAdventure: (val: boolean) => void;
    handlePlayerAttack: () => void;
    handleRun: () => void;
    handleNextStep: () => void;
    setView: (view: 'menu' | 'adventure' | 'inventory' | 'shop') => void;
    setInventoryTab: (tab: string) => void;
    playerBase: PlayerBase;
    usePotion: (type: string) => void;
    setAutoPotionEnabled: (val: boolean) => void;
    autoPotionEnabled: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    gameState, needsResume, combatStep, playerAction, turnLock, isAutoAttack, isAutoAdventure,
    setIsAutoAttack, setIsAutoAdventure, handlePlayerAttack, handleRun, handleNextStep,
    setView, setInventoryTab, playerBase, usePotion, setAutoPotionEnabled, autoPotionEnabled
}) => {
    const [showPotionMenu, setShowPotionMenu] = useState(false);
    const potionMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showPotionMenu && potionMenuRef.current && !potionMenuRef.current.contains(event.target as Node)) {
                setShowPotionMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showPotionMenu]);

    // Derived disabled states for better readability and consistent UI logic
    const isInventoryDisabled = isAutoAttack;
    const isAttackDisabled = combatStep !== 0 || playerAction !== 'idle' || turnLock || isAutoAttack;
    const isRunDisabled = combatStep !== 0 || turnLock || isAutoAttack;
    const isForwardDisabled = gameState !== 'idle' || needsResume || isAutoAdventure;
    const isAutoAdvDisabled = needsResume || (gameState !== 'idle' && gameState !== 'walking');

    return (
        <div className="p-4 bg-slate-800 border-t-2 border-slate-700 shrink-0">
            <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                    <button 
                        onClick={() => { setView('inventory'); setInventoryTab('All'); }} 
                        disabled={isInventoryDisabled} 
                        className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center habby-btn-shadow transition-all shrink-0 ${isInventoryDisabled ? 'bg-slate-700 opacity-50 cursor-not-allowed border-2 border-slate-600' : 'btn-poke-blue active:scale-90'}`}
                    >
                        <Icon name="Backpack" size={28} className="text-white" /><span className="text-[11px] font-black text-white uppercase mt-0.5">背包</span>
                    </button>
                    <div className="relative w-16 h-16 shrink-0" ref={potionMenuRef}>
                        {showPotionMenu && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 poke-panel p-2 rounded-2xl habby-shadow border-2 flex flex-col gap-2 popup-menu z-50 min-w-[150px] shadow-2xl">
                                    <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-700 w-full transition-colors relative group">
                                        <button onClick={() => usePotion('heal')} disabled={playerBase.potions <= 0} className="flex-1 flex items-center gap-3 disabled:opacity-50 text-left">
                                            <div className="relative shrink-0">
                                                <Icon name="Coffee" size={24} className="text-red-500" />
                                                <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-slate-600">{playerBase.potions}</div>
                                            </div>
                                            <span className="text-sm font-black text-slate-300">生命藥水</span>
                                        </button>
                                        <div className="flex flex-col items-center gap-1 pl-2 border-l border-slate-600" onClick={(e) => e.stopPropagation()}>
                                            <span className="text-[9px] font-bold text-slate-400 leading-none">自動</span>
                                            <div 
                                                onClick={() => setAutoPotionEnabled(!autoPotionEnabled)}
                                                className={`w-8 h-4 rounded-full relative cursor-pointer transition-colors ${autoPotionEnabled ? 'bg-green-500' : 'bg-slate-600'}`}
                                            >
                                                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform shadow-sm ${autoPotionEnabled ? 'left-[18px]' : 'left-0.5'}`}></div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <button onClick={() => usePotion('paralyze')} disabled={playerBase.paralyzePotions <= 0} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed w-full text-left transition-colors">
                                        <div className="relative shrink-0">
                                            <Icon name="Zap" size={24} className="text-yellow-500" />
                                            <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-slate-600">{playerBase.paralyzePotions}</div>
                                        </div>
                                        <span className="text-sm font-black text-slate-300">麻痺藥水</span>
                                    </button>
                                    <button onClick={() => usePotion('double')} disabled={playerBase.doublePotions <= 0} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed w-full text-left transition-colors">
                                        <div className="relative shrink-0">
                                            <Icon name="Swords" size={24} className="text-blue-500" />
                                            <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-slate-600">{playerBase.doublePotions}</div>
                                        </div>
                                        <span className="text-sm font-black text-slate-300">連擊藥水</span>
                                    </button>
                                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 border-b-2 border-r-2 border-slate-700 rotate-45"></div>
                            </div>
                        )}
                        <button onClick={() => setShowPotionMenu(!showPotionMenu)} className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center habby-btn-shadow transition-all relative btn-poke-green active:scale-90`}>
                            <Icon name="Coffee" size={28} className="text-white" />
                            <span className="text-[11px] font-black text-white uppercase mt-0.5">藥水</span>
                            <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border border-slate-600 z-10 shadow-sm">{playerBase.potions + playerBase.paralyzePotions + playerBase.doublePotions}</div>
                        </button>
                    </div>
                    {gameState === 'combat' && !needsResume ? (
                        <div className="flex-1 flex gap-2 min-w-0">
                            <button 
                                onClick={handlePlayerAttack} 
                                disabled={isAttackDisabled} 
                                className={`flex-[2] rounded-2xl font-black text-sm habby-btn-shadow transition-all border-2 flex flex-col items-center justify-center gap-0.5 shadow-lg ${isAttackDisabled ? 'bg-slate-600 text-slate-300 border-slate-500 opacity-50 cursor-not-allowed' : 'bg-gradient-to-b from-red-500 to-red-600 text-white border-red-700 active:scale-95'}`}
                            >
                                <Icon name="Sword" size={20} /> 
                                <span>攻擊</span>
                            </button>
                            <button 
                                onClick={() => setIsAutoAttack(!isAutoAttack)} 
                                className={`flex-[2] rounded-2xl font-black text-xs habby-btn-shadow transition-all border-2 flex flex-col items-center justify-center gap-0.5 active:scale-95 ${isAutoAttack ? 'bg-amber-500 text-white border-amber-600' : 'bg-sky-600 text-white border-sky-500 hover:bg-sky-500'}`}
                            >
                                <Icon name={isAutoAttack ? "PauseCircle" : "PlayCircle"} size={20} /> 
                                <span>{isAutoAttack ? '停止' : '自動攻擊'}</span>
                            </button>
                            <button 
                                onClick={handleRun} 
                                disabled={isRunDisabled} 
                                className={`flex-[1] rounded-2xl font-black text-xs habby-btn-shadow transition-all border-2 flex flex-col items-center justify-center gap-0.5 ${isRunDisabled ? 'bg-slate-600 text-slate-300 border-slate-500 opacity-50 cursor-not-allowed' : 'bg-indigo-500 text-white border-indigo-600 hover:bg-indigo-400 active:scale-95'}`}
                            >
                                <Icon name="Wind" size={20} /> 
                                <span>逃跑</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex-1 flex gap-2 min-w-0">
                            <button 
                                onClick={handleNextStep} 
                                disabled={isForwardDisabled} 
                                className={`flex-[2] h-16 rounded-2xl text-white font-black text-xl tracking-widest habby-btn-shadow transition-all ${isForwardDisabled ? 'bg-slate-600 opacity-50 cursor-not-allowed border-2 border-slate-500' : 'bg-gradient-to-b from-yellow-400 to-orange-500 border-2 border-orange-600 active:scale-95'}`}
                            >
                                {gameState === 'walking' ? '前進中...' : needsResume ? '暫停中' : '前進'}
                            </button>
                            <button 
                                onClick={() => setIsAutoAdventure(!isAutoAdventure)} 
                                disabled={isAutoAdvDisabled}
                                className={`flex-[1.5] h-16 rounded-2xl font-black text-sm habby-btn-shadow transition-all border-2 flex flex-col items-center justify-center gap-0.5 ${isAutoAdvDisabled ? 'bg-slate-700 text-slate-300 border-slate-600 opacity-50 cursor-not-allowed' : (isAutoAdventure ? 'bg-amber-500 text-white border-amber-600 active:scale-95' : 'bg-sky-600 text-white border-sky-500 hover:bg-sky-500 active:scale-95')}`}
                            >
                                <Icon name={isAutoAdventure ? "StopCircle" : "FastForward"} size={20} />
                                <span>{isAutoAdventure ? '停止' : '自動前進'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
