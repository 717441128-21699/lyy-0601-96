import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Teammate, InventoryItem, TeammateStatus, ScenarioType } from '@/types';

interface PlayerState {
  health: number;
  stamina: number;
  morale: number;
  teammates: Teammate[];
  inventory: InventoryItem[];
  itemsUsed: number;
  rescuedTeammateIds: string[];
}

interface PlayerActions {
  updateHealth: (delta: number) => void;
  updateStamina: (delta: number) => void;
  updateMorale: (delta: number) => void;
  healTeammate: (teammateId: string) => void;
  addItem: (itemId: string, quantity: number, roomId?: string, scenario?: ScenarioType) => void;
  removeItem: (itemId: string, quantity: number, roomId?: string, scenario?: ScenarioType) => void;
  useItem: (itemId: string, roomId?: string, scenario?: ScenarioType) => void;
  updateTeammateStatus: (teammateId: string, status: TeammateStatus) => void;
  initializeTeammates: (scenario: ScenarioType) => void;
  rescueTeammate: (teammateId: string, rescueItem?: string) => void;
  resetPlayer: () => void;
}

const initialState: PlayerState = {
  health: 100,
  stamina: 100,
  morale: 100,
  teammates: [],
  inventory: [],
  itemsUsed: 0,
  rescuedTeammateIds: [],
};

export const usePlayerStore = create<PlayerState & PlayerActions>()(
  persist(
    (set, get) => ({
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

  addItem: (itemId, quantity, roomId, scenario) => {
    set((state) => {
      const newItems: InventoryItem[] = [];
      for (let i = 0; i < quantity; i++) {
        newItems.push({
          itemId,
          quantity: 1,
          acquiredAt: Date.now() + i,
          used: false,
          roomId,
          scenario,
        });
      }
      return {
        inventory: [...state.inventory, ...newItems],
      };
    });
  },

  removeItem: (itemId, quantity, roomId?, scenario?) => {
    set((state) => {
      let remainingToRemove = quantity;
      const updatedInventory = [...state.inventory]
        .sort((a, b) => a.acquiredAt - b.acquiredAt)
        .map((item) => {
          if (remainingToRemove <= 0) return item;
          if (item.itemId !== itemId) return item;
          if (roomId !== undefined && item.roomId !== roomId) return item;
          if (scenario !== undefined && item.scenario !== scenario) return item;

          const removeAmount = Math.min(item.quantity, remainingToRemove);
          remainingToRemove -= removeAmount;
          return { ...item, quantity: item.quantity - removeAmount };
        })
        .filter((item) => item.quantity > 0);

      return { inventory: updatedInventory };
    });
  },

  useItem: (itemId, roomId?, scenario?) => {
    const { inventory } = get();
    
    const eligibleItems = inventory
      .filter((i) => {
        if (i.itemId !== itemId) return false;
        if (i.quantity <= 0) return false;
        if (roomId !== undefined && i.roomId !== roomId) return false;
        if (scenario !== undefined && i.scenario !== scenario) return false;
        return true;
      })
      .sort((a, b) => a.acquiredAt - b.acquiredAt);

    if (eligibleItems.length === 0) return;

    const targetItem = eligibleItems[0];

    set((state) => ({
      inventory: state.inventory
        .map((i) => {
          if (i.acquiredAt === targetItem.acquiredAt && i.itemId === itemId) {
            return { ...i, quantity: i.quantity - 1, used: true };
          }
          return i;
        })
        .filter((i) => i.quantity > 0),
      itemsUsed: state.itemsUsed + 1,
    }));
  },

  rescueTeammate: (teammateId, rescueItem?) => {
    set((state) => {
      if (state.rescuedTeammateIds.includes(teammateId)) {
        return state;
      }
      return {
        rescuedTeammateIds: [...state.rescuedTeammateIds, teammateId],
        teammates: state.teammates.map((t) =>
          t.id === teammateId
            ? { ...t, status: 'rescued' as TeammateStatus, rescueTime: Date.now(), rescueItem }
            : t
        ),
      };
    });
  },

  updateTeammateStatus: (teammateId, status) => {
    set((state) => ({
      teammates: state.teammates.map((teammate) =>
        teammate.id === teammateId ? { ...teammate, status } : teammate
      ),
    }));
  },

  initializeTeammates: (scenario) => {
    const { rescuedTeammateIds, teammates: existingTeammates } = get();
    const templateTeammates: Record<string, Teammate[]> = {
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
    const baseTeammates = templateTeammates[scenario] || templateTeammates.earthquake;
    const initializedTeammates = baseTeammates.map((teammate) => {
      if (rescuedTeammateIds.includes(teammate.id)) {
        const existing = existingTeammates.find(t => t.id === teammate.id);
        return {
          ...teammate,
          status: 'rescued' as TeammateStatus,
          health: teammate.maxHealth,
          rescueTime: existing?.rescueTime || Date.now(),
          rescueItem: existing?.rescueItem,
        };
      }
      return teammate;
    });
    set({ teammates: initializedTeammates });
  },

  resetPlayer: () => {
    set(initialState);
  },
    }),
    {
      name: 'player-storage',
      partialize: (state) => ({
        health: state.health,
        stamina: state.stamina,
        morale: state.morale,
        teammates: state.teammates,
        inventory: state.inventory,
        itemsUsed: state.itemsUsed,
        rescuedTeammateIds: state.rescuedTeammateIds,
      }),
    }
  )
);
