import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, X, Check, AlertTriangle, Sparkles, MapPin, Clock, Play } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { Item, InventoryItem, ItemEffect } from '@/types';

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

const scenarioNameMap: Record<string, string> = {
  earthquake: '地震逃生',
  rainstorm: '暴雨防灾',
  fire: '火灾逃生',
};

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const rarityColors: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  common: {
    bg: 'bg-gray-50 dark:bg-dark-700/50',
    border: 'border-gray-200 dark:border-dark-600',
    text: 'text-gray-600 dark:text-gray-300',
    glow: '',
  },
  uncommon: {
    bg: 'bg-success-50 dark:bg-success-900/20',
    border: 'border-success-200 dark:border-success-800',
    text: 'text-success-600 dark:text-success-400',
    glow: 'shadow-success-500/20',
  },
  rare: {
    bg: 'bg-primary-50 dark:bg-primary-900/20',
    border: 'border-primary-200 dark:border-primary-800',
    text: 'text-primary-600 dark:text-primary-400',
    glow: 'shadow-primary-500/30',
  },
};

const effectLabels: Record<string, { label: string; color: string }> = {
  health: { label: '健康', color: 'text-danger-500' },
  stamina: { label: '体力', color: 'text-warning-500' },
  morale: { label: '精神', color: 'text-primary-500' },
  teammate_health: { label: '队友健康', color: 'text-success-500' },
  time: { label: '时间', color: 'text-info-500' },
  score: { label: '分数', color: 'text-warning-500' },
};

interface ItemDetailModalProps {
  item: Item | null;
  quantity: number;
  inventoryItem?: InventoryItem;
  isOpen: boolean;
  onClose: () => void;
  onUse: () => void;
}

function ItemDetailModal({ item, quantity, inventoryItem, isOpen, onClose, onUse }: ItemDetailModalProps) {
  if (!item) return null;

  const rarityConfig = rarityColors[item.rarity] || rarityColors.common;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={item.name}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`text-6xl p-4 rounded-2xl ${rarityConfig.bg} ${rarityConfig.border} border-2`}
          >
            {item.emoji}
          </motion.div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.name}</h3>
              <Badge variant={item.rarity === 'rare' ? 'primary' : item.rarity === 'uncommon' ? 'success' : 'secondary'} size="sm">
                {item.rarity === 'common' ? '普通' : item.rarity === 'uncommon' ? '稀有' : '珍贵'}
              </Badge>
            </div>
            <p className="text-gray-500 dark:text-gray-400">数量: {quantity}</p>
          </div>
        </div>

        {inventoryItem && (
          <div className="space-y-2 p-3 bg-gray-50 dark:bg-dark-800 rounded-xl">
            {inventoryItem.scenario && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="text-lg">📋</span>
                <span>所属剧本: {scenarioNameMap[inventoryItem.scenario] || inventoryItem.scenario}</span>
              </div>
            )}
            {inventoryItem.roomId && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4 text-primary-500" />
                <span>获取地点: {roomNameMap[inventoryItem.roomId] || inventoryItem.roomId}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Clock className="w-4 h-4 text-primary-500" />
              <span>获取时间: {formatTime(inventoryItem.acquiredAt)}</span>
            </div>
          </div>
        )}

        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {item.description}
        </p>

        {item.effects && item.effects.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-warning-500" />
              使用效果
            </h4>
            <div className="flex flex-wrap gap-2">
              {item.effects.map((effect: ItemEffect, index: number) => {
                const effectConfig = effectLabels[effect.type] || { label: effect.type, color: 'text-gray-500' };
                return (
                  <motion.div
                    key={index}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-dark-700`}
                  >
                    <span className={effectConfig.color}>
                      {effect.value > 0 ? '+' : ''}{effect.value}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300 text-sm">{effectConfig.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {item.knowledgePoint && (
          <div className="p-3 rounded-xl bg-info-50 dark:bg-info-900/20 border border-info-200 dark:border-info-800">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-info-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-info-700 dark:text-info-300 text-sm">知识点</p>
                <p className="text-info-600 dark:text-info-400 text-sm">{item.knowledgePoint}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
          >
            <X className="w-4 h-4 mr-2" />
            关闭
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={onUse}
            disabled={!item.usable || quantity <= 0}
          >
            <Play className="w-4 h-4 mr-2" />
            使用物品
          </Button>
        </div>
      </motion.div>
    </Modal>
  );
}

export default function InventoryGrid() {
  const { inventory, useItem: handleUseItemFromStore, updateHealth, updateStamina, updateMorale } = usePlayerStore();
  const { getItemById } = useDataStore();
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(0);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const gridItems = useMemo(() => {
    const slots: Array<{ item: Item; quantity: number; inventoryItem: InventoryItem } | null> = Array(9).fill(null);
    inventory.forEach((invItem, index) => {
      if (index < 9) {
        const itemData = getItemById(invItem.itemId);
        if (itemData) {
          slots[index] = { item: itemData, quantity: invItem.quantity, inventoryItem: invItem };
        }
      }
    });
    return slots;
  }, [inventory, getItemById]);

  const handleItemClick = (slot: { item: Item; quantity: number; inventoryItem: InventoryItem } | null) => {
    if (slot) {
      setSelectedItem(slot.item);
      setSelectedQuantity(slot.quantity);
      setSelectedInventoryItem(slot.inventoryItem);
      setIsModalOpen(true);
    }
  };

  const handleUseItem = useCallback(() => {
    if (selectedItem) {
      selectedItem.effects.forEach(effect => {
        if (effect.type === 'health') updateHealth(effect.value);
        if (effect.type === 'stamina') updateStamina(effect.value);
        if (effect.type === 'morale') updateMorale(effect.value);
      });

      handleUseItemFromStore(selectedItem.id);
      setSelectedQuantity((prev) => prev - 1);
      if (selectedQuantity <= 1) {
        setIsModalOpen(false);
        setSelectedItem(null);
        setSelectedInventoryItem(null);
      }
    }
  }, [selectedItem, selectedQuantity, handleUseItemFromStore, updateHealth, updateStamina, updateMorale]);

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-500" />
            物资背包
          </CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-3 gap-3"
          >
            {gridItems.map((slot, index) => {
              const rarityConfig = slot ? rarityColors[slot.item.rarity] : rarityColors.common;

              return (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 300 }}
                  whileHover={slot ? { scale: 1.05, y: -2 } : undefined}
                  whileTap={slot ? { scale: 0.95 } : undefined}
                  onClick={() => handleItemClick(slot)}
                  className={`
                    aspect-square rounded-xl border-2 flex flex-col items-center justify-center
                    transition-all duration-200 relative overflow-hidden
                    ${slot
                      ? `${rarityConfig.bg} ${rarityConfig.border} ${rarityConfig.glow} cursor-pointer hover:shadow-lg ${slot.item.rarity === 'rare' ? 'shadow-lg' : ''}`
                      : 'bg-gray-50 dark:bg-dark-700/30 border-dashed border-gray-200 dark:border-dark-700'
                    }
                  `}
                >
                  {slot ? (
                    <>
                      <motion.span
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 3, repeat: Infinity, delay: index * 0.3 }}
                        className="text-3xl mb-1"
                      >
                        {slot.item.emoji}
                      </motion.span>
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300 truncate w-full px-2 text-center">
                        {slot.item.name}
                      </span>
                      <div className="absolute top-1 right-1">
                        <Badge variant="secondary" size="sm">
                          x{slot.quantity}
                        </Badge>
                      </div>
                      {(slot.inventoryItem.roomId || slot.inventoryItem.scenario) && (
                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 text-[9px] text-gray-400 dark:text-gray-500">
                          {slot.inventoryItem.scenario && (
                            <div className="flex items-center gap-0.5">
                              <span>📋</span>
                              <span>{scenarioNameMap[slot.inventoryItem.scenario] || slot.inventoryItem.scenario}</span>
                            </div>
                          )}
                          {slot.inventoryItem.roomId && (
                            <div className="flex items-center gap-0.5">
                              <MapPin className="w-2.5 h-2.5" />
                              <span>{roomNameMap[slot.inventoryItem.roomId] || slot.inventoryItem.roomId}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-300 dark:text-gray-600">
                      <Package className="w-6 h-6 mb-1 opacity-30" />
                      <span className="text-xs">空位</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>背包容量: {inventory.length}/9</span>
            <Badge variant="info" size="sm">
              点击物品查看详情
            </Badge>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {isModalOpen && (
          <ItemDetailModal
            item={selectedItem}
            quantity={selectedQuantity}
            inventoryItem={selectedInventoryItem || undefined}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onUse={handleUseItem}
          />
        )}
      </AnimatePresence>
    </>
  );
}
