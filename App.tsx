
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  PlayerBase, GameState, Enemy, Item,
  Achievement, DamageLog, GameLog, ModalData, Slot
} from './types';
import { 
  ENEMIES_DATA, ITEM_POOL, ACHIEVEMENTS,
  SLOT_MAP, SHOP_ITEMS, BACKGROUNDS, POINTS_PER_LEVEL
} from './constants';
import { 
  generateId, formatGold, getExpReq, 
  getItemStats, generateScaledItem, getFodderExp, 
  safeLocalStorage, sleep, getEffectChance, getRarityColor
} from './utils/helpers';
import { Icon } from './components/Icon';

// Modular Component Imports
import { GameMenu } from './components/GameMenu';
import { Header } from './components/Header';
import { StatusPanel } from './components/StatusPanel';
import { AdventureScene } from './components/AdventureScene';
import { GameLogs } from './components/GameLogs';
import { ControlPanel } from './components/ControlPanel';
import { InventoryView } from './views/InventoryView';
import { ShopView } from './views/ShopView';
import { ModalManager } from './components/ModalManager';

export const App: React.FC = () => {
    const [scale, setScale] = useState(1);
    const [view, setView] = useState<'menu' | 'adventure' | 'inventory' | 'shop'>('menu');
    const [inventoryTab, setInventoryTab] = useState<string>('All');
    const [day, setDay] = useState(1); // Initialize day to 1
    const [stepProgress, setStepProgress] = useState(0); // 0, 1, 2. Resets to 0 on day change.
    const [hasSave, setHasSave] = useState(false);
    const [bgMode, setBgMode] = useState(BACKGROUNDS[0]);
    
    // Player State
    const [playerBase, setPlayerBase] = useState<PlayerBase>({
        level: 1,
        initialStats: { atk: 10, def: 2, hp: 100 },
        allocated: { atk: 0, def: 0, hp: 0 },
        statPoints: 0,
        hp: 100, maxHp: 100,
        gold: 1000,
        exp: 0, maxExp: 100, crit: 0.05, evade: 0.05,
        potions: 0, paralyzePotions: 0, doublePotions: 0,
        stats: { kills: 0, totalGold: 0, upgrades: 0, maxDay: 0 },
        unlockedTitles: ['菜鳥冒險家'],
        title: '菜鳥冒險家',
        nextBattleBlessing: false
    });

    // Inventory State
    const [inventory, setInventory] = useState<Item[]>([
        { ...ITEM_POOL[0], uid: 'init_01', level: 1, exp: 0 } as Item,
        { ...ITEM_POOL[4], uid: 'init_02', level: 1, exp: 0 } as Item
    ]);
    const [equipped, setEquipped] = useState<Record<string, Item | null>>({
        weapon: null, head: null, body: null, trinket: null, ring: null, shoes: null
    });
    const [newItems, setNewItems] = useState<string[]>([]);
    const [upgradeTarget, setUpgradeTarget] = useState<Item | null>(null);
    const [fodderIds, setFodderIds] = useState<string[]>([]);
    const [highlightedSlot, setHighlightedSlot] = useState<string | null>(null);
    
    // Combat State
    const [gameState, setGameState] = useState<GameState>('idle');
    const [enemies, setEnemies] = useState<Enemy[]>([]);
    const [combatStep, setCombatStep] = useState(0);
    const [damages, setDamages] = useState<DamageLog[]>([]);
    const [logs, setLogs] = useState<GameLog[]>([]);
    const [playerAction, setPlayerAction] = useState<'idle' | 'attacking'>('idle');
    const [activeEnemyUid, setActiveEnemyUid] = useState<string | null>(null);
    const [turnLock, setTurnLock] = useState(false);
    
    // Automation
    const [isAutoAttack, setIsAutoAttack] = useState(false);
    const [isAutoAdventure, setIsAutoAdventure] = useState(false);
    const [autoPotionEnabled, setAutoPotionEnabled] = useState(false);
    const [autoSave, setAutoSave] = useState(false);
    const [lastAutoSaveId, setLastAutoSaveId] = useState<string | null>(null);
    const [potionCooldown, setPotionCooldown] = useState(false);
    const [hasWarnedNoPotion, setHasWarnedNoPotion] = useState(false);
    
    // Adventure Variables
    const [lastEvent, setLastEvent] = useState<string | null>(null);
    const [nonBattleCount, setNonBattleCount] = useState(0);
    const [turnCount, setTurnCount] = useState(1);
    const [playerBlessedTurns, setPlayerBlessedTurns] = useState(0);
    const [playerDoubleStrikeTurns, setPlayerDoubleStrikeTurns] = useState(0);
    const [needsResume, setNeedsResume] = useState(false);

    // UI States
    const [modal, setModal] = useState<ModalData | null>(null);
    const [modalQueue, setModalQueue] = useState<ModalData[]>([]);
    const [toast, setToast] = useState<any>(null);
    const [levelUpOptions, setLevelUpOptions] = useState<any[]>([]);

    const interactionLock = useRef(false);
    const turnProcessing = useRef(false);
    const victoryProcessing = useRef(false);

    // Modal Queue Handler
    useEffect(() => {
        if (!modal && modalQueue.length > 0) {
            const nextModal = modalQueue[0];
            setModal(nextModal);
            setModalQueue(prev => prev.slice(1));
        }
    }, [modal, modalQueue]);

    const showModal = (newModalData: ModalData) => {
        setModalQueue(prev => [...prev, newModalData]);
    };
    const closeModal = () => setModal(null);

    // Save check
    useEffect(() => {
        const save = safeLocalStorage.getItem('pikachu_save');
        if (save) setHasSave(true);
    }, []);

    // Derived Player Stats
    const player = useMemo(() => {
        const baseAtk = (playerBase.initialStats?.atk || 10) + (playerBase.allocated?.atk || 0);
        const baseDef = (playerBase.initialStats?.def || 2) + (playerBase.allocated?.def || 0);
        const baseMaxHp = (playerBase.initialStats?.hp || 100) + ((playerBase.allocated?.hp || 0) * 10); 

        let bonusAtk = 0, bonusDef = 0, bonusMaxHp = 0;
        let bonusCrit = 0, bonusEvade = 0;
        (Object.values(equipped) as (Item | null)[]).forEach(item => {
            if (item) {
                const stats = getItemStats(item);
                bonusAtk += stats.atk;
                bonusDef += stats.def;
                bonusMaxHp += stats.hp;
                if (item.evade) bonusEvade += item.evade;
                if (item.effects) {
                    item.effects.forEach(e => {
                        if (e.type === 'crit_burst') bonusCrit += (e.val || 0);
                        if (e.type === 'evade_phantom') bonusEvade += (e.val || 0);
                    });
                }
            }
        });

        const currentTitleObj = ACHIEVEMENTS.find(a => a.title === playerBase.title);
        if (currentTitleObj && currentTitleObj.buff) {
            if (currentTitleObj.buff.atk) bonusAtk += currentTitleObj.buff.atk;
            if (currentTitleObj.buff.def) bonusDef += currentTitleObj.buff.def;
            if (currentTitleObj.buff.hp) bonusMaxHp += currentTitleObj.buff.hp;
            if (currentTitleObj.buff.crit) bonusCrit += currentTitleObj.buff.crit;
            if (currentTitleObj.buff.evade) bonusEvade += currentTitleObj.buff.evade;
        }

        let finalAtk = baseAtk + bonusAtk;
        let finalDef = baseDef + bonusDef;

        if (gameState === 'combat' && playerBlessedTurns > 0) {
            finalAtk *= 2;
            finalDef *= 2;
        }
        
        const totalMaxHp = baseMaxHp + bonusMaxHp;

        return {
            ...playerBase,
            atk: finalAtk,
            def: finalDef,
            maxHp: totalMaxHp,
            hp: Math.min(playerBase.hp, totalMaxHp),
            crit: playerBase.crit + bonusCrit,
            evade: playerBase.evade + bonusEvade
        };
    }, [playerBase, equipped, gameState, playerBlessedTurns]);

    const getScore = (item: Item) => {
        const stats = getItemStats(item);
        let score = stats.atk + stats.def + (stats.hp / 5);
        if (item.effects && item.effects.length > 0) score += item.effects.length * 50; 
        if (item.rarity === 'Legendary') score += 200;
        return score;
    };

    const filteredInventory = useMemo(() => {
        return inventory.filter(item => {
            if (upgradeTarget) {
                if (item.uid === upgradeTarget.uid) return false;
                const isEquipped = (Object.values(equipped) as (Item | null)[]).some(e => e && e.uid === item.uid);
                if (isEquipped) return false;
            }
            if (inventoryTab === 'All') return true;
            return item.slot === inventoryTab.toLowerCase();
        }).sort((a, b) => getScore(b) - getScore(a)); 
    }, [inventory, inventoryTab, upgradeTarget, equipped]);

    useEffect(() => {
        const updateScale = () => {
            const baseW = 400, baseH = 711;
            setScale(Math.min(window.innerWidth / baseW, window.innerHeight / baseH, 1.2) * 0.95);
        };
        window.addEventListener('resize', updateScale);
        updateScale();
        return () => window.removeEventListener('resize', updateScale);
    }, []);

    // Automation Effects
    useEffect(() => {
        if (isAutoAttack && gameState === 'combat' && combatStep === 0 && !turnLock && !interactionLock.current && !needsResume && !modal && enemies.length > 0) {
             const t = setTimeout(() => {
                 handlePlayerAttack();
             }, 800); 
             return () => clearTimeout(t);
        }
    }, [isAutoAttack, gameState, combatStep, turnLock, needsResume, modal, enemies]);

    useEffect(() => {
        if (isAutoAdventure && gameState === 'idle' && !needsResume && !modal && !interactionLock.current) {
             const t = setTimeout(() => {
                 handleNextStep();
             }, 500); 
             return () => clearTimeout(t);
        }
    }, [isAutoAdventure, gameState, needsResume, modal, interactionLock.current]);

    useEffect(() => {
        if (gameState === 'combat' && autoPotionEnabled && player.hp > 0 && player.hp < player.maxHp * 0.4) {
            if (potionCooldown) return;

            if (playerBase.potions > 0) {
                 const healAmount = Math.floor(player.maxHp * 0.5);
                 setPlayerBase(p => ({
                    ...p,
                    hp: Math.min(player.maxHp, p.hp + healAmount),
                    potions: p.potions - 1
                }));
                setPotionCooldown(true);
                setTimeout(() => setPotionCooldown(false), 1000);
                addDamage(healAmount, 'player', false, true);
                addLog(`🩹 自動喝水！恢復了 ${healAmount} 生命！`, "success");
            } else {
                if (!hasWarnedNoPotion) {
                    setToast({ text: "生命藥水不足！", icon: "Skull", duration: 1000 }); 
                    setTimeout(() => setToast(null), 1000);
                    setHasWarnedNoPotion(true);
                }
            }
        }
    }, [player.hp, gameState, autoPotionEnabled, playerBase.potions, potionCooldown, hasWarnedNoPotion, player.maxHp]);

    useEffect(() => {
        if (!isAutoAttack) {
            setHasWarnedNoPotion(false);
        }
    }, [isAutoAttack]);

    // Auto Save Effect
    useEffect(() => {
        if (autoSave && gameState === 'combat' && enemies.length > 0 && enemies[0].uid !== lastAutoSaveId) {
             setLastAutoSaveId(enemies[0].uid);
             saveGame(undefined, true);
             addLog("💾 自動存檔完成", "system");
        }
    }, [gameState, enemies, autoSave]);

    // Achievement Check
    useEffect(() => {
        setPlayerBase(prev => {
            const currentStats = prev.stats || { kills: 0, totalGold: 0, upgrades: 0, maxDay: 0 };
            const nextTitles = [...(prev.unlockedTitles || [])];
            let hasNewTitle = false;
            let newestTitle = '';

            const checkAchievement = (ach: Achievement) => {
                if (nextTitles.includes(ach.title)) return;
                let currentVal = 0;
                if (ach.category === 'combat') currentVal = currentStats.kills || 0;
                if (ach.category === 'adventure') currentVal = day;
                if (ach.category === 'wealth') currentVal = currentStats.totalGold || 0;
                if (ach.category === 'growth') currentVal = currentStats.upgrades || 0;

                if (currentVal >= ach.target) {
                    nextTitles.push(ach.title);
                    hasNewTitle = true;
                    newestTitle = ach.title;
                }
            };

            ACHIEVEMENTS.forEach(checkAchievement);

            if (hasNewTitle) {
                 setTimeout(() => showObtainedToast(`獲得稱號: ${newestTitle}`, "Trophy"), 1000);
                 return { ...prev, unlockedTitles: nextTitles };
            }
            return prev;
        });
    }, [day, playerBase.stats, playerBase.gold]);

    const addLog = (text: string | React.ReactNode, type = "info") => {
        setLogs(prev => [...prev, { id: generateId(), text, type }].slice(-50));
    };

    const addDamage = (val: number, side: 'player' | 'enemy', isCrit = false, isMiss = false, targetUid?: string | null) => {
        const id = generateId();
        setDamages(prev => [...prev, { id, val, side, isCrit, isMiss, targetUid }]);
        setTimeout(() => setDamages(prev => prev.filter(d => d.id !== id)), 800);
    };

    const showObtainedToast = (text: string, icon: string) => {
        setToast({ text, icon });
        setTimeout(() => setToast(null), 1800);
    };

    const resetGame = () => {
        setDay(1); // Reset day to 1
        setStepProgress(0); // Reset step progress
        setPlayerBase({ 
            level: 1, 
            initialStats: { atk: 10, def: 2, hp: 100 },
            allocated: { atk: 0, def: 0, hp: 0 },
            statPoints: 0,
            hp: 100, maxHp: 100,
            gold: 1000, 
            exp: 0, maxExp: 100, crit: 0.05, evade: 0.05, 
            potions: 0, paralyzePotions: 0, doublePotions: 0,
            stats: { kills: 0, totalGold: 0, upgrades: 0, maxDay: 0 },
            unlockedTitles: ['菜鳥冒險家'],
            title: '菜鳥冒險家',
            nextBattleBlessing: false
        });
        setInventory([{ ...ITEM_POOL[0], uid: 'init_01', level: 1, exp: 0 } as Item, { ...ITEM_POOL[4], uid: 'init_02', level: 1, exp: 0 } as Item]);
        setEquipped({ weapon: null, head: null, body: null, trinket: null, ring: null, shoes: null });
        setNewItems([]);
        setGameState('idle');
        setNeedsResume(false);
        setEnemies([]);
        setLogs([{ id: '0', text: "皮卡丘冒險重新開始！祝你好運。", type: "system" }]);
        setBgMode(BACKGROUNDS[0]); 
        setView('adventure');
        setModal(null); 
        setModalQueue([]);
        setUpgradeTarget(null);
        setPlayerDoubleStrikeTurns(0);
        setPlayerBlessedTurns(0);
        setPlayerAction('idle');
        setActiveEnemyUid(null);
        setLastEvent(null); 
        setTurnCount(1); 
        setNonBattleCount(0);
        interactionLock.current = false;
        victoryProcessing.current = false;
        setTurnLock(false);
        setIsAutoAttack(false);
        setIsAutoAdventure(false); 
        setHighlightedSlot(null);
        setLastAutoSaveId(null);
        setAutoPotionEnabled(false);
        setHasWarnedNoPotion(false);
    };

    const getSaveObject = () => {
         const safeLogs = logs.filter(l => typeof l.text === 'string').slice(-20);
         return { 
            playerBase, inventory, equipped, day, logs: safeLogs, bgMode,
            gameState,
            enemies,
            needsResume,
            turnCount,
            playerBlessedTurns,
            autoSave, 
            autoPotionEnabled, 
            nonBattleCount,
            stepProgress // Save progress
        };
    };

    const saveGame = (onSuccess?: () => void, silent = false) => {
        const saveData = getSaveObject();
        if (safeLocalStorage.setItem('pikachu_save', JSON.stringify(saveData))) {
            setHasSave(true);
            if (!silent) showObtainedToast("進度已儲存", "Save");
            if (onSuccess && typeof onSuccess === 'function') onSuccess();
            else if (view === 'menu') closeModal();
        } else {
            if (!silent) alert("存檔失敗：瀏覽器限制了儲存功能。");
        }
    };

    const loadGame = () => {
        try {
            const json = safeLocalStorage.getItem('pikachu_save');
            if (json) {
                const saveData = JSON.parse(json);
                if (saveData) {
                    let loadedPlayerBase = { ...saveData.playerBase };
                    if (!loadedPlayerBase.initialStats || !loadedPlayerBase.allocated) {
                        const level = loadedPlayerBase.level || 1;
                        loadedPlayerBase.initialStats = { atk: 10, def: 2, hp: 100 };
                        loadedPlayerBase.allocated = { atk: 0, def: 0, hp: 0 };
                        loadedPlayerBase.statPoints = (level - 1) * POINTS_PER_LEVEL;
                        addLog("⚠️ 系統升級：屬性點數已重置，請重新分配！", "special");
                    }

                    if (saveData.playerBase) {
                        setPlayerBase(prev => ({
                            ...prev,
                            ...loadedPlayerBase,
                            paralyzePotions: loadedPlayerBase.paralyzePotions || loadedPlayerBase.stunPotions || 0,
                            doublePotions: loadedPlayerBase.doublePotions || 0,
                            stats: { kills: 0, totalGold: 0, upgrades: 0, maxDay: 0, ...loadedPlayerBase.stats },
                            unlockedTitles: loadedPlayerBase.unlockedTitles || ['菜鳥冒險家'],
                            title: loadedPlayerBase.title || '菜鳥冒險家',
                            nextBattleBlessing: loadedPlayerBase.nextBattleBlessing || false
                        }));
                    }
                    
                    const fixItem = (item: any): Item | null => {
                        if (!item) return null;
                        const newItem = { ...item, level: item.level || 1, exp: item.exp || 0 };
                        if (newItem.effect && !newItem.effects) {
                            newItem.effects = [newItem.effect];
                            delete newItem.effect;
                        }
                        if (!newItem.effects) newItem.effects = [];
                        newItem.effects = newItem.effects.map((e: any) => {
                            if (e.val === undefined) {
                                if (e.type === 'crit_burst' || e.type === 'evade_phantom') return { ...e, val: 0.25 }; 
                                return { ...e, val: getEffectChance(e.type) };
                            }
                            return e;
                        });
                        return newItem;
                    };

                    if (saveData.inventory && Array.isArray(saveData.inventory)) {
                        setInventory(saveData.inventory.map(fixItem).filter((i: any) => i !== null) as Item[]);
                    }
                    
                    const fixedEquipped: Record<string, Item | null> = {};
                    if (saveData.equipped) {
                        Object.keys(saveData.equipped).forEach(key => {
                            fixedEquipped[key] = saveData.equipped[key] ? fixItem(saveData.equipped[key]) : null;
                        });
                        setEquipped(prev => ({ ...prev, ...fixedEquipped }));
                    }

                    setDay(saveData.day || 1);
                    setStepProgress(saveData.stepProgress || 0); // Load progress
                    
                    const loadedLogs = (saveData.logs || []).filter((l: any) => typeof l.text === 'string');
                    setLogs(loadedLogs);
                    
                    if(saveData.bgMode) setBgMode(saveData.bgMode);
                    if (saveData.gameState) setGameState(saveData.gameState);
                    else setGameState('idle');
                    
                    if (saveData.enemies && Array.isArray(saveData.enemies)) {
                        setEnemies(saveData.enemies);
                    }
                    if (saveData.needsResume !== undefined) setNeedsResume(saveData.needsResume);
                    else setNeedsResume(false);
                    if (saveData.autoSave !== undefined) setAutoSave(saveData.autoSave);
                    if (saveData.autoPotionEnabled !== undefined) setAutoPotionEnabled(saveData.autoPotionEnabled);
                    setNonBattleCount(saveData.nonBattleCount || 0);

                    setView('adventure');
                    setTurnLock(false);
                    setIsAutoAttack(false);
                    setIsAutoAdventure(false); 
                    setLastEvent(null);
                    setTurnCount(saveData.turnCount || 1);
                    setPlayerBlessedTurns(saveData.playerBlessedTurns || 0);
                    setHighlightedSlot(null);
                    setNewItems([]);
                    setLastAutoSaveId(null);
                    setHasWarnedNoPotion(false);
                    addLog("📂 成功讀取進度！", "system");
                }
            } else alert("找不到存檔！");
        } catch (e) { console.error(e); alert("讀取存檔失敗！可能是存檔損毀。"); }
    };

    const grantExp = (amount: number) => {
         setPlayerBase(p => {
            const nextExp = p.exp + amount;
            if (nextExp >= p.maxExp) {
                const options = [];
                const randomItem = generateScaledItem(ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)], day, p.level + 1);
                options.push({ type: 'item', val: randomItem, label: "隨機裝備", desc: `Lv.${randomItem.level} ${randomItem.name}`, icon: "Box" });
                const randomGold = Math.floor(300 + Math.random() * 201); 
                options.push({ type: 'gold', val: randomGold, label: "豐厚金幣", desc: `金幣 +${randomGold}`, icon: "Coins" });
                const randomPotions = Math.floor(2 + Math.random() * 2); 
                options.push({ type: 'potion', val: randomPotions, label: "補給物資", desc: `生命藥水 +${randomPotions}`, icon: "Coffee" });
                setLevelUpOptions(options);
                setGameState('levelup');
                setModal({ type: 'levelup' }); 
                return { 
                    ...p, 
                    level: p.level + 1,
                    exp: 0, 
                    maxExp: Math.floor(p.maxExp * 1.2),
                    statPoints: (p.statPoints || 0) + POINTS_PER_LEVEL
                };
            }
            return { ...p, exp: nextExp };
        });
    };

    const handleLevelUpChoice = (option: any) => {
        if (option.type === 'item') {
            setInventory(prev => [...prev, option.val]);
            setNewItems(prev => [...prev, option.val.uid]);
            addLog(`🆙 升級獎勵！獲得裝備 [${option.val.name}]。`, "special");
        } else if (option.type === 'gold') {
            setPlayerBase(p => ({ ...p, gold: p.gold + option.val, stats: { ...p.stats, totalGold: (p.stats.totalGold || 0) + option.val } }));
            addLog(`🆙 升級獎勵！獲得金幣 ${option.val}。`, "special");
        } else if (option.type === 'potion') {
            setPlayerBase(p => ({ ...p, potions: p.potions + option.val }));
            addLog(`🆙 升級獎勵！獲得生命藥水 x${option.val}。`, "special");
        }
        
        showObtainedToast("等級提升！", "ArrowUp");
        setGameState('idle');
        closeModal();
    };

    const usePotion = (type: string) => {
        if (type === 'heal') {
            if (playerBase.potions > 0 && player.hp < player.maxHp) {
                const healAmount = Math.floor(player.maxHp * 0.5);
                setPlayerBase(p => ({
                    ...p,
                    hp: Math.min(player.maxHp, p.hp + healAmount),
                    potions: p.potions - 1
                }));
                addDamage(healAmount, 'player', false, true);
                addLog(`🩹 使用藥水，恢復了 ${healAmount} 生命！`, "success");
                showObtainedToast("恢復生命", "Coffee");
            } else if (player.hp >= player.maxHp) {
                addLog("生命值已滿，無需使用藥水。", "info");
            }
        } else if (type === 'paralyze') {
            if (gameState !== 'combat') {
                addLog("麻痺藥水只能在戰鬥中使用！", "info");
                return;
            }
            if (playerBase.paralyzePotions > 0) {
                setPlayerBase(p => ({ ...p, paralyzePotions: p.paralyzePotions - 1 }));
                setEnemies(prev => prev.map(e => ({ ...e, paralyzedTurns: 2 })));
                addLog(`⚡ 使用麻痺藥水！所有敵人將進入麻痺狀態 2 回合。`, "special");
                showObtainedToast("群體麻痺", "Zap");
            }
        } else if (type === 'double') {
             if (gameState !== 'combat') {
                addLog("連擊藥水只能在戰鬥中使用！", "info");
                return;
            }
            if (playerBase.doublePotions > 0) {
                setPlayerBase(p => ({ ...p, doublePotions: p.doublePotions - 1 }));
                setPlayerDoubleStrikeTurns(2);
                addLog(`⚔️ 使用連擊藥水！攻擊將觸發 2 次，持續 2 回合。`, "special");
                showObtainedToast("連擊效果", "Swords");
            }
        }
    };

    const triggerEvent = (type: string, currentDay: number) => {
        const dailyExp = 15 + currentDay * 2;
        if (type === 'cave') {
            showModal({ type: 'cave_confirm' });
            return;
        }
        if (type === 'statue') {
            if (player.hp < player.maxHp * 0.5) {
                setPlayerBase(p => ({ ...p, hp: player.maxHp }));
                addLog("🙏 虔誠地向路邊的神像祈禱... 神像發出柔和的光芒，傷口完全癒合了！", "success");
                showObtainedToast("生命全滿", "HeartPulse");
            } else {
                setPlayerBase(p => ({ ...p, nextBattleBlessing: true }));
                addLog("🙏 虔誠地向路邊的神像祈禱... 感覺體內充滿了力量！(下次戰鬥前2回合能力翻倍)", "special");
                showObtainedToast("戰神祝福", "Swords");
            }
            grantExp(dailyExp);
        }
        else if (type === 'trip') {
            const totalPotions = playerBase.potions + playerBase.paralyzePotions + playerBase.doublePotions;
            const isEffectA = totalPotions > 0 && Math.random() < 0.5;
            if (isEffectA) {
                const breakCount = Math.min(totalPotions, Math.floor(Math.random() * 3) + 1);
                let remainingToBreak = breakCount;
                let brokenList: any[] = []; 
                let currentPotions = playerBase.potions;
                let currentParalyze = playerBase.paralyzePotions;
                let currentDouble = playerBase.doublePotions;

                if (remainingToBreak > 0 && currentPotions > 0) {
                    const remove = Math.min(currentPotions, remainingToBreak);
                    currentPotions -= remove;
                    remainingToBreak -= remove;
                    brokenList.push({ name: "生命藥水", count: remove });
                }
                if (remainingToBreak > 0 && currentParalyze > 0) {
                    const remove = Math.min(currentParalyze, remainingToBreak);
                    currentParalyze -= remove;
                    remainingToBreak -= remove;
                    brokenList.push({ name: "麻痺藥水", count: remove });
                }
                if (remainingToBreak > 0 && currentDouble > 0) {
                    const remove = Math.min(currentDouble, remainingToBreak);
                    currentDouble -= remove;
                    remainingToBreak -= remove;
                    brokenList.push({ name: "連擊藥水", count: remove });
                }
                setPlayerBase(p => ({
                    ...p,
                    potions: currentPotions,
                    paralyzePotions: currentParalyze,
                    doublePotions: currentDouble
                }));
                const breakText = brokenList.map(b => `${b.name}x${b.count}`).join('、');
                addLog(
                    <span>
                        走路滑手機不看路，跌倒狗吃屎！背包裡的碎了一地...<br/>
                        <span className="text-rose-400">損失 {breakText}</span>
                    </span>, "danger");
                showObtainedToast("藥水破損", "Trash");
            } else {
                const pct = 0.2 + Math.random() * 0.1;
                const medicalFee = Math.floor(player.gold * pct);
                setPlayerBase(p => ({ ...p, gold: Math.max(0, p.gold - medicalFee) }));
                addLog(`😵 走路滑手機不看路，跌倒狗吃屎！緊急送醫包紮，花費了 ${medicalFee} 金幣醫藥費。`, "danger");
                showObtainedToast(`損失 ${medicalFee} 金幣`, "Skull");
            }
            grantExp(Math.floor(dailyExp/3)); 
        } else if (type === 'trap') {
             const minPct = 0.15;
             const maxPct = 0.30;
             const dmgPct = minPct + Math.random() * (maxPct - minPct);
             const dmg = Math.max(1, Math.floor(player.hp * dmgPct));
             const actualDmg = player.hp - dmg <= 0 ? player.hp - 1 : dmg;
             if (actualDmg > 0) {
                 setPlayerBase(p => ({ ...p, hp: p.hp - actualDmg }));
                 addDamage(actualDmg, 'player', false, false);
                 addLog(`⚠️ 哎呀！踩到陷阱受重傷，受到 ${actualDmg} 點傷害！(Exp +${Math.floor(dailyExp/2)})`, "danger");
             } 
             grantExp(Math.floor(dailyExp/2));
        } else if (type === 'rest') {
            const heal = 40 + playerBase.level * 5;
            setPlayerBase(p => ({ ...p, hp: Math.min(player.maxHp, p.hp + heal) }));
            addLog(`🍃 休息時間：恢復了 ${heal} 生命 (Exp +${dailyExp})。`, "success");
            grantExp(dailyExp);
        } else {
            const gold = 75 + currentDay * 10; 
            setPlayerBase(p => ({ ...p, gold: p.gold + gold, stats: {...p.stats, totalGold: (p.stats.totalGold || 0) + gold} }));
            addLog(`💰 幸運！發現大袋金幣 +${gold} (Exp +${dailyExp})。`, "success");
            grantExp(dailyExp);
        }
        setGameState(prev => prev === 'levelup' ? 'levelup' : 'idle');
    };

    const handleNextStep = () => {
        if (gameState !== 'idle' || needsResume || interactionLock.current) return;
        interactionLock.current = true;
        setGameState('walking');
        
        // Logic change: 3 events = 1 day
        const nextStep = stepProgress + 1;
        setStepProgress(nextStep);

        const currentDayForCalculations = day || 1; // For scaling enemies/rewards
        
        setTimeout(() => {
            const forcedBattle = nonBattleCount >= 3;
            const ALL_EVENTS = ['battle', 'rest', 'chest', 'cave', 'statue', 'trip', 'trap'];
            let availableEvents = ALL_EVENTS.filter(e => e !== lastEvent);
            if (availableEvents.length === 0) availableEvents = ALL_EVENTS;

            let nextType = forcedBattle ? 'battle' : availableEvents[Math.floor(Math.random() * availableEvents.length)];
            setLastEvent(nextType);
            
            // Check if day should increment (every 3 steps)
            if (nextStep % 3 === 0) {
                const nextDay = day + 1;
                setDay(nextDay);
                setStepProgress(0); // Reset progress (though mathematically unnecessary if we use modulus, good for safety)
                addLog(`📅 第 ${nextDay} 天：皮卡丘繼續向未知的遠方前行...`, "day_change");
                
                if (nextDay % 30 === 0) setTimeout(() => openDayReward(nextDay), 600);
            }

            if (nextType === 'battle') {
                setNonBattleCount(0); 
                triggerBattle(currentDayForCalculations);
            } else {
                setNonBattleCount(prev => prev + 1); 
                triggerEvent(nextType, currentDayForCalculations);
            }
            interactionLock.current = false;
        }, 1200);
    };

    const triggerBattle = (currentDay: number) => {
        const count = currentDay < 5 ? 1 : (Math.random() < 0.5 ? 1 : Math.random() < 0.75 ? 2 : 3);
        const statMulti = count === 1 ? 1 : (count === 2 ? 0.85 : 0.75);

        const newEnemies: Enemy[] = [];
        let maxSpecials = 1;
        if (currentDay > 100) maxSpecials = 2;
        let currentSpecials = 0;

        const pAtk = Math.max(10, player.atk || 0); 
        const pDef = player.def || 0;
        const pHp = player.maxHp;

        for (let i = 0; i < count; i++) {
             let base = ENEMIES_DATA[Math.floor(Math.random() * (Math.min(Math.floor(currentDay/4)+1, ENEMIES_DATA.length)))];
             if (base.rank > 0) {
                 if (currentSpecials >= maxSpecials) base = ENEMIES_DATA[0]; 
                 else currentSpecials++;
             }
             let hpMult, atkDmgPct;
             if (base.rank === 2) { hpMult = 8; atkDmgPct = 0.08; } 
             else if (base.rank === 1) { hpMult = 3; atkDmgPct = 0.05; } 
             else { hpMult = 1.8; atkDmgPct = 0.03; }

             const hpRng = 0.8 + Math.random() * 0.4;
             const atkRng = 0.9 + Math.random() * 0.2;

             let targetHp = Math.floor(pAtk * hpMult * hpRng * statMulti);
             let targetAtk = Math.floor(pDef + (pHp * atkDmgPct * statMulti * atkRng));
             let targetDef = Math.floor(pAtk * (0.1 + Math.random() * 0.2));

             const minHp = 20 + currentDay * 3; 
             const minAtk = Math.floor(5 + currentDay * 0.5);
             
             newEnemies.push({
                ...base,
                uid: generateId(),
                hp: Math.max(minHp, targetHp),
                maxHp: Math.max(minHp, targetHp),
                atk: Math.max(minAtk, targetAtk),
                def: targetDef,
                paralyzedTurns: 0,
                burnTurns: 0,
                weakenedTurns: 0
             });
        }
        if (playerBase.nextBattleBlessing) {
            setPlayerBlessedTurns(2);
            setPlayerBase(p => ({ ...p, nextBattleBlessing: false }));
            addLog("✨ 神像的祝福生效了！前兩回合攻擊與防禦加倍！", "special");
        } else {
            setPlayerBlessedTurns(0);
        }
        setHasWarnedNoPotion(false); 
        addLog(`⚠️ 警告！遭遇了 ${count > 1 ? '一群' : '一隻'} 敵人！`, "danger");
        setEnemies(newEnemies);
        setGameState('combat');
        setIsAutoAdventure(false); 
        setPlayerDoubleStrikeTurns(0);
        setCombatStep(0);
        setTurnCount(1);
    };

    const handlePlayerAttack = async () => {
        if (combatStep !== 0 || playerAction !== 'idle' || interactionLock.current) return; 
        if (enemies.length > 0 && enemies.every(e => e.hp <= 0)) return;
        interactionLock.current = true;
        setTurnLock(true); 

        let totalRegen = 0;
        let regenTriggered = false;
        (Object.values(equipped) as (Item | null)[]).forEach(item => {
            if (item && item.effects) {
                item.effects.forEach(eff => {
                    if (eff.type === 'regen') {
                        const chance = eff.val || 0.35;
                        if (Math.random() < chance) {
                            regenTriggered = true;
                            totalRegen += Math.floor(player.maxHp * 0.05);
                        }
                    }
                });
            }
        });
        
        if (regenTriggered && totalRegen > 0) {
             setPlayerBase(p => {
                 const newHp = Math.min(player.maxHp, p.hp + totalRegen);
                 return { ...p, hp: newHp };
             });
             addDamage(totalRegen, 'player', false, true); 
             addLog(`🌱 回春觸發！恢復了 ${totalRegen} 生命。`, "success");
             await sleep(300); 
        }

        const executeAttack = async (currentEnemiesSnapshot: Enemy[]) => {
            setPlayerAction('attacking');
            await sleep(500); 

            let nextEnemies = [...currentEnemiesSnapshot];
            let hasAOE = false;
            (Object.values(equipped) as (Item | null)[]).forEach(item => {
                if (item && item.effects) {
                    item.effects.forEach(e => {
                        if (e.type === 'aoe') {
                            const chance = e.val || 0.7;
                            if (Math.random() < chance) hasAOE = true;
                        }
                    });
                }
            });

            let targets: {index: number, enemy: Enemy}[] = [];
            if (hasAOE) {
                nextEnemies.forEach((e, idx) => {
                    if (e.hp > 0) targets.push({ index: idx, enemy: { ...e } });
                });
            } else {
                const targetIndex = nextEnemies.findIndex(e => e.hp > 0);
                if (targetIndex !== -1) {
                    targets.push({ index: targetIndex, enemy: { ...nextEnemies[targetIndex] } });
                }
            }

            if (targets.length > 0) {
                targets.forEach(({ index, enemy }) => {
                    let isCrit = Math.random() < player.crit;
                    let isEnemyEvade = Math.random() < (enemy.evade || 0);

                    if (isEnemyEvade) {
                        addDamage(0, 'enemy', false, true, enemy.uid); 
                        addLog(`💨 [${enemy.name}] 靈活地閃過了皮卡丘的攻擊！`, "info");
                    } else {
                        let baseAtk = player.atk || 10;
                        let atkVariance = Math.floor(baseAtk * 0.2); 
                        let actualAtk = Math.floor(baseAtk * 0.9) + Math.floor(Math.random() * atkVariance);
                        if (isCrit) actualAtk = Math.floor(actualAtk * 1.5);
                        const effectiveDef = (enemy.weakenedTurns > 0) ? Math.floor((enemy.def || 0) * 0.5) : (enemy.def || 0);
                        const minDmg = 1;
                        let rawDmg = Math.max(minDmg, Math.ceil(actualAtk * 0.1), actualAtk - effectiveDef);

                        (Object.values(equipped) as (Item | null)[]).forEach(item => {
                            if (!item || !item.effects) return;
                            item.effects.forEach(effect => {
                                if (effect.type === 'aoe') return;
                                const chance = effect.val || 0.2; 
                                if (Math.random() < chance) {
                                    if (effect.type === 'paralyze') {
                                        enemy.paralyzedTurns = (enemy.paralyzedTurns || 0) + 1;
                                        addLog(`⚡ [${item.name}] 麻痺！${enemy.name} 無法動彈！`, "special");
                                    } else if (effect.type === 'fire') {
                                        enemy.burnTurns = (enemy.burnTurns || 0) + 3;
                                        addLog(`🔥 [${item.name}] 燃燒！${enemy.name} 著火了！`, "special");
                                    } else if (effect.type === 'vampire') {
                                        const heal = Math.floor(rawDmg * 0.1);
                                        setPlayerBase(p => ({ ...p, hp: Math.min(player.maxHp, p.hp + heal) }));
                                        addLog(`🩸 [${item.name}] 吸血！恢復 ${heal} 生命。`, "success");
                                    } else if (effect.type === 'weakness') {
                                        enemy.weakenedTurns = (enemy.weakenedTurns || 0) + 2;
                                        addLog(`💀 [${item.name}] 虛弱！${enemy.name} 的攻擊與防禦減半！`, "special");
                                    }
                                }
                            });
                        });
                        
                        addDamage(rawDmg, 'enemy', isCrit, false, enemy.uid);
                        enemy.hp = Math.max(0, enemy.hp - rawDmg);
                        const critText = isCrit ? "🔥 暴擊！" : "";
                        const defLog = rawDmg <= Math.ceil(actualAtk * 0.1) ? '(被格擋)' : '';
                        
                        if (hasAOE) {
                            addLog(`⚡ ${critText}皮卡丘發動全體攻擊，對 [${enemy.name}] 造成 ${rawDmg} 點傷害${defLog}。`, "special");
                        } else {
                            addLog(`${critText}皮卡丘攻擊 [${enemy.name}] 造成 ${rawDmg} 點傷害${defLog}。`, isCrit ? "special" : "attack");
                        }
                    }
                    nextEnemies[index] = enemy;
                });
                setEnemies(nextEnemies);
            }
            setPlayerAction('idle');
            await sleep(600); 
            return nextEnemies;
        };

        try {
            let finalEnemiesState = await executeAttack(enemies);
            
            // Check if victory happened after initial attack
            if (finalEnemiesState.every(e => e.hp <= 0)) {
                 await sleep(1200); // Explicit fade out wait (increased slightly to be safe)
                 handleVictory();
                 return;
            } else if (playerDoubleStrikeTurns > 0) {
                 addLog("⚔️ 連擊觸發！追加一次攻擊！", "special");
                 await sleep(500); 
                 finalEnemiesState = await executeAttack(finalEnemiesState);
                 setPlayerDoubleStrikeTurns(prev => Math.max(0, prev - 1));
                 
                 if (finalEnemiesState.every(e => e.hp <= 0)) {
                    await sleep(1200); // Explicit fade out wait (increased slightly to be safe)
                    handleVictory();
                    return;
                 } else {
                    setCombatStep(1);
                 }
            } else {
                setCombatStep(1); 
            }
        } catch(e) {
            console.error("Combat error", e);
            setCombatStep(1); 
        } finally {
            interactionLock.current = false;
        }
    };

    useEffect(() => {
         if (gameState === 'combat' && enemies.length > 0 && player.hp > 0 && !needsResume) {
            if (combatStep === 1) {
                if (turnProcessing.current) return;
                turnProcessing.current = true;
                const processEnemyTurns = async () => {
                    try {
                        await sleep(400);
                        let currentEnemiesState = [...enemies]; 
                        
                        // Safety check at start of turn
                        if (currentEnemiesState.every(e => e.hp <= 0)) {
                            await sleep(1200);
                            handleVictory();
                            return;
                        }

                        for (let i = 0; i < currentEnemiesState.length; i++) {
                            let enemy = currentEnemiesState[i];
                            if (enemy.hp <= 0) continue;
                            
                            if (enemy.burnTurns > 0) {
                                 const burnDmg = Math.max(1, Math.floor(enemy.maxHp * 0.05));
                                 const newHp = Math.max(0, enemy.hp - burnDmg);
                                 const newBurnTurns = enemy.burnTurns - 1;
                                 enemy = { ...enemy, hp: newHp, burnTurns: newBurnTurns };
                                 currentEnemiesState[i] = enemy; 
                                 setEnemies(prev => prev.map(e => e.uid === enemy.uid ? enemy : e));
                                 addDamage(burnDmg, 'enemy', false, false, enemy.uid);
                                 addLog(`🔥 ${enemy.name} 受到 ${burnDmg} 點燃燒傷害！`, "hit");
                                 
                                 if (newHp <= 0) { 
                                     await sleep(1200); // Wait for fade out
                                     if (currentEnemiesState.every(e => e.hp <= 0)) {
                                         handleVictory();
                                         return;
                                     }
                                     continue; 
                                 }
                                 await sleep(300);
                            }
                            if (enemy.paralyzedTurns > 0) {
                                 addLog(`⚡ ${enemy.name} 處於麻痺狀態，無法行動！`, "special");
                                 enemy = { ...enemy, paralyzedTurns: enemy.paralyzedTurns - 1 };
                                 currentEnemiesState[i] = enemy;
                                 setEnemies(prev => prev.map(e => e.uid === enemy.uid ? enemy : e));
                                 await sleep(500);
                                 continue;
                            }
                            setActiveEnemyUid(enemy.uid); 
                            await sleep(500); // Increased wait time for attack animation

                            let totalDamageToPlayer = 0;
                            let isMiss = Math.random() < player.evade;
                            
                            if (isMiss) {
                                addDamage(0, 'player', false, true);
                                addLog(`皮卡丘閃過了 ${enemy.name} 的攻擊！`, "special");
                            } else {
                                const weakMod = (enemy.weakenedTurns > 0) ? 0.5 : 1.0;
                                if (enemy.weakenedTurns > 0) {
                                     enemy.weakenedTurns -= 1;
                                     currentEnemiesState[i] = enemy;
                                     setEnemies(prev => prev.map(e => e.uid === enemy.uid ? enemy : e));
                                }
                                let enemyAtk = Math.floor(enemy.atk * weakMod);
                                let minDmg = Math.floor(enemyAtk * 0.1); 
                                let baseCalc = Math.max(minDmg, enemyAtk - (player.def || 0));
                                let variance = Math.floor(Math.random() * (enemyAtk * 0.2));
                                const dmg = baseCalc + variance;
                                totalDamageToPlayer += dmg;
                                addLog(`${enemy.name} 發動攻擊，造成 ${dmg} 傷害。`, "hit");

                                let counterTriggered = false;
                                (Object.values(equipped) as (Item | null)[]).forEach(item => {
                                    if (item && item.effects) {
                                        item.effects.forEach(eff => {
                                            if (eff.type === 'counter') {
                                                const chance = eff.val || 0.2;
                                                if (Math.random() < chance) {
                                                    counterTriggered = true;
                                                    const counterDmg = Math.floor((player.atk || 10) * 0.8); 
                                                    const newEnemyHp = Math.max(0, enemy.hp - counterDmg);
                                                    enemy = { ...enemy, hp: newEnemyHp };
                                                    currentEnemiesState[i] = enemy;
                                                    setEnemies(prev => prev.map(e => e.uid === enemy.uid ? enemy : e));
                                                    addDamage(counterDmg, 'enemy', false, false, enemy.uid);
                                                    addLog(`⚡ [${item.name}] 觸發反擊！對 ${enemy.name} 造成 ${counterDmg} 傷害！`, "special");
                                                }
                                            }
                                        });
                                    }
                                });

                                if (enemy.hp <= 0) {
                                    await sleep(1200); // Wait for fade out
                                    if (currentEnemiesState.every(e => e.hp <= 0)) {
                                         handleVictory();
                                         return;
                                    }
                                    continue; 
                                }
                            }
                            if (totalDamageToPlayer > 0) {
                                addDamage(totalDamageToPlayer, 'player', false, false);
                                setPlayerBase(prev => ({ ...prev, hp: Math.max(0, prev.hp - totalDamageToPlayer) }));
                            }
                            setActiveEnemyUid(null); 
                            await sleep(500);
                            if (currentEnemiesState.every(e => e.hp <= 0)) break;
                        }
                        setCombatStep(0);
                        setTurnLock(false); 
                        setTurnCount(prev => prev + 1);
                        setPlayerBlessedTurns(prev => Math.max(0, prev - 1)); 
                        
                        // Final check after enemy turns
                        if (currentEnemiesState.every(e => e.hp <= 0)) {
                             await sleep(1200); // Explicit fade out wait
                             handleVictory();
                        }
                    } finally {
                        turnProcessing.current = false;
                    }
                };
                processEnemyTurns();
            }
        } else if (gameState === 'combat' && !needsResume) {
            if (player.hp <= 0) {
                setTimeout(() => {
                    showModal({
                        type: 'gameover',
                        title: "冒險失敗",
                        msg: "皮卡丘已經力竭倒下...",
                        onConfirm: () => { closeModal(); setView('menu'); }
                    });
                }, 500);
            } 
            // Fallback victory check removed to rely on explicit checks in flows above
            // to ensure animation completion
        }
    }, [gameState, combatStep, enemies, player.hp, player.crit, player.evade, needsResume, player.atk, equipped, day, player.def]);

    const handleVictory = () => {
        if (victoryProcessing.current) return;
        victoryProcessing.current = true;
        setTurnLock(false);
        setIsAutoAttack(false); 
        setHasWarnedNoPotion(false); 

        const expGain = 40 + day * 5;
        const goldGain = 50 + Math.floor(Math.random() * 50); 
        
        setPlayerBase(prev => {
            const newKills = (prev.stats?.kills || 0) + enemies.length;
            const newTotalGold = (prev.stats?.totalGold || 0) + goldGain;
            
            return {
                ...prev,
                gold: prev.gold + goldGain,
                stats: { ...prev.stats, kills: newKills, totalGold: newTotalGold }
            };
        });

        addLog(`✨ 戰鬥勝利！獲得了 ${expGain} 經驗值與 ${goldGain} 金幣。`, "success");
        
        const maxRank = Math.max(...enemies.map(e => e.rank || 0));
        const isEliteOrBoss = maxRank >= 1;
        const dropChance = isEliteOrBoss ? 0.7 : 0.25;

        if (Math.random() < dropChance) {
            let newItem = generateScaledItem(ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)], day, player.level, isEliteOrBoss);
            setInventory(prev => [...prev, newItem]);
            setNewItems(prev => [...prev, newItem.uid]);
            
            const isLeg = newItem.rarity === 'Legendary';
            const isRare = newItem.rarity === 'Rare';
            
            let effectText = '';
            if (newItem.effects && newItem.effects.length > 0) {
                effectText = ` (屬性: ${newItem.effects.map(e => e.name).join(', ')})`;
            }
            const bossText = isLeg ? '🌟 傳說降臨！' : isEliteOrBoss ? '👑 戰利品！' : '🎁 驚喜！';
            const rarityColor = getRarityColor(newItem.rarity);
            const rarityLabel = isLeg ? '傳說' : isRare ? '稀有' : '普通';
            const slotName = SLOT_MAP[newItem.slot];

            addLog(
                <span>
                    {bossText}發現 <span className="text-slate-400 font-bold">({slotName})</span> <span className={`${rarityColor} font-bold`}>{rarityLabel}</span> <span className={rarityColor}>[Lv.{newItem.level} {newItem.name}]</span>{effectText}！
                </span>, 
                isLeg ? "special" : "success"
            );
        }
        
        grantExp(expGain);
        if (gameState !== 'levelup') { 
            setGameState('idle'); 
        }
        setEnemies([]);
        setCombatStep(0);
        victoryProcessing.current = false;
        interactionLock.current = false;
    };

    const handleRun = () => {
         if (combatStep !== 0 || interactionLock.current) return;
        setTurnLock(true); 
        const isSuccess = Math.random() < 0.5;
        if (isSuccess) {
            addLog("💨 皮卡丘成功逃離了戰鬥！", "success");
            setGameState('idle');
            setEnemies([]);
            setCombatStep(0);
            setTurnLock(false); 
            setIsAutoAttack(false); 
        } else {
            addLog("🚫 逃跑失敗！被敵人攔住了。", "danger");
            setCombatStep(1);
        }
    };

    const openDayReward = (currentDay: number) => {
        const numRewards = 3;
        const obtained = [];
        const applyReward = (item: any) => {
             if (item.id === 'shop_1') { setPlayerBase(p => ({...p, potions: p.potions + 1})); return { name: "大瓶生命藥水", icon: "Coffee", desc: "藥水 +1" }; }
             if (item.id === 'shop_6') { setPlayerBase(p => ({...p, paralyzePotions: p.paralyzePotions + 1})); return { name: "麻痺藥水", icon: "Zap", desc: "藥水 +1" }; }
             if (item.id === 'shop_7') { setPlayerBase(p => ({...p, doublePotions: p.doublePotions + 1})); return { name: "連擊藥水", icon: "Swords", desc: "藥水 +1" }; }
             if (item.type === 'chest') { 
                 let pool = ITEM_POOL;
                 if (item.chestType === 'weapon') pool = ITEM_POOL.filter(i => i.slot === 'weapon');
                 else if (item.chestType === 'armor') pool = ITEM_POOL.filter(i => ['head', 'body', 'shoes'].includes(i.slot));
                 else if (item.chestType === 'accessory') pool = ITEM_POOL.filter(i => i.slot === 'ring' || i.slot === 'trinket');
                 let newItem = generateScaledItem(pool[Math.floor(Math.random() * pool.length)], day, playerBase.level);
                 setInventory(prev => [...prev, newItem]);
                 setNewItems(prev => [...prev, newItem.uid]);
                 return { name: item.name.replace('箱',''), icon: "Box", desc: `Lv.${newItem.level} ${newItem.name}` };
             }
             return null;
        };
        for(let i=0; i<numRewards; i++) {
            const randomItem = SHOP_ITEMS[Math.floor(Math.random() * SHOP_ITEMS.length)];
            const result = applyReward(randomItem);
            if (result) obtained.push(result);
            else i--; 
        }
        showModal({ type: 'day_reward', day: currentDay, rewards: obtained });
    };

    // UI Action Handlers
    const handleItemClick = (item: Item | null, source: 'inventory' | 'equipped') => {
        if (!item) return;

        if (upgradeTarget) {
            if (source === 'equipped') return;
            if (item.uid === upgradeTarget.uid) return;
            toggleFodder(item.uid);
        } else {
            if (newItems.includes(item.uid)) {
                setNewItems(prev => prev.filter(id => id !== item.uid));
            }
            const slotName = SLOT_MAP[item.slot];
            const rarityColor = getRarityColor(item.rarity);
            if (source === 'inventory') {
                const slot = item.slot;
                const prev = equipped[slot];
                setEquipped(e => ({ ...e, [slot]: item }));
                setInventory(i => {
                    const filtered = i.filter(x => x.uid !== item.uid);
                    return prev ? [...filtered, prev] : filtered;
                });
                setHighlightedSlot(slot);
                setTimeout(() => setHighlightedSlot(prev => prev === slot ? null : prev), 2000);
                addLog(<span>🛡️ 裝備了 <span className="text-slate-400 font-bold">({slotName})</span> <span className={`${rarityColor} font-bold`}>[Lv.{item.level} {item.name}]</span>。</span>, "system");
            } else {
                const slot = item.slot;
                setEquipped(e => ({ ...e, [slot]: null }));
                setInventory(i => {
                    if (i.some(existing => existing.uid === item.uid)) return i; 
                    return [...i, item];
                });
                addLog(<span>📦 脫下了 <span className="text-slate-400 font-bold">({slotName})</span> <span className={`${rarityColor} font-bold`}>[Lv.{item.level} {item.name}]</span>。</span>, "system");
            }
        }
    };

    const handleQuickUpgrade = (e: React.MouseEvent, item: Item) => {
        e.stopPropagation();
        setUpgradeTarget(item);
        setFodderIds([]);
        const slotTabMap: Record<string, string> = {
            'weapon': 'Weapon', 'head': 'Head', 'body': 'Body',
            'ring': 'Ring', 'trinket': 'Trinket', 'shoes': 'Shoes'
        };
        setInventoryTab(slotTabMap[item.slot] || 'All');
    };

    const handleQuickSell = (e: React.MouseEvent, item: Item) => {
        e.stopPropagation();
        const isEquipped = (Object.values(equipped) as (Item | null)[]).some(e => e && e.uid === item.uid);
        if (isEquipped) {
            alert("請先脫下裝備再進行販賣！");
            return;
        }
        const sellValue = Math.floor((item.price || 100) * 0.5);
        showModal({
            type: 'confirm', title: '回收確認', msg: `確定要回收 [${item.name}] 嗎？將獲得 ${sellValue} 金幣。`,
            onConfirm: () => {
                setPlayerBase(p => ({ ...p, gold: p.gold + sellValue }));
                setInventory(prev => prev.filter(i => i.uid !== item.uid));
                closeModal();
                showObtainedToast(`獲得 ${sellValue} 金幣`, "Coins");
            }
        });
    };

    const toggleFodder = (uid: string) => {
        if (!upgradeTarget) return;
        setFodderIds(prev => prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]);
    };

    const executeUpgrade = () => {
        if (!upgradeTarget || fodderIds.length === 0) return;
        
        const costPerItem = 80;
        const totalCost = fodderIds.length * costPerItem;

        if (player.gold < totalCost) {
            showObtainedToast("金幣不足", "Coins");
            return;
        }

        const fodderItems = inventory.filter(i => fodderIds.includes(i.uid));
        const totalExp = fodderItems.reduce((acc, item) => acc + getFodderExp(item, upgradeTarget.slot), 0);
        
        let newItem = { ...upgradeTarget };
        newItem.exp += totalExp;
        while (newItem.exp >= getExpReq(newItem.level)) {
            newItem.exp -= getExpReq(newItem.level);
            newItem.level += 1;
        }
        
        setPlayerBase(p => ({ 
            ...p, 
            gold: p.gold - totalCost,
            stats: { ...p.stats, upgrades: (p.stats.upgrades || 0) + 1 } 
        }));

        setInventory(prev => {
            const remaining = prev.filter(i => !fodderIds.includes(i.uid) && i.uid !== newItem.uid);
            const wasInInventory = prev.some(i => i.uid === newItem.uid);
            return wasInInventory ? [...remaining, newItem] : remaining;
        });
        const slot = newItem.slot;
        if (equipped[slot] && equipped[slot]?.uid === newItem.uid) {
            setEquipped(e => ({ ...e, [slot]: newItem }));
        }
        
        addLog(`🔨 強化成功！[${newItem.name}] 提升至 Lv.${newItem.level} (消耗 ${totalCost} G)。`, "special");
        showObtainedToast("強化成功", "Hammer");
        setUpgradeTarget(newItem);
        setFodderIds([]);
    };

    // Modal Action Handlers
    const confirmPurchase = () => {
        if (!modal) return;
        const { item, qty } = modal;
        const total = item.price * qty;

        setPlayerBase(p => ({ ...p, gold: p.gold - total }));
        
        if (item.type === 'consumable') {
            if (item.id === 'shop_1') setPlayerBase(p => ({...p, potions: p.potions + qty}));
            if (item.id === 'shop_6') setPlayerBase(p => ({...p, paralyzePotions: (p.paralyzePotions||0) + qty}));
            if (item.id === 'shop_7') setPlayerBase(p => ({...p, doublePotions: (p.doublePotions||0) + qty}));
            showObtainedToast(`購買了 ${qty} 個 ${item.name}`, "Coins");
        } else if (item.type === 'chest') {
            let pool = ITEM_POOL;
            if (item.chestType === 'weapon') pool = ITEM_POOL.filter(i => i.slot === 'weapon');
            else if (item.chestType === 'armor') pool = ITEM_POOL.filter(i => ['head', 'body', 'shoes'].includes(i.slot));
            else if (item.chestType === 'accessory') pool = ITEM_POOL.filter(i => i.slot === 'ring' || i.slot === 'trinket');

            for(let k=0; k<qty; k++) {
                let newItem = generateScaledItem(pool[Math.floor(Math.random() * pool.length)], day, playerBase.level);
                setInventory(prev => [...prev, newItem]);
                setNewItems(prev => [...prev, newItem.uid]);
            }
            showObtainedToast(`開啟了 ${qty} 個 ${item.name}`, "Box");
        }
        closeModal();
    };

    const handleCaveDecision = (enter: boolean) => {
        closeModal();
        if (!enter) {
            addLog(`第 ${day} 天：皮卡丘決定繞過神秘洞穴，安全第一。`, "info");
            setGameState('idle');
            return;
        }
        const outcome = Math.random();
        const dailyExp = 15 + day * 2;
        if (outcome < 0.4) { 
             const minPct = 0.15;
             const maxPct = 0.30;
             const dmgPct = minPct + Math.random() * (maxPct - minPct);
             const dmg = Math.max(1, Math.floor(player.hp * dmgPct));
             const actualDmg = player.hp - dmg <= 0 ? player.hp - 1 : dmg;
             if (actualDmg > 0) {
                 setPlayerBase(p => ({ ...p, hp: p.hp - actualDmg }));
                 addDamage(actualDmg, 'player', false, false);
                 addLog(`💥 洞穴突然崩塌！被落石擊中受到 ${actualDmg} 點傷害！`, "danger");
                 showObtainedToast(`崩塌傷害 -${actualDmg}`, "Hammer"); 
             }
             grantExp(Math.floor(dailyExp/2));
        } else { 
            const rewardType = Math.random();
            if (rewardType < 0.4) { 
                const gold = Math.floor(500 + Math.random() * 301);
                setPlayerBase(p => ({ ...p, gold: p.gold + gold, stats: {...p.stats, totalGold: (p.stats.totalGold || 0) + gold} }));
                addLog(`💰 洞穴深處發現古代金幣堆！獲得 ${gold} 金幣。`, "success");
                showObtainedToast(`獲得 ${gold} 金幣`, "Coins");
            } else if (rewardType < 0.7) { 
                const potionType = Math.random();
                if (potionType < 0.5) {
                    setPlayerBase(p => ({ ...p, potions: p.potions + 1 }));
                    addLog(`🧪 在祭壇上發現了一瓶生命藥水！`, "success");
                    showObtainedToast("獲得生命藥水", "Coffee");
                } else {
                     setPlayerBase(p => ({ ...p, doublePotions: p.doublePotions + 1 }));
                     addLog(`⚔️ 發現了一瓶稀有的連擊藥水！`, "success");
                     showObtainedToast("獲得連擊藥水", "Swords");
                }
            } else { 
                let newItem = generateScaledItem(ITEM_POOL[Math.floor(Math.random() * ITEM_POOL.length)], day, player.level);
                setInventory(prev => [...prev, newItem]);
                setNewItems(prev => [...prev, newItem.uid]);
                const rarityColor = getRarityColor(newItem.rarity);
                addLog(<span>💎 發現隱藏寶箱！獲得 <span className={`${rarityColor} font-bold`}>[Lv.{newItem.level} {newItem.name}]</span>！</span>, "special");
                showObtainedToast("發現稀有寶藏", "Box");
            }
            grantExp(dailyExp);
        }
        setGameState('idle');
    };

    const handleStatChange = (stat: 'atk'|'def'|'hp', delta: number) => {
        setModal(prev => {
            if (!prev || prev.type !== 'stat_allocation') return prev;
            const { tempAllocated, tempPoints } = prev as any;
            
            if (delta > 0 && tempPoints > 0) {
                return { 
                    ...prev, 
                    tempAllocated: { ...tempAllocated, [stat]: tempAllocated[stat] + 1 },
                    tempPoints: tempPoints - 1
                };
            } else if (delta < 0 && tempAllocated[stat] > 0) {
                return { 
                    ...prev, 
                    tempAllocated: { ...tempAllocated, [stat]: tempAllocated[stat] - 1 },
                    tempPoints: tempPoints + 1
                };
            }
            return prev;
        });
    };

    const resetStats = () => {
        setModal(prev => {
            if (!prev) return null;
            const totalAllocated = Object.values(playerBase.allocated).reduce((a: number, b: number) => a + b, 0);
            const totalPoints = playerBase.statPoints + totalAllocated;
            return {
                ...prev,
                tempAllocated: { atk: 0, def: 0, hp: 0 },
                tempPoints: totalPoints
            }
        });
        showObtainedToast(`屬性已重置`, "History");
    };

    const confirmStats = () => {
        if (!modal) return;
        setPlayerBase(prev => ({
            ...prev,
            allocated: modal.tempAllocated,
            statPoints: modal.tempPoints
        }));
        closeModal();
        showObtainedToast("屬性更新", "Check");
    };

    const handleBackupRestore = () => {
        showModal({ type: 'data_transfer', mode: 'menu' });
    };

    const handleDeleteSave = (e: React.MouseEvent) => {
        e.stopPropagation();
        showModal({
            type: 'confirm',
            title: '刪除紀錄',
            msg: '確定要刪除冒險紀錄嗎？此動作無法復原。',
            onConfirm: () => {
                safeLocalStorage.removeItem('pikachu_save');
                setHasSave(false);
                closeModal();
                showObtainedToast("紀錄已刪除", "Trash");
            }
        });
    };

    const getExportData = () => {
        try {
            let dataStr = safeLocalStorage.getItem('pikachu_save');
            if (!dataStr && hasSave) {
                dataStr = JSON.stringify(getSaveObject());
            }
            if(!dataStr) return null;
            return btoa(unescape(encodeURIComponent(dataStr)));
        } catch(e) { return null; }
    };

    const handleCopySaveToClipboard = () => {
        const dataStr = getExportData();
        if (!dataStr) {
            alert("無法產生存檔代碼，請確認是否已有遊戲進度。");
            return;
        }
        navigator.clipboard.writeText(dataStr).then(() => {
            showObtainedToast("存檔代碼已複製", "Copy");
        }, () => {
            alert("複製失敗，請手動複製。");
        });
    };

    const downloadSaveFile = () => {
        const dataStr = getExportData();
        if (!dataStr) {
            alert("無法產生存檔資料，請確認是否已有遊戲進度。");
            return;
        }
        const blob = new Blob([dataStr], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const date = new Date().toISOString().slice(0, 10);
        a.download = `Pikachu_Save_Day${day}_${date}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showObtainedToast("存檔已下載", "Save");
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            handleImportData(content);
        };
        reader.readAsText(file);
        event.target.value = '';
    };

    const handleImportData = (code: string) => {
        try {
            const json = decodeURIComponent(escape(atob(code)));
            const data = JSON.parse(json);
            if(data && data.playerBase) {
                safeLocalStorage.setItem('pikachu_save', json);
                setHasSave(true);
                closeModal();
                showObtainedToast("存檔匯入成功", "Check");
                setTimeout(() => loadGame(), 500);
            } else {
                alert("無效的存檔檔案！內容格式不符。");
            }
        } catch(e) {
            alert("檔案讀取失敗！請確認這是有效的皮卡丘大冒險存檔。");
        }
    };

    return (
        <div className="game-wrapper">
            <div className="phone-screen shadow-2xl habby-shadow" style={{ transform: `scale(${scale})` }}>
                {view === 'menu' ? (
                    <GameMenu 
                        hasSave={hasSave}
                        onLoad={loadGame}
                        onReset={resetGame}
                        onDeleteSave={handleDeleteSave}
                        onBackupRestore={handleBackupRestore}
                    />
                ) : (
                    <>
                        <Header 
                            player={player}
                            isAutoAttack={isAutoAttack}
                            autoSave={autoSave}
                            setAutoSave={setAutoSave}
                            setView={setView}
                            showModal={showModal}
                            saveGame={saveGame}
                            setNewItems={setNewItems}
                        />
                        <StatusPanel 
                            player={player}
                            playerDoubleStrikeTurns={playerDoubleStrikeTurns}
                            playerBlessedTurns={playerBlessedTurns}
                        />
                        <AdventureScene 
                            gameState={gameState}
                            enemies={enemies}
                            player={player}
                            damages={damages}
                            needsResume={needsResume}
                            setNeedsResume={setNeedsResume}
                            activeEnemyUid={activeEnemyUid}
                            playerAction={playerAction}
                        />
                        <GameLogs 
                            logs={logs}
                            day={day}
                            enemies={enemies}
                        />
                        <ControlPanel 
                            gameState={gameState}
                            needsResume={needsResume}
                            combatStep={combatStep}
                            playerAction={playerAction}
                            turnLock={turnLock}
                            isAutoAttack={isAutoAttack}
                            isAutoAdventure={isAutoAdventure}
                            setIsAutoAttack={setIsAutoAttack}
                            setIsAutoAdventure={setIsAutoAdventure}
                            handlePlayerAttack={handlePlayerAttack}
                            handleRun={handleRun}
                            handleNextStep={handleNextStep}
                            setView={setView}
                            setInventoryTab={setInventoryTab}
                            playerBase={playerBase}
                            usePotion={usePotion}
                            setAutoPotionEnabled={setAutoPotionEnabled}
                            autoPotionEnabled={autoPotionEnabled}
                        />
                    </>
                )}
                
                {/* Overlay Views */}
                {view === 'inventory' && (
                    <InventoryView 
                        inventory={inventory}
                        equipped={equipped}
                        player={player}
                        upgradeTarget={upgradeTarget}
                        fodderIds={fodderIds}
                        newItems={newItems}
                        inventoryTab={inventoryTab}
                        highlightedSlot={highlightedSlot}
                        setUpgradeTarget={setUpgradeTarget}
                        setFodderIds={setFodderIds}
                        setInventoryTab={setInventoryTab}
                        setView={setView}
                        setNewItems={setNewItems}
                        handleItemClick={handleItemClick}
                        handleQuickUpgrade={handleQuickUpgrade}
                        handleQuickSell={handleQuickSell}
                        executeUpgrade={executeUpgrade}
                        toggleFodder={toggleFodder}
                        showModal={showModal}
                        playerBase={playerBase}
                        filteredInventory={filteredInventory}
                    />
                )}
                {view === 'shop' && (
                    <ShopView 
                        player={player}
                        setView={setView}
                        showModal={showModal}
                    />
                )}
                
                {/* Modals */}
                {modal && (
                    <ModalManager 
                        modal={modal}
                        player={player}
                        closeModal={closeModal}
                        setModal={setModal}
                        confirmPurchase={confirmPurchase}
                        handleStatChange={handleStatChange}
                        resetStats={resetStats}
                        confirmStats={confirmStats}
                        setPlayerBase={setPlayerBase}
                        handleCaveDecision={handleCaveDecision}
                        downloadSaveFile={downloadSaveFile}
                        handleFileImport={handleFileImport}
                        handleLevelUpChoice={handleLevelUpChoice}
                        levelUpOptions={levelUpOptions}
                        handleCopySaveToClipboard={handleCopySaveToClipboard}
                        handleImportData={handleImportData}
                    />
                )}
                
                {toast && (
                        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] obtained-toast flex flex-col items-center pointer-events-none">
                        <div className="bg-black/80 text-white px-6 py-4 rounded-2xl backdrop-blur-md shadow-xl flex flex-col items-center gap-2 border border-white/20">
                            {toast.icon && <Icon name={toast.icon} size={32} className="text-amber-400 mb-1" />}
                            <div className="font-black text-lg text-center">{toast.text}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
