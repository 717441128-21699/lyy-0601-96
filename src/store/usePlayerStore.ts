import { create } from 'zustand';
import type { Teammate, InventoryItem, TeammateStatus, ScenarioType } from '@/types';

interface PlayerState {
  health: number;
  stamina: number;
  morale: number;
  teammates: Teammate[];
  inventory: InventoryItem[];
}

interface PlayerActions {
  updateHealth: (delta: number) => void;
  updateStamina: (delta: number) => void;
  updateMorale: (delta: number) => void;
  healTeammate: (teammateId: string) => void;
  addItem: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string, quantity: number) => void;
  useItem: (itemId: string) => void;
  updateTeammateStatus: (teammateId: string, status: TeammateStatus) => void;
  initializeTeammates: (scenario: ScenarioType) => void;
  resetPlayer: () => void;
}

const initialState: PlayerState = {
  health: 100,
  stamina: 100,
  morale: 100,
  teammates: [],
  inventory: [],
};

export const usePlayerStore = create<PlayerState & PlayerActions>()((set, get) => ({
  ...initialState,

  updateHealth: (delta) => {
    set((state) => ({
      health: Math.max(0, Math.min(100, state.health + delta)),
    }));
  },

  updateStamina: (delta) => {
    set((state) => ({
      stamina: Math.max(0, Math.min(100, state.stamina + delta)),
    }));
  },

  updateMorale: (delta) => {
    set((state) => ({
      morale: Math.max(0, Math.min(100, state.morale + delta)),
    }));
  },

  healTeammate: (teammateId) => {
    set((state) => ({
      teammates: state.teammates.map((teammate) =>
        teammate.id === teammateId
          ? {
              ...teammate,
              health: Math.min(teammate.maxHealth, teammate.health + 30),
              status: 'normal' as TeammateStatus,
            }
          : teammate
      ),
    }));
  },

  addItem: (itemId, quantity) => {
    set((state) => {
      const existingItem = state.inventory.find((item) => item.itemId === itemId);
      if (existingItem) {
        return {
          inventory: state.inventory.map((item) =>
            item.itemId === itemId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }
      return {
        inventory: [
          ...state.inventory,
          {
            itemId,
            quantity,
            acquiredAt: Date.now(),
            used: false,
          },
        ],
      };
    });
  },

  removeItem: (itemId, quantity) => {
    set((state) => ({
      inventory: state.inventory
        .map((item) =>
          item.itemId === itemId
            ? { ...item, quantity: item.quantity - quantity }
            : item
        )
        .filter((item) => item.quantity > 0),
    }));
  },

  useItem: (itemId) => {
    const { inventory } = get();
    const item = inventory.find((i) => i.itemId === itemId);
    if (!item || item.quantity <= 0) return;

    set((state) => ({
      inventory: state.inventory
        .map((i) =>
          i.itemId === itemId ? { ...i, quantity: i.quantity - 1, used: true } : i
        )
        .filter((i) => i.quantity > 0),
    }));
  },

  updateTeammateStatus: (teammateId, status) => {
    set((state) => ({
      teammates: state.teammates.map((teammate) =>
        teammate.id === teammateId ? { ...teammate, status } : teammate
      ),
    }));
  },

  initializeTeammates: (scenario) => {
    const teammates: Record<string, Teammate[]> = {
      earthquake: [
        { id: 't1', name: '小明', avatar: '👦', health: 80, maxHealth: 100, status: 'injured', injury: '腿部擦伤', injuryDescription: '被坠落物砸伤，需要包扎', position: 'hallway' },
        { id: 't2', name: '小红', avatar: '👧', health: 100, maxHealth: 100, status: 'normal', position: 'classroom' },
        { id: 't3', name: '小刚', avatar: '🧑', health: 50, maxHealth: 100, status: 'unconscious', injury: '头部受伤', injuryDescription: '昏迷不醒，需要急救', position: 'staircase' },
      ],
      fire: [
        { id: 't1', name: '小明', avatar: '👦', health: 60, maxHealth: 100, status: 'injured', injury: '吸入浓烟', injuryDescription: '呼吸困难，需要新鲜空气', position: 'hallway' },
        { id: 't2', name: '小红', avatar: '👧', health: 100, maxHealth: 100, status: 'normal', position: 'classroom' },
        { id: 't3', name: '老师', avatar: '👨‍🏫', health: 40, maxHealth: 100, status: 'unconscious', injury: '烧伤', injuryDescription: '手臂被烧伤，昏迷不醒', position: 'office' },
      ],
      rainstorm: [
        { id: 't1', name: '小明', avatar: '👦', health: 70, maxHealth: 100, status: 'injured', injury: '感冒', injuryDescription: '淋湿发烧，需要药物', position: 'hallway' },
        { id: 't2', name: '小红', avatar: '👧', health: 100, maxHealth: 100, status: 'normal', position: 'classroom' },
        { id: 't3', name: '小刚', avatar: '🧑', health: 55, maxHealth: 100, status: 'injured', injury: '扭伤', injuryDescription: '脚踝扭伤，无法行走', position: 'dormitory' },
      ],
    };
    set({ teammates: teammates[scenario] || teammates.earthquake });
  },

  resetPlayer: () => {
    set(initialState);
  },
}));
