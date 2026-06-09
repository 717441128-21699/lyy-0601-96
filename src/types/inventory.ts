import type { StatType } from './player';
import type { ScenarioType } from './game';

export type ItemCategory = 'consumable' | 'tool' | 'medical' | 'communication';

export type ItemRarity = 'common' | 'uncommon' | 'rare';

export interface ItemEffect {
  type: StatType | 'teammate_health' | 'time' | 'score';
  value: number;
  target?: 'self' | 'teammate';
  duration?: number;
}

export interface Item {
  id: string;
  name: string;
  emoji: string;
  description: string;
  category: ItemCategory;
  rarity: ItemRarity;
  maxStack: number;
  effects: ItemEffect[];
  usable: boolean;
  useCondition?: string;
  knowledgePoint?: string;
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
  acquiredAt: number;
  used: boolean;
  scenario?: ScenarioType;
  roomId?: string;
}
