
import React, { useState } from 'react';
import { Icon } from './Icon';
import { ModalData, PlayerBase } from '../types';
import { CHANGE_LOGS, ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS, POINTS_PER_LEVEL } from '../constants';
import { formatGold } from '../utils/helpers';

interface ModalManagerProps {
    modal: ModalData;
    player: PlayerBase;
    closeModal: () => void;
    setModal: (data: ModalData) => void;
    confirmPurchase: () => void;
    handleStatChange: (stat: 'atk' | 'def' | 'hp', delta: number) => void;
    resetStats: () => void;
    confirmStats: () => void;
    setPlayerBase: React.Dispatch<React.SetStateAction<PlayerBase>>;
    handleCaveDecision: (enter: boolean) => void;
    downloadSaveFile: () => void;
    handleFileImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleLevelUpChoice?: (option: any) => void;
    levelUpOptions?: any[];
    handleCopySaveToClipboard?: () => void;
    handleImportData?: (code: string) => void;
}

export const ModalManager: React.FC<ModalManagerProps> = ({
    modal, player, closeModal, setModal, confirmPurchase, handleStatChange, resetStats, confirmStats,
    setPlayerBase, handleCaveDecision, downloadSaveFile, handleFileImport, handleLevelUpChoice, levelUpOptions,
    handleCopySaveToClipboard, handleImportData
}) => {
    const [expandedCategory, setExpandedCategory] = useState<string | null>('combat');
    const [importCode, setImportCode] = useState('');

    if (modal.type === 'levelup' && levelUpOptions && handleLevelUpChoice) {
        return (
            <div className="absolute inset-0 bg-black/80 z-[60] flex items-center justify-center p-8 backdrop-blur-md">
                <div className="bg-slate-800 w-full rounded-[3rem] p-6 border-8 border-orange-500 flex flex-col items-center shadow-2xl relative">
                    <h3 className="text-2xl font-black text-slate-100 italic mt-6 uppercase">等級提升！</h3>
                    <div className="w-full space-y-3 mt-4">
                        {levelUpOptions.map((opt, i) => (
                            <button key={i} onClick={() => handleLevelUpChoice(opt)} className="w-full bg-slate-700 p-4 rounded-2xl border-2 border-slate-600 text-left hover:border-orange-500 transition-all flex items-center gap-3">
                                <Icon name={opt.icon} size={24} className="text-orange-500" />
                                <div>
                                    <div className="font-black text-slate-200 leading-none">{opt.label}</div>
                                    <div className="text-xs font-bold text-slate-400 leading-none mt-1">{opt.desc}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                    <div className="mt-4 text-sm text-slate-400 font-bold">獲得 {POINTS_PER_LEVEL} 點屬性點，請至背包分配</div>
                </div>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-8 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-800 w-full rounded-[2.5rem] p-6 border-4 border-slate-600 flex flex-col items-center shadow-2xl relative">
                {modal.type === 'buy' ? (
                    (() => {
                        const totalCost = modal.item.price * modal.qty;
                        const canAfford = player.gold >= totalCost;
                        return (
                        <>
                            <div className="flex items-center gap-1.5 bg-slate-900 px-4 py-1.5 rounded-full border border-slate-700 shadow-inner mb-4">
                                <Icon name="Coins" size={16} className="text-amber-500" />
                                <span className="text-sm font-black text-slate-200">{formatGold(player.gold)}</span>
                            </div>

                            <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-amber-500 mb-4 border border-slate-700 shadow-inner"><Icon name={modal.item.icon} size={48} /></div>
                            <h3 className="text-xl font-black text-slate-100 mb-2">{modal.item.name}</h3>
                            <div className="w-full bg-slate-900 rounded-2xl p-4 flex items-center justify-between mb-8 border border-slate-700">
                                <button onClick={() => setModal({...modal, qty: Math.max(1, modal.qty-1)})} className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400"><Icon name="Minus" size={16} /></button>
                                <div className="flex flex-col items-center"><span className="text-2xl font-black text-slate-100">{modal.qty}</span></div>
                                <button onClick={() => setModal({...modal, qty: modal.qty+1})} className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400"><Icon name="Plus" size={16} /></button>
                            </div>
                            <div className="w-full flex gap-3">
                                <button onClick={() => closeModal()} className="flex-1 bg-slate-700 text-slate-300 font-black py-4 rounded-2xl border border-slate-600">取消</button>
                                <button onClick={() => canAfford ? confirmPurchase() : null} disabled={!canAfford} className={`flex-1 font-black py-4 rounded-2xl ${canAfford ? 'btn-poke-yellow' : 'bg-slate-800 text-slate-500'}`}>確認購買 ({totalCost} G)</button>
                            </div>
                        </>
                        );
                    })()
                ) : modal.type === 'stat_allocation' ? (
                    (() => {
                        // Calculate projected stats
                        const diffAtk = modal.tempAllocated.atk - player.allocated.atk;
                        const diffDef = modal.tempAllocated.def - player.allocated.def;
                        const diffHp = (modal.tempAllocated.hp - player.allocated.hp) * 10;
                        const projAtk = (player.atk || 0) + diffAtk;
                        const projDef = (player.def || 0) + diffDef;
                        const projHp = player.maxHp + diffHp;

                        return (
                            <div className="w-full">
                                {/* Projected Stats Display */}
                                <div className="grid grid-cols-3 gap-2 mb-4 w-full">
                                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-700 flex flex-col items-center justify-center shadow-inner min-h-[70px]">
                                        <span className="text-sm font-black text-slate-400 mb-0.5">攻擊力</span>
                                        <span className="text-2xl font-black text-orange-500 leading-none">{projAtk}</span>
                                    </div>
                                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-700 flex flex-col items-center justify-center shadow-inner min-h-[70px]">
                                        <span className="text-sm font-black text-slate-400 mb-0.5">防禦力</span>
                                        <span className="text-2xl font-black text-blue-500 leading-none">{projDef}</span>
                                    </div>
                                    <div className="bg-slate-900 p-2 rounded-xl border border-slate-700 flex flex-col items-center justify-center shadow-inner min-h-[70px]">
                                        <span className="text-sm font-black text-slate-400 mb-0.5">生命值</span>
                                        <span className="text-2xl font-black text-red-500 leading-none">{projHp}</span>
                                    </div>
                                </div>

                                <h3 className="text-2xl font-black text-slate-100 italic mb-4">屬性配點 (剩餘: {modal.tempPoints})</h3>
                                <div className="space-y-4 mb-8">
                                    {['atk', 'def', 'hp'].map(statKey => (
                                        <div key={statKey} className="bg-slate-700 p-2 rounded-2xl flex items-center justify-between border border-slate-600">
                                            <div className="font-black text-slate-200 pl-2 text-lg">{statKey === 'atk' ? '攻擊力' : statKey === 'def' ? '防禦力' : '生命值'} ({modal.tempAllocated[statKey]})</div>
                                            <div className="flex items-center gap-3">
                                                <button onClick={() => handleStatChange(statKey as any, -1)} disabled={modal.tempAllocated[statKey] <= 0} className="w-10 h-10 rounded-lg bg-slate-800 text-slate-300 border border-slate-600 text-xl font-bold flex items-center justify-center">-</button>
                                                <button onClick={() => handleStatChange(statKey as any, 1)} disabled={modal.tempPoints <= 0} className="w-10 h-10 rounded-lg bg-amber-500 text-white border border-amber-600 text-xl font-bold flex items-center justify-center">+</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={resetStats} className="flex-1 bg-rose-600 text-white font-black py-4 rounded-2xl border border-rose-500">重置</button>
                                    <button onClick={confirmStats} className="flex-[2] bg-teal-600 text-white font-black py-4 rounded-2xl border border-teal-500">確認分配</button>
                                </div>
                            </div>
                        );
                    })()
                ) : modal.type === 'profile' ? (
                    <div className="w-full flex flex-col h-[500px]">
                            <div className="flex justify-between items-center mb-4">
                            <h3 className="text-2xl font-black text-slate-100 italic">冒險家檔案</h3>
                            <button onClick={() => closeModal()} className="text-slate-400 font-bold text-xl">✕</button>
                        </div>
                        <div className="flex-1 overflow-y-auto scrollbar-hide space-y-4">
                            {Object.keys(ACHIEVEMENT_CATEGORIES).map(catKey => (
                                <div key={catKey} className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-600">
                                    <button onClick={() => setExpandedCategory(expandedCategory === catKey ? null : catKey)} className="w-full flex items-center justify-between p-3 bg-slate-700">
                                        <span className="font-black text-slate-200">{ACHIEVEMENT_CATEGORIES[catKey]}</span>
                                        <Icon name={expandedCategory === catKey ? "ArrowUp" : "ArrowDown"} size={16} />
                                    </button>
                                    {expandedCategory === catKey && (
                                        <div className="p-3 space-y-2 bg-slate-800/50">
                                            {ACHIEVEMENTS.filter(a => a.category === catKey).map(ach => {
                                                const isUnlocked = player.unlockedTitles.includes(ach.title);
                                                const isEquipped = player.title === ach.title;
                                                return (
                                                    <div key={ach.id} className={`p-3 rounded-xl border-2 flex items-center gap-3 ${isUnlocked ? 'bg-slate-700 border-slate-600' : 'bg-slate-900/50 border-slate-700 opacity-60'}`}>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex flex-col gap-0.5">
                                                                <div className="font-black text-slate-100 text-lg truncate leading-tight">{ach.title}</div>
                                                                <div className="text-sm font-bold text-amber-400 leading-tight">{ach.buffDesc}</div>
                                                            </div>
                                                            <div className="text-xs font-bold text-slate-400 truncate mt-1">{ach.desc}</div>
                                                        </div>
                                                        {isUnlocked ? (
                                                            <button 
                                                                onClick={() => setPlayerBase(p => ({ ...p, title: isEquipped ? '菜鳥冒險家' : ach.title }))} 
                                                                className={`px-3 py-1.5 rounded-lg font-black text-[10px] min-w-[60px] transition-colors border-2 ${
                                                                    isEquipped 
                                                                        ? 'bg-rose-500 text-white border-rose-600 hover:bg-rose-600' 
                                                                        : 'bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-600'
                                                                }`}
                                                            >
                                                                {isEquipped ? '卸下' : '裝備'}
                                                            </button>
                                                        ) : (
                                                            <div className="px-3 py-1.5 rounded-lg font-black text-[10px] min-w-[60px] text-center bg-slate-800 text-slate-500 border-2 border-slate-600">
                                                                未解鎖
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : modal.type === 'confirm' || modal.type === 'gameover' || modal.type === 'exit_confirm' ? (
                    <>
                        <h3 className="text-xl font-black text-slate-100 mb-2">{modal.title}</h3>
                        <p className="text-sm text-slate-300 text-center mb-8 px-2 font-bold">{modal.msg}</p>
                        <div className="w-full flex gap-3">
                            {modal.type !== 'gameover' && <button onClick={() => closeModal()} className="flex-1 bg-slate-700 text-slate-300 font-black py-4 rounded-2xl border border-slate-600">取消</button>}
                            <button onClick={() => { modal.onConfirm(); closeModal(); }} className="flex-1 bg-rose-600 text-white font-black py-4 rounded-2xl border border-rose-500">確認</button>
                        </div>
                    </>
                ) : modal.type === 'day_reward' ? (
                    <div className="w-full flex flex-col items-center">
                        <div className="text-amber-500 mb-2"><Icon name="Trophy" size={48} /></div>
                        <h3 className="text-2xl font-black text-slate-100 mb-1">冒險里程碑</h3>
                        <div className="text-sm text-slate-400 font-bold mb-6">Day {modal.day} 獎勵</div>
                        
                        <div className="w-full grid grid-cols-3 gap-3 mb-8">
                            {modal.rewards.map((r: any, i: number) => (
                                <div key={i} className="bg-slate-900 p-3 rounded-2xl border border-slate-700 flex flex-col items-center text-center gap-2">
                                    <div className="text-amber-400"><Icon name={r.icon} size={32} /></div>
                                    <div>
                                        <div className="text-xs font-black text-slate-200 leading-tight">{r.name}</div>
                                        <div className="text-[10px] text-slate-500 font-bold mt-1">{r.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => closeModal()} className="w-full bg-green-600 text-white font-black py-4 rounded-2xl border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all">領取獎勵</button>
                    </div>
                ) : modal.type === 'cave_confirm' ? (
                    <div className="w-full flex flex-col items-center">
                        <div className="text-purple-400 mb-4 animate-bounce"><Icon name="Wind" size={48} /></div>
                        <h3 className="text-xl font-black text-slate-100 mb-2">發現神秘洞穴</h3>
                        <p className="text-sm text-slate-400 text-center mb-8 font-bold leading-relaxed">洞穴深處傳來奇怪的聲音...<br/>可能藏有寶藏，也可能有危險。<br/>要進去探索嗎？</p>
                        <div className="w-full flex gap-3">
                            <button onClick={() => handleCaveDecision(false)} className="flex-1 bg-slate-700 text-slate-300 font-black py-4 rounded-2xl border border-slate-600">離開</button>
                            <button onClick={() => handleCaveDecision(true)} className="flex-1 bg-purple-600 text-white font-black py-4 rounded-2xl border border-purple-500">進入探索</button>
                        </div>
                    </div>
                ) : modal.type === 'data_transfer' ? (
                    <div className="w-full">
                        <h3 className="text-2xl font-black text-slate-100 italic mb-4">存檔備份與還原</h3>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700">
                                <div className="font-black text-slate-200 mb-2 flex items-center gap-2"><Icon name="Download" size={18} /> 檔案存取</div>
                                <p className="text-xs text-slate-400 mb-3">下載或上傳 .txt 存檔文件。</p>
                                <div className="flex gap-2">
                                    <button onClick={downloadSaveFile} className="flex-1 bg-blue-600 text-white font-black py-2 rounded-xl text-xs hover:bg-blue-500 transition-colors">下載檔案</button>
                                    <label className="flex-1 bg-slate-700 text-slate-300 font-black py-2 rounded-xl text-xs hover:bg-slate-600 transition-colors cursor-pointer flex items-center justify-center">
                                        匯入檔案
                                        <input type="file" accept=".txt" onChange={handleFileImport} className="hidden" />
                                    </label>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="h-px bg-slate-600 flex-1"></div>
                                <span className="text-xs font-bold text-slate-500">OR</span>
                                <div className="h-px bg-slate-600 flex-1"></div>
                            </div>

                            <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700">
                                <div className="font-black text-slate-200 mb-2 flex items-center gap-2"><Icon name="ScrollText" size={18} /> 代碼存取</div>
                                <p className="text-xs text-slate-400 mb-3">複製存檔代碼或貼上代碼以還原。</p>
                                
                                {handleCopySaveToClipboard && (
                                    <button onClick={handleCopySaveToClipboard} className="w-full bg-emerald-600 text-white font-black py-2 rounded-xl text-xs hover:bg-emerald-500 transition-colors mb-4 flex items-center justify-center gap-2">
                                        <Icon name="Copy" size={14} /> 複製目前存檔代碼
                                    </button>
                                )}

                                <textarea 
                                    value={importCode}
                                    onChange={(e) => setImportCode(e.target.value)}
                                    placeholder="在此貼上存檔代碼..."
                                    className="w-full bg-slate-800 text-slate-300 text-xs p-3 rounded-xl border border-slate-600 focus:border-orange-500 outline-none resize-none h-24 mb-2 font-mono"
                                />
                                {handleImportData && (
                                    <button 
                                        onClick={() => handleImportData(importCode)} 
                                        disabled={!importCode.trim()}
                                        className={`w-full font-black py-2 rounded-xl text-xs transition-colors ${!importCode.trim() ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-orange-500 text-white hover:bg-orange-400'}`}
                                    >
                                        載入代碼
                                    </button>
                                )}
                            </div>
                        </div>
                        <button onClick={() => closeModal()} className="w-full mt-4 bg-slate-700 text-slate-300 font-black py-3 rounded-2xl border border-slate-600">關閉</button>
                    </div>
                ) : (
                    <div className="w-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black text-slate-100 italic">修改日誌</h3>
                            <button onClick={() => closeModal()} className="text-slate-400 font-bold text-xl">✕</button>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto space-y-6 scrollbar-hide">
                            {CHANGE_LOGS.map((log, i) => (
                                <div key={i} className="border-l-4 border-slate-700 pl-4">
                                    <div className="font-black text-slate-200 mb-2">{log.ver}</div>
                                    <ul className="space-y-1">
                                        {log.changes.map((c, ci) => <li key={ci} className="text-xs text-slate-300 font-bold">• {c}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
