import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, AlertTriangle, CheckCircle, Lock, ChevronRight, Package, Sparkles } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { MapRoom, ScenarioType, RoomType } from '@/types';
import { useState, useMemo, useEffect, useCallback } from 'react';

import fireScenario from '@/data/scenarios/fire.json';
import earthquakeScenario from '@/data/scenarios/earthquake.json';
import rainstormScenario from '@/data/scenarios/rainstorm.json';

interface MapViewProps {
  onRoomClick?: (roomId: string) => void;
  onItemCollected?: (itemId: string, itemName: string) => void;
}

const roomNameMap: Record<string, string> = {
  classroom: '教室',
  hallway: '走廊',
  staircase: '楼梯间',
  playground: '操场',
  toilet: '卫生间',
  storage: '储藏室',
  office: '办公室',
  laboratory: '实验室',
  gymnasium: '体育馆',
  dormitory: '宿舍',
  canteen: '食堂',
  rooftop: '天台',
};

interface RoomPosition {
  x: number;
  y: number;
}

const scenarioLayouts: Record<ScenarioType, Record<string, RoomPosition>> = {
  earthquake: {
    classroom: { x: 150, y: 100 },
    hallway: { x: 300, y: 150 },
    staircase: { x: 450, y: 100 },
    playground: { x: 600, y: 150 },
    toilet: { x: 300, y: 250 },
    storage: { x: 450, y: 250 },
  },
  fire: {
    classroom: { x: 150, y: 100 },
    hallway: { x: 300, y: 150 },
    staircase: { x: 450, y: 100 },
    playground: { x: 600, y: 150 },
    office: { x: 300, y: 250 },
    laboratory: { x: 450, y: 250 },
  },
  rainstorm: {
    classroom: { x: 150, y: 100 },
    hallway: { x: 350, y: 150 },
    gymnasium: { x: 550, y: 100 },
    dormitory: { x: 250, y: 250 },
    canteen: { x: 450, y: 250 },
    rooftop: { x: 550, y: 250 },
  },
};

const roomTypeColors: Record<string, { bg: string; border: string; icon: string }> = {
  starting: { bg: 'bg-blue-100 dark:bg-blue-900/30', border: 'border-blue-400', icon: '🏫' },
  passage: { bg: 'bg-gray-100 dark:bg-gray-800', border: 'border-gray-400', icon: '🚶' },
  escape: { bg: 'bg-green-100 dark:bg-green-900/30', border: 'border-green-400', icon: '🚪' },
  safe: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', border: 'border-emerald-400', icon: '🏕️' },
  shelter: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', border: 'border-yellow-400', icon: '🏠' },
  resource: { bg: 'bg-purple-100 dark:bg-purple-900/30', border: 'border-purple-400', icon: '📦' },
};

export default function MapView({ onRoomClick, onItemCollected }: MapViewProps) {
  const { scenario, currentRoom, collectItem, hasCollectedItem, checkAndUnlockBadges } = useGameStore();
  const { addItem } = usePlayerStore();
  const { scenarios, getItemsByScenarioAndRoom } = useDataStore();
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const [collectedNotification, setCollectedNotification] = useState<{ itemName: string; emoji: string } | null>(null);

  const currentScenario = scenarios.find(s => s.type === scenario);
  const scenarioData = useMemo(() => {
    if (!scenario) return null;
    const scenarioMap: Record<ScenarioType, { rooms?: Record<string, unknown>[] }> = {
      fire: fireScenario as { rooms?: Record<string, unknown>[] },
      earthquake: earthquakeScenario as { rooms?: Record<string, unknown>[] },
      rainstorm: rainstormScenario as { rooms?: Record<string, unknown>[] },
    };
    return scenarioMap[scenario] || null;
  }, [scenario]);

  const rooms: MapRoom[] = useMemo(() => {
    if (!scenarioData?.rooms) return [];
    return scenarioData.rooms.map((room: Record<string, unknown>, index: number) => {
      const roomType = (room.type as string) || 'unknown';
      const validRoomTypes: RoomType[] = ['safe', 'danger', 'unknown'];
      const type = validRoomTypes.includes(roomType as RoomType) 
        ? (roomType as RoomType) 
        : 'unknown' as RoomType;
      
      return {
        id: room.id as string,
        name: room.name as string,
        type,
        isExplored: index === 0,
        isCurrent: currentRoom?.id === room.id,
        x: scenarioLayouts[scenario!]?.[room.id as string]?.x || 0,
        y: scenarioLayouts[scenario!]?.[room.id as string]?.y || 0,
        items: (room.items as string[]) || [],
        neighbors: (room.neighbors as string[]) || [],
        dangerDescription: (room.dangerTip as string) || '',
      };
    });
  }, [scenarioData, currentRoom, scenario]);

  const connections = useMemo(() => {
    const conns: { from: RoomPosition; to: RoomPosition; key: string }[] = [];
    rooms.forEach(room => {
      room.neighbors.forEach(neighborId => {
        const neighbor = rooms.find(r => r.id === neighborId);
        if (neighbor && room.id < neighborId) {
          conns.push({
            from: { x: room.x, y: room.y },
            to: { x: neighbor.x, y: neighbor.y },
            key: `${room.id}-${neighborId}`,
          });
        }
      });
    });
    return conns;
  }, [rooms]);

  const getRoomItemStats = useCallback((roomId: string) => {
    if (!scenario) return { total: 0, remaining: 0, items: [] };
    const roomItems = getItemsByScenarioAndRoom(scenario, roomId);
    const collected = roomItems.filter(item => hasCollectedItem(scenario, roomId, item.id)).length;
    return {
      total: roomItems.length,
      remaining: roomItems.length - collected,
      items: roomItems.map(item => ({
        ...item,
        collected: hasCollectedItem(scenario, roomId, item.id),
      })),
    };
  }, [scenario, getItemsByScenarioAndRoom, hasCollectedItem]);

  const autoCollectItems = useCallback((roomId: string) => {
    if (!scenario) return;
    const roomItems = getItemsByScenarioAndRoom(scenario, roomId);
    let collected = false;
    roomItems.forEach(item => {
      if (!hasCollectedItem(scenario, roomId, item.id)) {
        collectItem(scenario, roomId, item.id);
        addItem(item.id, 1, roomId, scenario);
        setCollectedNotification({ itemName: item.name, emoji: item.emoji });
        onItemCollected?.(item.id, item.name);
        setTimeout(() => setCollectedNotification(null), 2000);
        collected = true;
      }
    });
    if (collected) {
      checkAndUnlockBadges();
    }
  }, [scenario, getItemsByScenarioAndRoom, hasCollectedItem, collectItem, addItem, onItemCollected, checkAndUnlockBadges]);

  useEffect(() => {
    if (currentRoom?.id) {
      autoCollectItems(currentRoom.id);
    }
  }, [currentRoom?.id, autoCollectItems]);

  const handleRoomClick = (room: MapRoom) => {
    if (onRoomClick) {
      onRoomClick(room.id);
    }
  };

  if (!scenario) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-dark-800 rounded-2xl">
        <p className="text-gray-500 dark:text-gray-400">请先选择一个剧本开始游戏</p>
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-800 dark:to-dark-900 rounded-2xl p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary-500" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{currentScenario?.name} - 地图</h2>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-gray-600 dark:text-gray-400">已探索</span>
          </span>
          <span className="flex items-center gap-1">
            <Lock className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">未探索</span>
          </span>
        </div>
      </div>

      <div className="relative w-full h-80 md:h-96 bg-white/50 dark:bg-dark-800/50 rounded-xl overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 700 350" preserveAspectRatio="xMidYMid meet">
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-gray-200 dark:text-dark-700" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {connections.map(conn => (
            <motion.line
              key={conn.key}
              x1={conn.from.x}
              y1={conn.from.y}
              x2={conn.to.x}
              y2={conn.to.y}
              stroke="#9CA3AF"
              strokeWidth="3"
              strokeDasharray="8 4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="dark:stroke-gray-600"
            />
          ))}
        </svg>

        {rooms.map((room, index) => {
          const typeConfig = roomTypeColors[room.type] || roomTypeColors.passage;
          const isAccessible = room.neighbors.includes(currentRoom?.id || '') || room.id === currentRoom?.id;
          const isHovered = hoveredRoom === room.id;
          const itemStats = getRoomItemStats(room.id);
          const hasItems = itemStats.total > 0;

          return (
            <motion.div
              key={room.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              style={{ left: `${(room.x / 700) * 100}%`, top: `${(room.y / 350) * 100}%` }}
              onMouseEnter={() => setHoveredRoom(room.id)}
              onMouseLeave={() => setHoveredRoom(null)}
              onClick={() => handleRoomClick(room)}
            >
              <div
                className={cn(
                  'relative w-16 h-16 rounded-xl flex flex-col items-center justify-center',
                  'border-2 transition-all duration-300',
                  typeConfig.bg,
                  typeConfig.border,
                  room.isCurrent && 'ring-4 ring-primary-400 ring-opacity-50 scale-110 z-10',
                  room.isExplored ? 'opacity-100' : 'opacity-60',
                  isAccessible && !room.isCurrent && 'hover:scale-110 hover:shadow-lg',
                  !isAccessible && !room.isCurrent && 'cursor-not-allowed opacity-40'
                )}
              >
                <span className="text-2xl">{typeConfig.icon}</span>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 mt-0.5 truncate w-full text-center px-1">
                  {room.name}
                </span>

                {hasItems && (
                  <div className="absolute -top-2 -left-2 flex items-center gap-0.5 bg-purple-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                    <Package className="w-3 h-3" />
                    <span>{itemStats.remaining}/{itemStats.total}</span>
                  </div>
                )}

                {room.isCurrent && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 rounded-full border-2 border-white dark:border-dark-800"
                  />
                )}

                {!room.isExplored && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                )}

                {room.isCurrent && (
                  <motion.div
                    layoutId="currentRoomIndicator"
                    className="absolute -bottom-1 left-1/2 transform -translate-x-1/2"
                  >
                    <ChevronRight className="w-4 h-4 text-primary-500 rotate-[-90deg]" />
                  </motion.div>
                )}
              </div>

              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-56 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-xl z-20"
                  >
                    <div className="font-semibold mb-2 text-sm">{roomNameMap[room.id] || room.name}</div>
                    
                    {room.dangerDescription && (
                      <div className="flex items-start gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <p className="text-yellow-100">{room.dangerDescription}</p>
                      </div>
                    )}

                    {hasItems && (
                      <div className="mt-2 pt-2 border-t border-gray-700">
                        <div className="flex items-center gap-1 mb-2 text-purple-300">
                          <Package className="w-3 h-3" />
                          <span className="font-medium">物资 ({itemStats.remaining}件剩余)</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {itemStats.items.map((item) => (
                            <div
                              key={item.id}
                              className={cn(
                                'flex items-center gap-1 px-2 py-1 rounded text-xs',
                                item.collected
                                  ? 'bg-gray-700 text-gray-400 line-through'
                                  : 'bg-purple-900/50 text-purple-200'
                              )}
                            >
                              <span className={cn(item.collected && 'grayscale opacity-50')}>{item.emoji}</span>
                              <span>{item.name}</span>
                              {item.collected && <CheckCircle className="w-3 h-3 text-green-400" />}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-transparent border-b-gray-900" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        <AnimatePresence>
          {collectedNotification && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.8 }}
              className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30"
            >
              <div className="flex items-center gap-2 bg-primary-500 text-white px-4 py-2 rounded-full shadow-lg">
                <Sparkles className="w-4 h-4" />
                <span className="font-medium">获得 {collectedNotification.emoji} {collectedNotification.itemName}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 p-4 bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-semibold text-gray-900 dark:text-white">当前位置</span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {currentRoom
            ? `你现在位于${rooms.find(r => r.id === currentRoom.id)?.name || currentRoom.name}。点击相邻房间进行移动。`
            : '尚未开始探索。'}
        </p>
        {currentRoom && getRoomItemStats(currentRoom.id).total > 0 && (
          <div className="mt-2 flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400">
            <Package className="w-4 h-4" />
            <span>
              本房间物资: {getRoomItemStats(currentRoom.id).remaining}/{getRoomItemStats(currentRoom.id).total} 件
              {getRoomItemStats(currentRoom.id).remaining === 0 && ' (已全部收集)'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
