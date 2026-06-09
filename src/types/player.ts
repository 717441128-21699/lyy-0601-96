import type { InventoryItem } from './inventory';

export type TeammateStatus = 'normal' | 'injured' | 'unconscious' | 'rescued';

export type StatType = 'health' | 'stamina' | 'morale';

export interface PlayerStats {
  decisionMaking: number;
  knowledge: number;
  teamwork: number;
  survival: number;
}

export interface Teammate {
  id: string;
  name: string;
  avatar: string;
  health: number;
  maxHealth: number;
  status: TeammateStatus;
  injury?: string;
  injuryDescription?: string;
  rescueTime?: number;
  rescueItem?: string;
  position: string;
}

export interface PlayerState {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  morale: number;
  maxMorale: number;
  stats: PlayerStats;
  teammates: Teammate[];
  inventory: InventoryItem[];
  isAlive: boolean;
  rescued: boolean;
}

export interface StatChange {
  type: StatType;
  amount: number;
  reason: string;
  timestamp: number;
}
