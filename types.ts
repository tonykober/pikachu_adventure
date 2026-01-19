
import { ReactNode } from 'react';

export type Rarity = 'Common' | 'Rare' | 'Legendary';
export type Slot = 'weapon' | 'head' | 'body' | 'shoes' | 'ring' | 'trinket';

export interface GameEffect {
  type: string;
  name: string;
  desc?: string;
  val?: number;
  color?: string;
  icon?: string;
  getDesc?: (lvl: number, val?: number) => string;
  exclusive?: boolean;
}

export interface Item {
  id: string;
  uid: string;
  name: string;
  slot: Slot;
  atk?: number;
  def?: number;
  hp?: number;
  evade?: number;
  icon: string;
  rarity: Rarity;
  price: number;
  level: number;
  exp: number;
  effects?: GameEffect[];
  // For shop/fodder logic
  type?: string; 
  chestType?: string;
  desc?: string;
}

export interface Enemy {
  uid: string;
  name: string;
  icon: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  evade: number;
  rank: number; // 0: Normal, 1: Elite, 2: Boss
  paralyzedTurns: number;
  burnTurns: number;
  weakenedTurns: number;
}

export interface Achievement {
  id: string;
  category: string;
  target: number;
  title: string;
  desc: string;
  buff: Partial<{ atk: number; def: number; hp: number; crit: number; evade: number }>;
  buffDesc: string;
}

export interface PlayerStats {
  kills: number;
  totalGold: number;
  upgrades: number;
  maxDay: number;
}

export interface PlayerBase {
  level: number;
  initialStats: { atk: number; def: number; hp: number };
  allocated: { atk: number; def: number; hp: number };
  statPoints: number;
  hp: number;
  maxHp: number;
  atk?: number;
  def?: number;
  gold: number;
  exp: number;
  maxExp: number;
  crit: number;
  evade: number;
  potions: number;
  paralyzePotions: number;
  doublePotions: number;
  stats: PlayerStats;
  unlockedTitles: string[];
  title: string;
  nextBattleBlessing: boolean;
}

export interface ChangeLog {
    ver: string;
    date: string;
    changes: string[];
}

export interface ShopItem {
    id: string;
    name: string;
    price: number;
    desc: string;
    icon: string;
    type: 'consumable' | 'chest';
    chestType?: 'random' | 'weapon' | 'armor' | 'accessory';
}

export type GameState = 'idle' | 'walking' | 'combat' | 'levelup' | 'menu';

export interface DamageLog {
    id: string;
    val: number;
    side: 'player' | 'enemy';
    isCrit: boolean;
    isMiss: boolean;
    targetUid?: string | null;
}

export interface GameLog {
    id: string;
    text: string | ReactNode;
    type: string;
}

export interface ModalData {
    type: string;
    [key: string]: any;
}