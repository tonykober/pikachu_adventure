
import { Item, Rarity, Slot, GameEffect } from '../types';
import { ITEM_POOL, WEAPON_EFFECTS, AOE_EFFECT } from '../constants';

export const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

export const getRarityColor = (r: Rarity) => r === 'Legendary' ? 'text-amber-400' : r === 'Rare' ? 'text-blue-400' : 'text-slate-200';

export const formatGold = (num: number) => num >= 10000 ? (Math.floor(num / 1000)) + 'K' : num;

export const getExpReq = (level: number) => Math.floor(150 * level);

export const getItemStats = (item: Item) => {
    const lvl = item.level || 1;
    const multiplier = 1 + (lvl - 1) * 0.15; 
    return {
        atk: item.atk ? Math.floor(item.atk * multiplier) : 0,
        def: item.def ? Math.floor(item.def * multiplier) : 0,
        hp: item.hp ? Math.floor(item.hp * multiplier) : 0,
        evade: item.evade || 0 
    };
};

export const getEffectChance = (type: string) => {
    switch(type) {
        case 'aoe': return 0.6 + Math.random() * 0.2; // 60%~80%
        case 'counter': return 0.15 + Math.random() * 0.1; // 15%~25%
        case 'weakness': return 0.1 + Math.random() * 0.1; // 10%~20%
        case 'fire': return 0.2 + Math.random() * 0.1; // 20%~30%
        case 'paralyze': return 0.15 + Math.random() * 0.1; // 15%~25%
        case 'vampire': return 0.3 + Math.random() * 0.1; // 30%~40%
        case 'regen': return 0.3 + Math.random() * 0.1; // 30%~40%
        default: return 0.1;
    }
};

export const getEffectDesc = (effectOrType: GameEffect | string, level = 1) => {
    const type = typeof effectOrType === 'string' ? effectOrType : effectOrType.type;
    const effectObj = typeof effectOrType === 'object' ? effectOrType : null;

    if (type === 'crit_burst' && effectObj) return `暴擊率 +${((effectObj.val || 0) * 100).toFixed(1)}%`;
    if (type === 'evade_phantom' && effectObj) return `閃避率 +${((effectObj.val || 0) * 100).toFixed(1)}%`;

    if (type === 'aoe') {
        const val = effectObj && effectObj.val ? effectObj.val : 0.7;
        return AOE_EFFECT.getDesc ? AOE_EFFECT.getDesc(level, val) : '';
    }
    
    const def = WEAPON_EFFECTS.find(e => e.type === type);
    if (def && def.getDesc) {
        const val = effectObj && effectObj.val ? effectObj.val : 0.2; // default fallback
        return def.getDesc(level, val);
    }
    return "未知效果";
};

export const addRandomEffects = (item: Item, count = 1, isLegendary = false): Item => {
    const newEffects = item.effects ? [...item.effects] : [];

    if (item.slot === 'ring') {
         if (!newEffects.some(e => e.type === 'crit_burst')) {
             if (Math.random() < 0.5 || isLegendary) {
                 const val = 0.20 + Math.random() * 0.15; 
                 newEffects.push({ 
                     type: 'crit_burst', name: '爆發', val: val, color: 'text-pink-400', icon: 'Target' 
                 });
                 count--; 
             }
         }
    }
    else if (item.slot === 'shoes') {
        if (!newEffects.some(e => e.type === 'evade_phantom')) {
             if (Math.random() < 0.5 || isLegendary) {
                 const val = 0.20 + Math.random() * 0.15; 
                 newEffects.push({ 
                     type: 'evade_phantom', name: '幻影', val: val, color: 'text-cyan-400', icon: 'Wind'
                 });
                 count--; 
             }
         }
    }

    // Now including 'head' and 'body' in general effects pool
    const generalEffectSlots = ['weapon', 'trinket', 'ring', 'shoes', 'head', 'body'];

    if (!isLegendary && !generalEffectSlots.includes(item.slot)) return item;
    
    if (isLegendary) {
        if (Math.random() < 0.3) {
            // AOE remains weapon/trinket exclusive
            if (!newEffects.some(e => e.type === 'aoe') && (item.slot === 'weapon' || item.slot === 'trinket')) {
                const val = getEffectChance('aoe');
                newEffects.push({ ...AOE_EFFECT, val });
                count--; 
            }
        }
    }

    if (generalEffectSlots.includes(item.slot)) {
        for (let i = 0; i < count; i++) {
            const availableEffects = WEAPON_EFFECTS.filter(e => !newEffects.some(existing => existing.type === e.type));
            if (availableEffects.length > 0) {
                const baseEffect = availableEffects[Math.floor(Math.random() * availableEffects.length)];
                const val = getEffectChance(baseEffect.type);
                newEffects.push({ ...baseEffect, val });
            }
        }
    }
    
    return { ...item, effects: newEffects };
};

export const generateScaledItem = (baseItem: Partial<Item>, day: number, playerLevel: number, isBossDrop = false): Item => {
    const item = { ...baseItem, uid: generateId(), exp: 0, effects: [] } as Item;
    
    let calculatedLevel = 1 + Math.floor(day / 8);
    const maxLevelAllowed = Math.max(1, Math.floor(playerLevel / 2));
    
    item.level = Math.min(calculatedLevel, maxLevelAllowed);
    
    const rand = Math.random();
    const legendaryChance = isBossDrop ? 0.15 : 0.005; 
    const rareChance = Math.min(0.8, 0.1 + (day * 0.02));
    
    if (rand < legendaryChance) {
        item.rarity = 'Legendary';
        if (item.atk) item.atk = Math.floor(item.atk * 1.5);
        if (item.def) item.def = Math.floor(item.def * 1.5);
        if (item.hp) item.hp = Math.floor(item.hp * 1.5);
        return addRandomEffects(item, 2, true);
    } else if (isBossDrop || rand < rareChance) {
        item.rarity = 'Rare';
        if (item.atk) item.atk = Math.floor(item.atk * 1.25);
        if (item.def) item.def = Math.floor(item.def * 1.25);
        if (item.hp) item.hp = Math.floor(item.hp * 1.25);
        if (isBossDrop || Math.random() < 0.6) {
            return addRandomEffects(item, 1, false);
        }
    } else {
        item.rarity = 'Common';
        if (Math.random() < 0.1) {
            return addRandomEffects(item, 1, false);
        }
    }
    return item;
};

export const getFodderExp = (item: Item, targetSlot: Slot | null) => {
    let base = item.rarity === 'Legendary' ? 400 : item.rarity === 'Rare' ? 150 : 50;
    if (item.effects && item.effects.length > 0) base = Math.floor(base * 1.5);
    else if ((item as any).effect) base = Math.floor(base * 1.5); 
    
    let investedExp = 0;
    const currentLevel = item.level || 1;
    for (let i = 1; i < currentLevel; i++) {
        investedExp += getExpReq(i);
    }
    investedExp += (item.exp || 0);
    
    let total = base + Math.floor(investedExp * 0.8);

    if (targetSlot && item.slot !== targetSlot) {
        total = Math.floor(total * 0.7);
    }

    return total;
};

export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const safeLocalStorage = {
    getItem: (key: string) => { try { return localStorage.getItem(key); } catch (e) { return null; } },
    setItem: (key: string, value: string) => { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } },
    removeItem: (key: string) => { try { localStorage.removeItem(key); return true; } catch (e) { return false; } }
};
