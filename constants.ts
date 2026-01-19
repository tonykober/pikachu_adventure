
import { Achievement, Slot, GameEffect, ShopItem, ChangeLog, Item } from './types';

export const VERSION = "v3.60.7";

export const CHANGE_LOGS: ChangeLog[] = [
    {
       ver: "v3.60.7",
       date: "2026-01-10 18:15",
       changes: [
           "介面：更新日誌顯示優化，現在僅顯示最近的 5 筆更新紀錄，保持介面簡潔。",
       ]
   },
    {
       ver: "v3.60.6",
       date: "2026-01-10 18:00",
       changes: [
           "介面：主選單更新日誌優化，隱藏日期顯示以節省空間，聚焦於版本與內容。",
       ]
   },
    {
       ver: "v3.60.5",
       date: "2026-01-10 17:45",
       changes: [
           "系統：存檔備份功能升級，新增「代碼存取」模式。",
           "功能：現在可以直接「複製存檔代碼」或「貼上代碼」來轉移進度，方便跨裝置使用。",
       ]
   },
    {
       ver: "v3.60.4",
       date: "2026-01-10 17:30",
       changes: [
           "系統：裝備屬性機制升級，現在「頭部」與「身體」部位的裝備也能獲得隨機特殊屬性（反擊、回春、吸血等）。",
           "平衡：維持「爆發」為戒指專屬，「幻影」為鞋子專屬的設定。",
       ]
   },
    {
       ver: "v3.60.3",
       date: "2026-01-10 17:15",
       changes: [
           "修正：解決戰鬥中敵人死亡時未正確播放淡出動畫的問題。",
           "修正：修復後排敵人死亡後殘留在場上（半透明）的視覺錯誤。",
           "優化：微調戰鬥勝利的結算時機，確保所有敵人離場動畫播放完畢。",
       ]
   },
    {
       ver: "v3.60.2",
       date: "2026-01-10 17:00",
       changes: [
           "系統：修正冒險起始天數，現在遊戲會從 Day 1 開始。",
           "視覺：修正複數敵人戰鬥時，後排敵人攻擊動畫無法正確移動到面前的問題。",
           "優化：調整戰鬥勝利結算流程，確保敵人死亡的淡出效果能完整演出。",
       ]
   },
    {
       ver: "v3.60.1",
       date: "2026-01-10 16:45",
       changes: [
           "介面：調整主選單更新資訊欄高度，解決遮擋按鈕的問題。",
           "系統：即時同步 Google AI Studio 的最新修改紀錄。",
       ]
   },
    {
       ver: "v3.60.0",
       date: "2026-01-10 16:30",
       changes: [
           "系統：建立自動更新紀錄機制，主選單即時同步 Google AI Studio 的修改內容。",
           "介面：優化背包與裝備介面，放大數值與文字顯示，並強制不換行以提升易讀性。",
           "優化：屬性面板佈局調整，增加數值顯示的清晰度。",
       ]
   },
    {
       ver: "v3.59.0",
       date: "2026-01-10 15:00",
       changes: [
           "介面：裝備卡片不再顯示閃避與暴擊率的比較，僅保留基本屬性 (ATK/DEF/HP)。",
           "優化：冒險日誌的天數顯示現在會與頂部資訊列及冒險進度即時同步。",
       ]
   },
    {
       ver: "v3.58.0",
       date: "2026-01-10 14:30",
       changes: [
           "平衡：洞穴探險的金幣獎勵調整為 500~800 之間的隨機金額。",
           "優化：大幅縮短戰鬥勝利後的結算等待時間，讓節奏更流暢。",
       ]
   },
    {
       ver: "v3.57.0",
       date: "2026-01-10 14:00",
       changes: [
           "視覺：修正怪力 (Machamp) 的戰鬥圖示方向，現在會正確面向玩家。",
           "優化：調整戰鬥流程，確保敵人在死亡淡出動畫完全結束後，才會進行下一個動作，解決複數敵人戰鬥時的視覺殘留問題。",
       ]
   },
    {
       ver: "v3.56.0",
       date: "2026-01-10 13:30",
       changes: [
           "平衡：菁英與首領裝備掉落率調整為 70% (原為 100%)。",
           "系統：冒險里程碑獎勵調整為每 30 天發放一次 (原為 20 天)。",
           "內容：新增多種敵人與首領 (耿鬼、卡比獸、班基拉斯等)。",
       ]
   },
    {
       ver: "v3.55.0",
       date: "2026-01-10 12:00",
       changes: [
           "系統：重製裝備特效機制，所有特殊屬性現在都擁有浮動的觸發機率。",
           "平衡：全體攻擊改為 60%~80% 機率觸發。",
           "平衡：回春術改為每回合 30%~40% 機率觸發，不再限制回合。",
           "平衡：吸血、反擊、異常狀態等屬性皆調整為隨機機率區間。",
       ]
   },
    {
       ver: "v3.54.0",
       date: "2026-01-09 21:30",
       changes: [
           "介面：商店售價按鈕優化，數字與圖示放大至 14px，提升辨識度。",
       ]
   },
    {
       ver: "v3.53.0",
       date: "2026-01-09 21:00",
       changes: [
           "優化：背景捲動現在在停止移動或進入戰鬥時會暫停而非重置位置，提升視覺連續性。",
           "視覺：修正山脈圖案底部與地面銜接處浮空的問題。",
       ]
   }
];

export const ENEMIES_DATA = [
    { name: "百變怪", icon: "132", hp: 45, atk: 8, def: 2, evade: 0.02, rank: 0 },
    { name: "小拉達", icon: "19", hp: 35, atk: 7, def: 1, evade: 0.02, rank: 0 },
    { name: "喵喵", icon: "52", hp: 40, atk: 8, def: 1, evade: 0.02, rank: 0 },
    { name: "超音蝠", icon: "41", hp: 30, atk: 9, def: 0, evade: 0.05, rank: 0 },
    { name: "鬼斯", icon: "92", hp: 25, atk: 12, def: 0, evade: 0.08, rank: 0 },
    { name: "鯉魚王", icon: "129", hp: 20, atk: 5, def: 0, evade: 0.0, rank: 0 },
    { name: "可達鴨", icon: "54", hp: 50, atk: 8, def: 3, evade: 0.01, rank: 0 },
    { name: "猴怪", icon: "56", hp: 45, atk: 11, def: 2, evade: 0.03, rank: 0 },
    
    { name: "火爆猴", icon: "57", hp: 120, atk: 18, def: 8, evade: 0.05, rank: 1 },
    { name: "黑魯加", icon: "229", hp: 180, atk: 22, def: 10, evade: 0.05, rank: 1 },
    { name: "大岩蛇", icon: "95", hp: 250, atk: 15, def: 25, evade: 0.0, rank: 1 },
    { name: "飛天螳螂", icon: "123", hp: 140, atk: 30, def: 5, evade: 0.10, rank: 1 },
    { name: "耿鬼", icon: "94", hp: 160, atk: 28, def: 5, evade: 0.15, rank: 1 },
    { name: "怪力", icon: "68", hp: 200, atk: 25, def: 12, evade: 0.02, rank: 1 },
    { name: "風速狗", icon: "59", hp: 190, atk: 24, def: 10, evade: 0.06, rank: 1 },

    { name: "噴火龍", icon: "6", hp: 450, atk: 40, def: 18, evade: 0.05, rank: 2 },
    { name: "快龍", icon: "149", hp: 600, atk: 45, def: 25, evade: 0.05, rank: 2 },
    { name: "暴鯉龍", icon: "130", hp: 550, atk: 48, def: 20, evade: 0.03, rank: 2 },
    { name: "卡比獸", icon: "143", hp: 800, atk: 35, def: 30, evade: 0.0, rank: 2 },
    { name: "班基拉斯", icon: "248", hp: 700, atk: 50, def: 40, evade: 0.02, rank: 2 }
];

export const ITEM_POOL: Partial<Item>[] = [
    // Weapons
    { id: 'item_w1', name: "鏽跡木劍", slot: "weapon", atk: 5, icon: "Sword", rarity: "Common", price: 100 },
    { id: 'item_w2', name: "精鋼長劍", slot: "weapon", atk: 18, icon: "Sword", rarity: "Rare", price: 300 },
    { id: 'item_w3', name: "勇者之劍", slot: "weapon", atk: 35, icon: "Sword", rarity: "Legendary", price: 800 },
    { id: 'item_w4', name: "雷霆戰錘", slot: "weapon", atk: 25, icon: "Hammer", rarity: "Rare", price: 400 },
    
    // Bodies
    { id: 'item_b1', name: "破舊皮甲", slot: "body", def: 3, icon: "Shirt", rarity: "Common", price: 100 },
    { id: 'item_b2', name: "冒險者胸甲", slot: "body", def: 12, icon: "Shirt", rarity: "Rare", price: 350 },
    { id: 'item_b3', name: "秘銀鎧甲", slot: "body", def: 25, icon: "Shirt", rarity: "Legendary", price: 900 },
    { id: 'item_b4', name: "暗影披風", slot: "body", def: 8, evade: 0.05, icon: "Shirt", rarity: "Rare", price: 400 },
    
    // Heads
    { id: 'item_h1', name: "破損草帽", slot: "head", def: 2, icon: "Crown", rarity: "Common", price: 80 },
    { id: 'item_h2', name: "騎士頭盔", slot: "head", def: 8, icon: "Crown", rarity: "Rare", price: 280 },
    { id: 'item_h3', name: "龍鱗戰盔", slot: "head", def: 18, icon: "Crown", rarity: "Legendary", price: 750 },
    
    // Accessories (Ring/Trinket)
    { id: 'item_r1', name: "銅製戒指", slot: "ring", atk: 3, icon: "Gem", rarity: "Common", price: 120 },
    { id: 'item_r2', name: "力量指環", slot: "ring", atk: 10, icon: "Gem", rarity: "Rare", price: 350 },
    { id: 'item_t1', name: "幸運護符", slot: "trinket", hp: 50, icon: "Zap", rarity: "Rare", price: 400 },
    { id: 'item_t2', name: "天使項鍊", slot: "trinket", hp: 150, icon: "Zap", rarity: "Legendary", price: 800 },
    
    // Shoes
    { id: 'item_s1', name: "布底鞋", slot: "shoes", def: 1, icon: "Footprints", rarity: "Common", price: 80 },
    { id: 'item_s2', name: "迅捷之靴", slot: "shoes", def: 4, evade: 0.03, icon: "Footprints", rarity: "Rare", price: 300 },
    { id: 'item_s3', name: "重裝戰靴", slot: "shoes", def: 10, icon: "Footprints", rarity: "Rare", price: 350 }
];

export const ACHIEVEMENT_CATEGORIES: Record<string, string> = {
    combat: "⚔️ 戰鬥大師",
    adventure: "🌲 冒險生存",
    wealth: "💰 財富大亨",
    growth: "🔨 鍛造職人"
};

export const ACHIEVEMENTS: Achievement[] = [
    // Combat
    { id: 'kill_10', category: 'combat', target: 10, title: '見習獵人', desc: '累計擊敗 10 隻敵人', buff: { atk: 2 }, buffDesc: '攻擊+2' },
    { id: 'kill_50', category: 'combat', target: 50, title: '戰鬥專家', desc: '累計擊敗 50 隻敵人', buff: { atk: 5 }, buffDesc: '攻擊+5' },
    { id: 'kill_100', category: 'combat', target: 100, title: '百人斬', desc: '累計擊敗 100 隻敵人', buff: { atk: 10 }, buffDesc: '攻擊+10' },
    { id: 'kill_500', category: 'combat', target: 500, title: '戰場修羅', desc: '累計擊敗 500 隻敵人', buff: { atk: 25 }, buffDesc: '攻擊+25' },
    { id: 'kill_1000', category: 'combat', target: 1000, title: '傳說勇者', desc: '累計擊敗 1000 隻敵人', buff: { atk: 50 }, buffDesc: '攻擊+50' },
    { id: 'kill_2000', category: 'combat', target: 2000, title: '不朽傳奇', desc: '累計擊敗 2000 隻敵人', buff: { atk: 80, crit: 0.05 }, buffDesc: '攻擊+80, 暴擊+5%' },
    { id: 'kill_5000', category: 'combat', target: 5000, title: '戰神', desc: '累計擊敗 5000 隻敵人', buff: { atk: 150, crit: 0.1 }, buffDesc: '攻擊+150, 暴擊+10%' },
    
    // Adventure
    { id: 'day_10', category: 'adventure', target: 10, title: '露營愛好者', desc: '累計存活 10 天', buff: { hp: 20 }, buffDesc: '生命+20' },
    { id: 'day_50', category: 'adventure', target: 50, title: '荒野求生', desc: '累計存活 50 天', buff: { hp: 50 }, buffDesc: '生命+50' },
    { id: 'day_100', category: 'adventure', target: 100, title: '傳奇冒險家', desc: '累計存活 100 天', buff: { hp: 100, def: 5 }, buffDesc: '生命+100, 防禦+5' },
    { id: 'day_200', category: 'adventure', target: 200, title: '永恆行者', desc: '累計存活 200 天', buff: { hp: 200, def: 10 }, buffDesc: '生命+200, 防禦+10' },
    { id: 'day_365', category: 'adventure', target: 365, title: '歲月見證者', desc: '累計存活 365 天', buff: { hp: 500, def: 20 }, buffDesc: '生命+500, 防禦+20' },
    { id: 'day_500', category: 'adventure', target: 500, title: '時光領主', desc: '累計存活 500 天', buff: { hp: 1000, def: 50 }, buffDesc: '生命+1000, 防禦+50' },

    // Wealth (Cumulative Gold)
    { id: 'gold_2000', category: 'wealth', target: 2000, title: '第一桶金', desc: '累計獲得 2000 金幣', buff: { hp: 10 }, buffDesc: '生命+10' },
    { id: 'gold_10000', category: 'wealth', target: 10000, title: '揮金如土', desc: '累計獲得 10000 金幣', buff: { hp: 30 }, buffDesc: '生命+30' },
    { id: 'gold_50000', category: 'wealth', target: 50000, title: '富可敵國', desc: '累計獲得 50000 金幣', buff: { hp: 50 }, buffDesc: '生命+50' },
    { id: 'gold_100000', category: 'wealth', target: 100000, title: '財富榜首', desc: '累計獲得 10萬 金幣', buff: { hp: 100, evade: 0.02 }, buffDesc: '生命+100, 閃避+2%' },
    { id: 'gold_500000', category: 'wealth', target: 500000, title: '金幣之王', desc: '累計獲得 50萬 金幣', buff: { hp: 300, evade: 0.05 }, buffDesc: '生命+300, 閃避+5%' },
    { id: 'gold_1000000', category: 'wealth', target: 1000000, title: '財神爺', desc: '累計獲得 100萬 金幣', buff: { hp: 800, evade: 0.1 }, buffDesc: '生命+800, 閃避+10%' },

    // Growth (Upgrades)
    { id: 'upgrade_10', category: 'growth', target: 10, title: '敲敲打打', desc: '累計強化裝備 10 次', buff: { def: 2 }, buffDesc: '防禦+2' },
    { id: 'upgrade_50', category: 'growth', target: 50, title: '神匠工藝', desc: '累計強化裝備 50 次', buff: { def: 10 }, buffDesc: '防禦+10' },
    { id: 'upgrade_100', category: 'growth', target: 100, title: '鍛造大師', desc: '累計強化裝備 100 次', buff: { def: 20 }, buffDesc: '防禦+20' },
    { id: 'upgrade_200', category: 'growth', target: 200, title: '傳說鐵匠', desc: '累計強化裝備 200 次', buff: { def: 50 }, buffDesc: '防禦+50' },
    { id: 'upgrade_500', category: 'growth', target: 500, title: '神之手', desc: '累計強化裝備 500 次', buff: { def: 100, atk: 50 }, buffDesc: '防禦+100, 攻擊+50' },
];

export const SLOT_MAP: Record<Slot, string> = {
    weapon: '武器', head: '頭部', body: '身體', 
    shoes: '鞋子', ring: '戒指', trinket: '護符'
};

export const AOE_EFFECT: GameEffect = {
    type: 'aoe',
    name: "全體攻擊",
    desc: "攻擊有機率擊中所有敵人",
    getDesc: (lvl, val) => `普通攻擊 ${Math.round((val||0.7)*100)}% 機率擊中所有敵人`,
    icon: "Swords",
    color: "text-purple-300",
    exclusive: true
};

export const WEAPON_EFFECTS: GameEffect[] = [
    { 
        type: 'paralyze', 
        name: "麻痺", 
        desc: "攻擊有機率麻痺敵人",
        getDesc: (lvl, val) => `攻擊時 ${Math.round((val||0.2)*100)}% 機率麻痺敵人 1 回合`,
        icon: "Zap", 
        color: "text-yellow-300"
    },
    { 
        type: 'fire', 
        name: "燃燒", 
        desc: "攻擊有機率燃燒敵人",
        getDesc: (lvl, val) => `攻擊時 ${Math.round((val||0.25)*100)}% 機率燃燒敵人 3 回合`, 
        icon: "Flame", 
        color: "text-orange-300"
    },
    { 
        type: 'vampire', 
        name: "吸血", 
        desc: "攻擊有機率吸血",
        getDesc: (lvl, val) => `攻擊時 ${Math.round((val||0.35)*100)}% 機率吸取 10% 傷害為生命`, 
        icon: "Droplet", 
        color: "text-red-300"
    },
    { 
        type: 'regen', 
        name: "回春", 
        desc: "回合開始機率恢復生命",
        getDesc: (lvl, val) => `每回合 ${Math.round((val||0.35)*100)}% 機率恢復 5% 最大生命`,
        icon: "HeartPulse", 
        color: "text-emerald-300"
    },
    { 
        type: 'counter', 
        name: "反擊", 
        desc: "受擊有機率反擊",
        getDesc: (lvl, val) => `受擊時 ${Math.round((val||0.2)*100)}% 機率反擊 80% 傷害`,
        icon: "Swords", 
        color: "text-indigo-300"
    },
    { 
        type: 'weakness', 
        name: "虛弱", 
        desc: "攻擊有機率虛弱敵人",
        getDesc: (lvl, val) => `攻擊時 ${Math.round((val||0.15)*100)}% 機率虛弱敵人 2 回合`,
        icon: "Skull", 
        color: "text-slate-400"
    }
];

export const SHOP_ITEMS: ShopItem[] = [
    { id: 'shop_1', name: "大瓶生命藥水", price: 150, desc: "購買後存入補血罐", icon: "Coffee", type: "consumable" },
    { id: 'shop_6', name: "麻痺藥水", price: 250, desc: "戰鬥中使用，麻痺敵人 2 回合", icon: "Zap", type: "consumable" },
    { id: 'shop_7', name: "連擊藥水", price: 300, desc: "戰鬥中使用，2回合內攻擊2次", icon: "Swords", type: "consumable" },
    { id: 'shop_3', name: "神秘裝備箱", price: 400, desc: "隨機獲得一件裝備", icon: "Box", type: "chest", chestType: "random" },
    { id: 'shop_weapon', name: "勇者武器箱", price: 500, desc: "隨機獲得一件武器", icon: "Sword", type: "chest", chestType: "weapon" },
    { id: 'shop_armor', name: "堅韌防具箱", price: 350, desc: "隨機獲得一件防具 (頭/身/腳)", icon: "Shield", type: "chest", chestType: "armor" },
    { id: 'shop_acc', name: "閃耀飾品箱", price: 400, desc: "隨機獲得一件飾品", icon: "Gem", type: "chest", chestType: "accessory" }
];

export const BACKGROUNDS = ['sky_mountain_grass', 'desert_mode', 'cave_mode'];
export const POINTS_PER_LEVEL = 3;
