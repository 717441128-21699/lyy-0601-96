import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Package, Clock, MapPin, Info, X, CheckCircle2 } from 'lucide-react';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import Badge from '@/components/ui/Badge';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { Item, InventoryItem } from '@/types';

interface InventoryItemWithDetails {
  item: Item;
  inventoryItem: InventoryItem;
}

const scenarioNameMap: Record<string, string> = {
  earthquake: '地震逃生',
  rainstorm: '暴雨防灾',
  fire: '火灾逃生',
};

const getRoomName = (roomId: string) => {
  const roomNames: Record<string, string> = {
    classroom: '教室',
    hallway: '走廊',
    staircase: '楼梯间',
    playground: '操场',
    toilet: '厕所',
    storage: '储物室',
    office: '办公室',
    dormitory: '宿舍',
  };
  return roomNames[roomId] || roomId;
};

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: Item | null;
  inventoryItem: InventoryItem | null;
  onUse: () => void;
  collectedAt?: number;
  roomId?: string;
  scenario?: string;
}

function ItemDetailModal({ isOpen, onClose, item, inventoryItem, onUse, collectedAt, roomId, scenario }: ItemDetailModalProps) {
  if (!item || !inventoryItem) return null;

  const getEffectLabel = (type: string) => {
    const labels: Record<string, string> = {
      health: '健康值',
      stamina: '体力值',
      morale: '精神值',
      teammate_health: '队友健康',
      time: '时间',
      score: '得分',
    };
    return labels[type] || type;
  };

  const getEffectColor = (value: number) => {
    return value > 0 ? 'text-green-500' : 'text-red-500';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item.name}>
      <div className="space-y-4">
        <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-dark-800 rounded-xl">
          <div className="text-5xl">{item.emoji}</div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn(
                'px-2 py-0.5 text-xs rounded-full',
                item.category === 'medical' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                item.category === 'consumable' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                item.category === 'tool' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                item.category === 'communication' && 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
              )}>
                {item.category === 'medical' ? '医疗用品' : item.category === 'consumable' ? '消耗品' : item.category === 'tool' ? '工具' : '通讯设备'}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                数量: {inventoryItem.quantity}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">物品描述</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">使用效果</p>
              <div className="space-y-1 mt-1">
                {item.effects.map((effect, index) => (
                  <p key={index} className={cn('text-sm', getEffectColor(effect.value))}>
                    {getEffectLabel(effect.type)} {effect.value > 0 ? '+' : ''}{effect.value}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {scenario && (
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0 mt-0.5">📋</span>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">所属剧本</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{scenarioNameMap[scenario] || scenario}</p>
              </div>
            </div>
          )}

          {collectedAt && (
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">获取时间</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{formatTime(collectedAt)}</p>
              </div>
            </div>
          )}

          {roomId && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">获取位置</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{getRoomName(roomId)}</p>
              </div>
            </div>
          )}

          {item.useCondition && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-400">
                使用条件：{item.useCondition}
              </p>
            </div>
          )}

          {item.knowledgePoint && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-400">
                💡 知识点：{item.knowledgePoint}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            leftIcon={<X className="w-4 h-4" />}
            className="flex-1"
          >
            取消
          </Button>
          <Button
            onClick={onUse}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
            className="flex-1"
            disabled={!item.usable || inventoryItem.quantity <= 0}
          >
            使用物品
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function InventoryPage() {
  const { inventory, useItem, updateHealth, updateStamina, updateMorale } = usePlayerStore();
  const { collectedItems } = useGameStore();
  const { items } = useDataStore();
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<InventoryItem | null>(null);
  const [useSuccess, setUseSuccess] = useState<string | null>(null);

  const inventoryWithDetails: InventoryItemWithDetails[] = inventory
    .map(inv => {
      const item = items.find(i => i.id === inv.itemId);
      if (!item) return null;
      return { item, inventoryItem: inv };
    })
    .filter((item): item is InventoryItemWithDetails => item !== null);

  const gridItems = Array(9).fill(null).map((_, index) => {
    return inventoryWithDetails[index] || null;
  });

  const handleItemClick = (itemDetails: InventoryItemWithDetails | null) => {
    if (!itemDetails) return;
    setSelectedItem(itemDetails.item);
    setSelectedInventoryItem(itemDetails.inventoryItem);
  };

  const handleUseItem = () => {
    if (!selectedItem || !selectedInventoryItem) return;

    selectedItem.effects.forEach(effect => {
      if (effect.type === 'health') updateHealth(effect.value);
      if (effect.type === 'stamina') updateStamina(effect.value);
      if (effect.type === 'morale') updateMorale(effect.value);
    });

    useItem(selectedItem.id);
    setUseSuccess(`已使用 ${selectedItem.name}！`);
    setSelectedItem(null);
    setSelectedInventoryItem(null);

    setTimeout(() => setUseSuccess(null), 2000);
  };

  const getCollectedInfo = (itemId: string, scenario?: string) => {
    if (scenario) {
      return collectedItems.find(c => c.itemId === itemId && c.scenario === scenario);
    }
    return collectedItems.find(c => c.itemId === itemId);
  };

  const groupedInventory = useMemo(() => {
    const groups: Record<string, Record<string, InventoryItemWithDetails[]>> = {};
    inventoryWithDetails.forEach(item => {
      const scenario = item.inventoryItem.scenario || 'unknown';
      const roomId = item.inventoryItem.roomId || 'unknown';
      if (!groups[scenario]) {
        groups[scenario] = {};
      }
      if (!groups[scenario][roomId]) {
        groups[scenario][roomId] = [];
      }
      groups[scenario][roomId].push(item);
    });
    return groups;
  }, [inventoryWithDetails]);

  return (
    <GamePageLayout title="物资背包" className="space-y-6">
      <AnimatePresence>
        {useSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-green-500 text-white rounded-xl shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            {useSuccess}
          </motion.div>
        )}
      </AnimatePresence>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-500" />
            物资背包
            <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
              ({inventory.length}/9 格)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {inventory.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-lg text-gray-500 dark:text-gray-400">背包空空如也</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">探索房间收集物资吧！</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {gridItems.map((itemDetails, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 300 }}
                  onClick={() => handleItemClick(itemDetails)}
                  className={cn(
                    'aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all',
                    itemDetails
                      ? 'bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-700 hover:border-primary-400 dark:hover:border-primary-600 cursor-pointer hover:shadow-lg'
                      : 'bg-gray-50 dark:bg-dark-800/50 border-dashed border-gray-200 dark:border-dark-700'
                  )}
                >
                  {itemDetails ? (
                    <>
                      <span className="text-4xl mb-2">{itemDetails.item.emoji}</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white text-center px-2 truncate w-full">
                        {itemDetails.item.name}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        x{itemDetails.inventoryItem.quantity}
                      </span>
                    </>
                  ) : (
                    <span className="text-2xl text-gray-300 dark:text-gray-600">+</span>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {inventory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>物资详情列表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(groupedInventory).map(([scenario, rooms], scenarioIndex) => {
                const scenarioItemCount = Object.values(rooms).flat().length;
                const scenarioUniqueItems = new Set(Object.values(rooms).flat().map(i => i.item.id)).size;
                const scenarioTotalPossible = items.length;

                return (
                  <div key={scenario}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">📋</span>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {scenarioNameMap[scenario] || scenario || '未指定剧本'}
                      </h3>
                      <Badge variant="secondary" size="sm">
                        {scenarioItemCount} 件
                      </Badge>
                      <Badge variant="info" size="sm">
                        收集进度: {scenarioUniqueItems}/{scenarioTotalPossible}
                      </Badge>
                    </div>
                    <div className="space-y-4 ml-4">
                      {Object.entries(rooms).map(([roomId, roomItems], roomIndex) => {
                        const roomItemCount = roomItems.length;
                        const roomUniqueItems = new Set(roomItems.map(i => i.item.id)).size;

                        return (
                          <div key={roomId} className="ml-2">
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-primary-500" />
                              <h4 className="font-medium text-gray-700 dark:text-gray-300">
                                {getRoomName(roomId)}
                              </h4>
                              <Badge variant="secondary" size="sm">
                                {roomItemCount} 件
                              </Badge>
                              <span className="text-xs text-gray-400 dark:text-gray-500">
                                ({roomUniqueItems} 种)
                              </span>
                            </div>
                            <div className="space-y-2 ml-6">
                              {roomItems.map(({ item, inventoryItem }, itemIndex) => {
                                const collectedInfo = getCollectedInfo(item.id, inventoryItem.scenario);
                                return (
                                  <motion.div
                                    key={`${scenario}-${roomId}-${inventoryItem.acquiredAt}`}
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: scenarioIndex * 0.1 + roomIndex * 0.05 + itemIndex * 0.03 }}
                                    onClick={() => handleItemClick({ item, inventoryItem })}
                                    className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-dark-800 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                                  >
                                    <span className="text-2xl">{item.emoji}</span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900 dark:text-white">{item.name}</span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">x{inventoryItem.quantity}</span>
                                      </div>
                                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{item.description}</p>
                                      <div className="flex items-center gap-4 mt-1">
                                        <div className="flex-1">
                                          <ProgressBar
                                            value={inventoryItem.quantity}
                                            max={item.maxStack}
                                            size="sm"
                                            color="primary"
                                          />
                                        </div>
                                        <span className="text-xs text-gray-400 dark:text-gray-500">
                                          {inventoryItem.quantity}/{item.maxStack}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 mt-1 text-xs text-gray-400 dark:text-gray-500">
                                        <Clock className="w-3 h-3" />
                                        <span>{formatTime(inventoryItem.acquiredAt)}</span>
                                      </div>
                                    </div>
                                  </motion.div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <ItemDetailModal
        isOpen={!!selectedItem}
        onClose={() => {
          setSelectedItem(null);
          setSelectedInventoryItem(null);
        }}
        item={selectedItem}
        inventoryItem={selectedInventoryItem}
        onUse={handleUseItem}
        collectedAt={selectedItem ? getCollectedInfo(selectedItem.id, selectedInventoryItem?.scenario)?.collectedAt : undefined}
        roomId={selectedItem ? getCollectedInfo(selectedItem.id, selectedInventoryItem?.scenario)?.roomId : undefined}
        scenario={selectedInventoryItem?.scenario}
      />
    </GamePageLayout>
  );
}
