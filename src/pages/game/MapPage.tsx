import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback } from 'react';
import { MapPin, AlertTriangle, CheckCircle2, Package, ArrowRight, User } from 'lucide-react';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { Item } from '@/types';

interface RoomData {
  id: string;
  name: string;
  type: string;
  items: string[];
  neighbors: string[];
  dangerTip: string;
  x: number;
  y: number;
}

interface ScenarioRooms {
  [key: string]: RoomData[];
}

const scenarioRooms: ScenarioRooms = {
  earthquake: [
    { id: 'classroom', name: '教室', type: 'starting', items: ['water', 'bandage', 'whistle'], neighbors: ['hallway'], dangerTip: '地震发生时，先躲避在坚固的课桌下，保护好头部，待震动减弱后再有序撤离。', x: 0, y: 0 },
    { id: 'hallway', name: '走廊', type: 'passage', items: ['flashlight'], neighbors: ['classroom', 'staircase', 'toilet', 'storage'], dangerTip: '走廊两侧可能有坠落物，靠墙行走，注意头顶上方的吊灯和装饰物。', x: 1, y: 0 },
    { id: 'staircase', name: '楼梯间', type: 'escape', items: ['rope'], neighbors: ['hallway', 'playground'], dangerTip: '楼梯间是重要的逃生通道，不要拥挤，扶好扶手，防止踩踏事故发生。', x: 2, y: 0 },
    { id: 'playground', name: '操场', type: 'safe', items: [], neighbors: ['staircase'], dangerTip: '操场是安全区域，到达后远离建筑物、电线杆和大树，防止余震造成的二次伤害。', x: 3, y: 0 },
    { id: 'toilet', name: '厕所', type: 'shelter', items: ['water', 'medicine'], neighbors: ['hallway'], dangerTip: '厕所空间狭小，墙体较坚固，可作为临时避险场所，但要注意水源污染问题。', x: 1, y: 1 },
    { id: 'storage', name: '储物室', type: 'resource', items: ['food', 'firstAidKit', 'radio'], neighbors: ['hallway'], dangerTip: '储物室可能有货架倒塌的危险，进入时小心头顶和脚下的杂物，快速收集物资后立即离开。', x: 1, y: -1 },
  ],
  fire: [
    { id: 'classroom', name: '教室', type: 'starting', items: ['water', 'bandage', 'flashlight'], neighbors: ['hallway'], dangerTip: '火灾发生时，先摸门把手确认温度。如果门很烫，说明外面火势很大，不要开门，应在窗口求救。', x: 0, y: 0 },
    { id: 'hallway', name: '走廊', type: 'passage', items: ['whistle'], neighbors: ['classroom', 'staircase', 'office', 'laboratory'], dangerTip: '走廊可能充满浓烟，应用湿毛巾捂住口鼻，弯腰低姿前进，因为浓烟会向上漂浮。', x: 1, y: 0 },
    { id: 'staircase', name: '楼梯间', type: 'escape', items: ['rope'], neighbors: ['hallway', 'playground'], dangerTip: '火灾时绝对不能乘坐电梯！楼梯间是唯一的逃生通道，注意扶好扶手，有序撤离，不要拥挤。', x: 2, y: 0 },
    { id: 'playground', name: '操场', type: 'safe', items: [], neighbors: ['staircase'], dangerTip: '操场是安全区域，到达后到指定地点集合，清点人数，不要擅自返回火场。', x: 3, y: 0 },
    { id: 'office', name: '办公室', type: 'shelter', items: ['firstAidKit', 'radio'], neighbors: ['hallway'], dangerTip: '办公室可以作为临时避难所，用湿毛巾堵住门缝，防止烟雾进入，在窗口挥舞鲜艳物品求救。', x: 1, y: 1 },
    { id: 'laboratory', name: '实验室', type: 'resource', items: ['medicine', 'food'], neighbors: ['hallway'], dangerTip: '实验室可能存放有易燃易爆化学品，火势容易蔓延，非必要不要进入，如需进入要格外小心。', x: 1, y: -1 },
  ],
  rainstorm: [
    { id: 'classroom', name: '教室', type: 'starting', items: ['water', 'food', 'flashlight'], neighbors: ['hallway'], dangerTip: '暴雨天气，教室窗户可能进水，先关好门窗，防止雨水灌入。', x: 0, y: 0 },
    { id: 'hallway', name: '走廊', type: 'passage', items: ['rope'], neighbors: ['classroom', 'gymnasium', 'dormitory', 'canteen', 'rooftop'], dangerTip: '走廊地面湿滑，行走时小心滑倒，注意观察周围是否有电线掉落。', x: 1, y: 0 },
    { id: 'gymnasium', name: '体育馆', type: 'safe', items: ['firstAidKit', 'radio'], neighbors: ['hallway'], dangerTip: '体育馆地势较高，空间开阔，是理想的避难场所。到达后可协助老师组织其他同学避险。', x: 2, y: 0 },
    { id: 'dormitory', name: '宿舍', type: 'shelter', items: ['food', 'water', 'medicine'], neighbors: ['hallway'], dangerTip: '宿舍可能有漏雨情况，注意电器安全，及时切断电源，防止触电事故。', x: 1, y: 1 },
    { id: 'canteen', name: '食堂', type: 'resource', items: ['food', 'water', 'bandage'], neighbors: ['hallway'], dangerTip: '食堂储存有大量食物和水源，但要注意食品卫生，避免食用被雨水浸泡过的食物。', x: 2, y: 1 },
    { id: 'rooftop', name: '天台', type: 'escape', items: ['whistle'], neighbors: ['hallway'], dangerTip: '天台是求救的好位置，但要注意防雷击，不要在雷雨天使用金属物品，远离避雷针。', x: 1, y: -1 },
  ],
};

const roomTypeColors: Record<string, string> = {
  starting: 'from-blue-400 to-blue-600',
  passage: 'from-gray-400 to-gray-600',
  escape: 'from-green-400 to-green-600',
  safe: 'from-emerald-400 to-emerald-600',
  shelter: 'from-yellow-400 to-yellow-600',
  resource: 'from-purple-400 to-purple-600',
  danger: 'from-red-400 to-red-600',
};

const roomTypeLabels: Record<string, string> = {
  starting: '起点',
  passage: '通道',
  escape: '逃生出口',
  safe: '安全区域',
  shelter: '避难所',
  resource: '资源室',
  danger: '危险区域',
};

interface RoomDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomData | null;
  collectedItems: string[];
  items: Item[];
  onMove: () => void;
  canMove: boolean;
}

function RoomDetailModal({ isOpen, onClose, room, collectedItems, items, onMove, canMove }: RoomDetailModalProps) {
  if (!room) return null;

  const isDanger = room.type === 'resource' || room.type === 'danger';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={room.name}>
      <div className="space-y-4">
        <div className={cn(
          'p-4 rounded-xl text-white bg-gradient-to-r',
          roomTypeColors[room.type] || roomTypeColors.passage
        )}>
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5" />
            <span className="font-semibold">{roomTypeLabels[room.type] || room.type}</span>
          </div>
          <p className="text-sm opacity-90">{room.dangerTip}</p>
        </div>

        {isDanger && (
          <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800 dark:text-red-400">危险区域提示</p>
              <p className="text-sm text-red-600 dark:text-red-300">
                此区域存在一定风险，进入前请确保状态良好。
              </p>
            </div>
          </div>
        )}

        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-500" />
            房间物资
          </h4>
          {room.items.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              此房间没有可收集的物资
            </p>
          ) : (
            <div className="space-y-2">
              {room.items.map((itemId) => {
                const item = items.find(i => i.id === itemId);
                const isCollected = collectedItems.includes(itemId);
                return (
                  <div
                    key={itemId}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg',
                      isCollected ? 'bg-green-50 dark:bg-green-900/20' : 'bg-gray-50 dark:bg-dark-800'
                    )}
                  >
                    <span className="text-2xl">{item?.emoji || '❓'}</span>
                    <div className="flex-1">
                      <p className={cn(
                        'font-medium',
                        isCollected ? 'text-green-700 dark:text-green-400' : 'text-gray-900 dark:text-white'
                      )}>
                        {item?.name || itemId}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item?.description || ''}
                      </p>
                    </div>
                    {isCollected ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
                        未收集
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={onClose} className="flex-1">
            取消
          </Button>
          <Button
            onClick={onMove}
            disabled={!canMove}
            leftIcon={<ArrowRight className="w-4 h-4" />}
            className="flex-1"
          >
            {canMove ? '前往房间' : '无法到达'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function MapPage() {
  const { scenario, currentRoom, exploredRooms, collectedItems, collectItem, changeRoom } = useGameStore();
  const { addItem, updateStamina, teammates } = usePlayerStore();
  const { items } = useDataStore();
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);
  const [showCollectAnimation, setShowCollectAnimation] = useState<Item | null>(null);

  const rooms = scenario ? scenarioRooms[scenario] || [] : [];
  const currentRoomData = rooms.find(r => r.id === currentRoom?.id);

  const getRoomCollectedItems = (roomId: string) => {
    return collectedItems
      .filter(c => c.scenario === scenario && c.roomId === roomId)
      .map(c => c.itemId);
  };

  const canMoveToRoom = (roomId: string) => {
    if (!currentRoomData) return false;
    if (currentRoomData.id === roomId) return false;
    return currentRoomData.neighbors.includes(roomId);
  };

  const handleRoomClick = useCallback((room: RoomData) => {
    setSelectedRoom(room);
  }, []);

  const handleMoveToRoom = useCallback(() => {
    if (!selectedRoom || !scenario) return;

    updateStamina(-5);
    changeRoom(selectedRoom.id);

    const roomCollectedItems = getRoomCollectedItems(selectedRoom.id);
    selectedRoom.items.forEach((itemId) => {
      if (!roomCollectedItems.includes(itemId)) {
        collectItem(scenario, selectedRoom.id, itemId);
        addItem(itemId, 1, selectedRoom.id, scenario);
        const item = items.find(i => i.id === itemId);
        if (item) {
          setShowCollectAnimation(item);
          setTimeout(() => setShowCollectAnimation(null), 2000);
        }
      }
    });

    setSelectedRoom(null);
  }, [selectedRoom, scenario, updateStamina, changeRoom, collectItem, addItem, items, getRoomCollectedItems]);

  const getTeammatesInRoom = (roomId: string) => {
    return teammates.filter(t => t.position === roomId);
  };

  const getMapBounds = () => {
    if (rooms.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    const xs = rooms.map(r => r.x);
    const ys = rooms.map(r => r.y);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  };

  const bounds = getMapBounds();
  const gridWidth = (bounds.maxX - bounds.minX + 1) * 140 + 40;
  const gridHeight = (bounds.maxY - bounds.minY + 1) * 140 + 40;

  return (
    <GamePageLayout title="场景地图" className="space-y-6">
      <AnimatePresence>
        {showCollectAnimation && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.5 }}
            animate={{ opacity: 1, y: -20, scale: 1.2 }}
            exit={{ opacity: 0, y: -60, scale: 0.8 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 z-50 px-6 py-4 bg-green-500 text-white rounded-xl shadow-xl flex items-center gap-3"
          >
            <span className="text-3xl">{showCollectAnimation.emoji}</span>
            <div>
              <p className="font-bold">获得物品！</p>
              <p className="text-sm">{showCollectAnimation.name}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-500" />
            {scenario === 'earthquake' ? '地震逃生' : scenario === 'fire' ? '火灾逃生' : '暴雨防灾'} - 校园地图
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div
              className="relative mx-auto"
              style={{ width: gridWidth, height: gridHeight, minWidth: '100%' }}
            >
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ width: gridWidth, height: gridHeight }}
              >
                {rooms.map((room) =>
                  room.neighbors.map((neighborId) => {
                    const neighbor = rooms.find(r => r.id === neighborId);
                    if (!neighbor) return null;
                    const x1 = (room.x - bounds.minX) * 140 + 90;
                    const y1 = (room.y - bounds.minY) * 140 + 90;
                    const x2 = (neighbor.x - bounds.minX) * 140 + 90;
                    const y2 = (neighbor.y - bounds.minY) * 140 + 90;
                    const isExplored = exploredRooms.includes(room.id) && exploredRooms.includes(neighborId);
                    return (
                      <line
                        key={`${room.id}-${neighborId}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isExplored ? '#6366f1' : '#d1d5db'}
                        strokeWidth="3"
                        strokeDasharray={isExplored ? 'none' : '8,4'}
                        className="dark:stroke-opacity-30"
                      />
                    );
                  })
                )}
              </svg>

              {rooms.map((room, index) => {
                const isCurrent = currentRoom?.id === room.id;
                const isExplored = exploredRooms.includes(room.id);
                const canMove = canMoveToRoom(room.id);
                const roomCollectedItems = getRoomCollectedItems(room.id);
                const hasUncollectedItems = room.items.some(itemId => !roomCollectedItems.includes(itemId));
                const teammatesInRoom = getTeammatesInRoom(room.id);

                return (
                  <motion.div
                    key={room.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05, type: 'spring', stiffness: 300 }}
                    onClick={() => handleRoomClick(room)}
                    className={cn(
                      'absolute w-28 h-28 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all border-4',
                      'bg-gradient-to-br shadow-lg',
                      isExplored
                        ? roomTypeColors[room.type] || roomTypeColors.passage
                        : 'from-gray-300 to-gray-400 dark:from-dark-600 dark:to-dark-700',
                      isCurrent && 'ring-4 ring-yellow-400 ring-opacity-75',
                      canMove && 'hover:scale-105 hover:shadow-xl',
                      !canMove && !isCurrent && 'opacity-60',
                      isCurrent ? 'border-yellow-400' : 'border-white/30'
                    )}
                    style={{
                      left: (room.x - bounds.minX) * 140 + 20,
                      top: (room.y - bounds.minY) * 140 + 20,
                    }}
                  >
                    <span className="text-2xl mb-1">
                      {room.type === 'starting' ? '🏫' :
                       room.type === 'safe' ? '✅' :
                       room.type === 'escape' ? '🚪' :
                       room.type === 'shelter' ? '🏠' :
                       room.type === 'resource' ? '📦' :
                       room.type === 'danger' ? '⚠️' : '🚶'}
                    </span>
                    <span className="text-xs font-bold text-white text-center px-1">
                      {isExplored ? room.name : '???'}
                    </span>
                    {isCurrent && (
                      <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full p-1">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                    {hasUncollectedItems && isExplored && (
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {room.items.filter(itemId => !roomCollectedItems.includes(itemId)).length}
                      </div>
                    )}
                    {teammatesInRoom.length > 0 && (
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                        {teammatesInRoom.length}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-6 justify-center">
            {Object.entries(roomTypeLabels).map(([type, label]) => (
              <div key={type} className="flex items-center gap-2">
                <div className={cn('w-4 h-4 rounded bg-gradient-to-br', roomTypeColors[type])} />
                <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {currentRoomData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-500" />
              当前位置：{currentRoomData.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-4">
              <p className="text-blue-800 dark:text-blue-400">
                {currentRoomData.dangerTip}
              </p>
            </div>

            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">可前往的房间：</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {currentRoomData.neighbors.map((neighborId) => {
                const neighbor = rooms.find(r => r.id === neighborId);
                if (!neighbor) return null;
                const isExplored = exploredRooms.includes(neighborId);
                return (
                  <motion.div
                    key={neighborId}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRoomClick(neighbor)}
                    className="p-3 bg-gray-50 dark:bg-dark-800 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors border border-gray-200 dark:border-dark-700"
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn('w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center text-white text-sm', roomTypeColors[neighbor.type])}>
                        {neighbor.type === 'safe' ? '✅' :
                         neighbor.type === 'escape' ? '🚪' :
                         neighbor.type === 'shelter' ? '🏠' :
                         neighbor.type === 'resource' ? '📦' : '🚶'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                          {isExplored ? neighbor.name : '未探索'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {roomTypeLabels[neighbor.type]}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <RoomDetailModal
        isOpen={!!selectedRoom}
        onClose={() => setSelectedRoom(null)}
        room={selectedRoom}
        collectedItems={selectedRoom ? getRoomCollectedItems(selectedRoom.id) : []}
        items={items}
        onMove={handleMoveToRoom}
        canMove={selectedRoom ? canMoveToRoom(selectedRoom.id) : false}
      />
    </GamePageLayout>
  );
}
