import { useState, useCallback, useMemo } from 'react';
import type { GameEvent, ScenarioType, RoomType } from '@/types';

interface UseEventSystemOptions {
  events: GameEvent[];
  scenario: ScenarioType;
  baseProbability?: number;
  roomTypeMultiplier?: Record<RoomType, number>;
}

interface UseEventSystemReturn {
  currentEvent: GameEvent | null;
  triggeredEvents: string[];
  triggerRandomEvent: (roomId: string, roomType: RoomType) => GameEvent | null;
  triggerSpecificEvent: (eventId: string) => GameEvent | null;
  completeEvent: () => void;
  reset: () => void;
  getAvailableEvents: (roomId: string, roomType: RoomType) => GameEvent[];
}

export function useEventSystem(options: UseEventSystemOptions): UseEventSystemReturn {
  const {
    events,
    scenario,
    baseProbability = 0.3,
    roomTypeMultiplier = { safe: 0.5, danger: 2, unknown: 1 },
  } = options;

  const [currentEvent, setCurrentEvent] = useState<GameEvent | null>(null);
  const [triggeredEvents, setTriggeredEvents] = useState<string[]>([]);

  const scenarioEvents = useMemo(() => {
    return events.filter((e) => e.scenario === scenario);
  }, [events, scenario]);

  const getWeightedRandom = useCallback(
    (availableEvents: GameEvent[]): GameEvent | null => {
      if (availableEvents.length === 0) return null;

      const totalWeight = availableEvents.reduce(
        (sum, e) => sum + (e.weight || 1),
        0
      );

      let random = Math.random() * totalWeight;

      for (const event of availableEvents) {
        random -= event.weight || 1;
        if (random <= 0) {
          return event;
        }
      }

      return availableEvents[availableEvents.length - 1];
    },
    []
  );

  const getAvailableEvents = useCallback(
    (roomId: string, roomType: RoomType): GameEvent[] => {
      return scenarioEvents.filter((event) => {
        if (triggeredEvents.includes(event.id)) return false;
        if (event.roomId && event.roomId !== roomId) return false;
        return true;
      });
    },
    [scenarioEvents, triggeredEvents]
  );

  const triggerRandomEvent = useCallback(
    (roomId: string, roomType: RoomType): GameEvent | null => {
      const multiplier = roomTypeMultiplier[roomType] || 1;
      const probability = baseProbability * multiplier;

      if (Math.random() > probability) {
        return null;
      }

      const availableEvents = getAvailableEvents(roomId, roomType);
      const event = getWeightedRandom(availableEvents);

      if (event) {
        setCurrentEvent(event);
        setTriggeredEvents((prev) => [...prev, event.id]);
      }

      return event;
    },
    [baseProbability, roomTypeMultiplier, getAvailableEvents, getWeightedRandom]
  );

  const triggerSpecificEvent = useCallback(
    (eventId: string): GameEvent | null => {
      const event = scenarioEvents.find(
        (e) => e.id === eventId && !triggeredEvents.includes(e.id)
      );

      if (event) {
        setCurrentEvent(event);
        setTriggeredEvents((prev) => [...prev, event.id]);
      }

      return event || null;
    },
    [scenarioEvents, triggeredEvents]
  );

  const completeEvent = useCallback(() => {
    setCurrentEvent(null);
  }, []);

  const reset = useCallback(() => {
    setCurrentEvent(null);
    setTriggeredEvents([]);
  }, []);

  return {
    currentEvent,
    triggeredEvents,
    triggerRandomEvent,
    triggerSpecificEvent,
    completeEvent,
    reset,
    getAvailableEvents,
  };
}
