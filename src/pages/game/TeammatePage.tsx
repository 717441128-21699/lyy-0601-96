import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Heart, MapPin, AlertCircle, CheckCircle2, XCircle, ArrowLeft, Package, Info, Clock, UserCheck } from 'lucide-react';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import Modal from '@/components/ui/Modal';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { Teammate, Item, InventoryItem } from '@/types';

interface MedicalItem {
  item: Item;
  inventoryItem: InventoryItem;
  requiredQuantity: number;
  effectiveness: number;
  recommendedFor: string[];
}

export default function TeammatePage() {
  const { teammateId } = useParams<{ teammateId: string }>();
  const navigate = useNavigate();
  const { teammates, inventory, removeItem, rescueTeammate: rescueTeammateInPlayerStore } = usePlayerStore();
  const { rescueTeammate: rescueTeammateInGameStore, addScore, checkAndUnlockBadges } = useGameStore();
  const { items } = useDataStore();
  const [teammate, setTeammate] = useState<Teammate | null>(null);
  const [selectedItem, setSelectedItem] = useState<MedicalItem | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [rescueResult, setRescueResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (teammateId) {
      const found = teammates.find(t => t.id === teammateId);
      setTeammate(found || null);
    }
  }, [teammateId, teammates]);

  const medicalItems: MedicalItem[] = useMemo(() => {
    const getTotalQuantity = (itemId: string) => {
      return inventory.filter(i => i.itemId === itemId).reduce((sum, i) => sum + i.quantity, 0);
    };

    const getFirstInventoryItem = (itemId: string): InventoryItem | null => {
      const items = inventory.filter(i => i.itemId === itemId).sort((a, b) => a.acquiredAt - b.acquiredAt);
      if (items.length === 0) return null;
      return { ...items[0], quantity: getTotalQuantity(itemId) };
    };

    return [
      {
        item: items.find(i => i.id === 'bandage') || { id: 'bandage', name: '绷带', emoji: '🩹', description: '用于包扎伤口，止血消炎', category: 'medical', rarity: 'common', maxStack: 4, effects: [{ type: 'teammate_health', value: 25 }], usable: true },
        inventoryItem: getFirstInventoryItem('bandage') || { itemId: 'bandage', quantity: 0, acquiredAt: 0, used: false },
        requiredQuantity: 1,
        effectiveness: 25,
        recommendedFor: ['腿部擦伤', '轻微出血', '擦伤'],
      },
      {
        item: items.find(i => i.id === 'medicine') || { id: 'medicine', name: '药品', emoji: '💊', description: '常用药物，可治疗轻微伤病', category: 'medical', rarity: 'common', maxStack: 3, effects: [{ type: 'teammate_health', value: 30 }], usable: true },
        inventoryItem: getFirstInventoryItem('medicine') || { itemId: 'medicine', quantity: 0, acquiredAt: 0, used: false },
        requiredQuantity: 1,
        effectiveness: 30,
        recommendedFor: ['感冒', '头痛', '轻微不适', '发烧'],
      },
      {
        item: items.find(i => i.id === 'firstAidKit') || { id: 'firstAidKit', name: '急救包', emoji: '🩺', description: '综合急救用品，大幅恢复生命值', category: 'medical', rarity: 'rare', maxStack: 2, effects: [{ type: 'teammate_health', value: 60 }], usable: true },
        inventoryItem: getFirstInventoryItem('firstAidKit') || { itemId: 'firstAidKit', quantity: 0, acquiredAt: 0, used: false },
        requiredQuantity: 1,
        effectiveness: 60,
        recommendedFor: ['头部受伤', '昏迷', '烧伤', '重伤', '扭伤'],
      },
    ];
  }, [inventory, items]);

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'normal': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'injured': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'unconscious': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'rescued': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'normal': return '正常';
      case 'injured': return '受伤';
      case 'unconscious': return '昏迷';
      case 'rescued': return '已获救';
      default: return status;
    }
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
      laboratory: '实验室',
      gymnasium: '体育馆',
      dormitory: '宿舍',
      canteen: '食堂',
      rooftop: '天台',
    };
    return roomNames[roomId] || roomId;
  };

  const isRecommendedItem = (item: MedicalItem) => {
    if (!teammate?.injury) return false;
    return item.recommendedFor.some(rec => teammate.injury?.includes(rec));
  };

  const canRescue = (item: MedicalItem) => {
    return item.inventoryItem.quantity >= item.requiredQuantity;
  };

  const handleRescue = () => {
    if (!selectedItem || !teammate) return;

    if (teammate.status === 'rescued') {
      setRescueResult({
        success: false,
        message: `${teammate.name} 已经被救援，无需重复救治！`,
      });
      setShowResult(true);
      return;
    }

    if (!canRescue(selectedItem)) {
      setRescueResult({
        success: false,
        message: `物资不足！需要 ${selectedItem.requiredQuantity} 个 ${selectedItem.item.name}，但你只有 ${selectedItem.inventoryItem.quantity} 个。`,
      });
      setShowResult(true);
      return;
    }

    removeItem(selectedItem.item.id, selectedItem.requiredQuantity);
    rescueTeammateInPlayerStore(teammate.id, selectedItem.item.id);
    rescueTeammateInGameStore(teammate.id);
    addScore(30);
    checkAndUnlockBadges();

    const effectiveness = isRecommendedItem(selectedItem) ? '效果极佳！' : '虽然不是最佳选择，但也起到了作用。';
    setRescueResult({
      success: true,
      message: `救治成功！${teammate.name} 已恢复健康。${effectiveness} 获得 +30 救援得分！`,
    });
    setShowResult(true);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/game/status');
    }
  };

  if (!teammate) {
    return (
      <GamePageLayout title="队友救治" className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">未找到该队友信息</p>
          <Button onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
            返回状态页面
          </Button>
        </div>
      </GamePageLayout>
    );
  }

  if (teammate.status === 'normal') {
    return (
      <GamePageLayout title="队友救治" className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {teammate.name} 状态良好，无需救治。
          </p>
          <Button onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
            返回状态页面
          </Button>
        </div>
      </GamePageLayout>
    );
  }

  if (teammate.status === 'rescued') {
    const formatTime = (timestamp: number) => {
      return new Date(timestamp).toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    };

    const getItemName = (itemId: string) => {
      const names: Record<string, string> = {
        bandage: '绷带',
        medicine: '药品',
        firstAidKit: '急救包',
      };
      return names[itemId] || itemId;
    };

    return (
      <GamePageLayout title="队友救治" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-green-500" />
              已成功救援
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-7xl"
              >
                {teammate.avatar}
              </motion.div>
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{teammate.name}</h2>
                  <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusBg(teammate.status))}>
                    {getStatusLabel(teammate.status)}
                  </span>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-semibold">救援成功</span>
                  </div>
                  
                  {teammate.rescueTime && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>救援时间：{formatTime(teammate.rescueTime)}</span>
                    </div>
                  )}
                  
                  {teammate.rescueItem && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Package className="w-4 h-4" />
                      <span>使用物资：{getItemName(teammate.rescueItem)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin className="w-4 h-4 text-primary-500" />
                  <span>位置：{getRoomName(teammate.position)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              救治记录
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-blue-700 dark:text-blue-300 text-sm">
                {teammate.name} 已成功获救，无需再次救治。你可以继续探索其他区域或救治其他受伤的队友。
              </p>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handleBack}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          className="w-full"
        >
          返回状态页面
        </Button>
      </GamePageLayout>
    );
  }

  return (
    <GamePageLayout title="队友救治" className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" />
            队友详情
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-7xl"
            >
              {teammate.avatar}
            </motion.div>
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{teammate.name}</h2>
                <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getStatusBg(teammate.status))}>
                  {getStatusLabel(teammate.status)}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    健康值
                  </span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {teammate.health} / {teammate.maxHealth}
                  </span>
                </div>
                <ProgressBar
                  value={teammate.health}
                  max={teammate.maxHealth}
                  color={teammate.health < 30 ? 'danger' : 'warning'}
                />
              </div>

              {teammate.injury && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-yellow-800 dark:text-yellow-400">伤情：{teammate.injury}</p>
                      {teammate.injuryDescription && (
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">{teammate.injuryDescription}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4 text-primary-500" />
                <span>位置：{getRoomName(teammate.position)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-500" />
            选择救治物资
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-4">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-700 dark:text-blue-300">
                选择合适的物资进行救治。推荐物资会有更高的救治效果。不同的伤情需要不同的物资，请根据队友的伤情选择。
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {medicalItems.map((medicalItem, index) => {
              const recommended = isRecommendedItem(medicalItem);
              const available = canRescue(medicalItem);
              const isSelected = selectedItem?.item.id === medicalItem.item.id;

              return (
                <motion.div
                  key={medicalItem.item.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => available && setSelectedItem(medicalItem)}
                  className={cn(
                    'p-4 rounded-xl border-2 transition-all',
                    isSelected
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : available
                        ? 'border-gray-200 dark:border-dark-700 hover:border-primary-300 dark:hover:border-primary-700 cursor-pointer'
                        : 'border-gray-200 dark:border-dark-700 opacity-50 cursor-not-allowed',
                    recommended && 'ring-2 ring-green-400/50 dark:ring-green-500/50'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{medicalItem.item.emoji}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 dark:text-white">{medicalItem.item.name}</span>
                        {recommended && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            推荐
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{medicalItem.item.description}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-gray-500 dark:text-gray-400">
                          持有数量: <span className={cn('font-semibold', available ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>{medicalItem.inventoryItem.quantity}</span>
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          恢复效果: <span className="font-semibold text-green-600 dark:text-green-400">+{medicalItem.effectiveness}</span>
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          适用: {medicalItem.recommendedFor.join('、')}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-6 h-6 text-primary-500" />
                    )}
                    {!available && (
                      <XCircle className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              className="flex-1"
            >
              返回
            </Button>
            <Button
              onClick={handleRescue}
              disabled={!selectedItem}
              className="flex-1"
            >
              {selectedItem ? `使用 ${selectedItem.item.name} 救治` : '请选择救治物资'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={showResult}
        onClose={() => {
          setShowResult(false);
          if (rescueResult?.success) {
            handleBack();
          }
        }}
        title={rescueResult?.success ? '救治成功！' : '救治失败'}
      >
        <div className="space-y-4">
          <div className={cn(
            'p-4 rounded-xl text-center',
            rescueResult?.success
              ? 'bg-green-50 dark:bg-green-900/20'
              : 'bg-red-50 dark:bg-red-900/20'
          )}>
            <div className="mb-3">
              {rescueResult?.success ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="inline-flex"
                >
                  <CheckCircle2 className="w-16 h-16 text-green-500" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="inline-flex"
                >
                  <XCircle className="w-16 h-16 text-red-500" />
                </motion.div>
              )}
            </div>
            <p className={cn(
              'text-lg font-semibold',
              rescueResult?.success
                ? 'text-green-700 dark:text-green-400'
                : 'text-red-700 dark:text-red-400'
            )}>
              {rescueResult?.message}
            </p>
            {rescueResult?.success && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="text-2xl">{teammate.avatar}</span>
                <Heart className="w-5 h-5 text-green-500" />
                <span className="text-green-600 dark:text-green-400">
                  {teammate.name} 已恢复健康！
                </span>
              </div>
            )}
          </div>

          <Button
            onClick={() => {
              setShowResult(false);
              if (rescueResult?.success) {
                handleBack();
              }
            }}
            className="w-full"
          >
            {rescueResult?.success ? '返回状态页面' : '重新选择'}
          </Button>
        </div>
      </Modal>
    </GamePageLayout>
  );
}
