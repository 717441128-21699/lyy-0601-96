import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Zap, Shield, Backpack, Users, ChevronDown, ChevronUp, Package } from 'lucide-react';
import { useState } from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import ProgressBar from '@/components/ui/ProgressBar';
import StatCircle from '@/components/ui/StatCircle';
import { cn } from '@/lib/utils';
import type { Item } from '@/types';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface InventoryItemWithDetails {
  item: Item;
  quantity: number;
}

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const { health, stamina, morale, teammates, inventory } = usePlayerStore();
  const { items } = useDataStore();
  const [showTeammates, setShowTeammates] = useState(true);
  const [showInventory, setShowInventory] = useState(true);

  const inventoryWithDetails: InventoryItemWithDetails[] = inventory
    .map(inv => {
      const item = items.find(i => i.id === inv.itemId);
      if (!item) return null;
      return { item, quantity: inv.quantity };
    })
    .filter((item): item is InventoryItemWithDetails => item !== null);

  const sidebarVariants = {
    open: { x: 0, opacity: 1 },
    closed: { x: -320, opacity: 0 },
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        variants={sidebarVariants}
        initial="closed"
        animate={isOpen ? 'open' : 'closed'}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-72 pt-24 pb-4 overflow-y-auto',
          'bg-white dark:bg-dark-900 border-r border-gray-200 dark:border-dark-700',
          'shadow-xl lg:shadow-none',
          'hidden lg:block'
        )}
      >
        <div className="px-4 space-y-6">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Heart className="w-4 h-4" />
              角色状态
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <StatCircle
                value={health}
                label="健康"
                icon={<Heart className="w-4 h-4 text-red-500" />}
                size="sm"
              />
              <StatCircle
                value={stamina}
                label="体力"
                icon={<Zap className="w-4 h-4 text-yellow-500" />}
                size="sm"
              />
              <StatCircle
                value={morale}
                label="士气"
                icon={<Shield className="w-4 h-4 text-blue-500" />}
                size="sm"
              />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">健康值</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{health}/100</span>
                </div>
                <ProgressBar value={health} color={health < 30 ? 'danger' : health < 60 ? 'warning' : 'success'} size="sm" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">体力值</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{stamina}/100</span>
                </div>
                <ProgressBar value={stamina} color={stamina < 30 ? 'danger' : stamina < 60 ? 'warning' : 'success'} size="sm" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">士气值</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{morale}/100</span>
                </div>
                <ProgressBar value={morale} color={morale < 30 ? 'danger' : morale < 60 ? 'warning' : 'success'} size="sm" />
              </div>
            </div>
          </motion.div>

          <div className="h-px bg-gray-200 dark:bg-dark-700" />

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <button
              onClick={() => setShowTeammates(!showTeammates)}
              className="w-full flex items-center justify-between text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3"
            >
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                队友状态
              </span>
              {showTeammates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            <AnimatePresence>
              {showTeammates && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-2"
                >
                  {teammates.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
                      暂无队友信息
                    </p>
                  ) : (
                    teammates.map((teammate, index) => (
                      <motion.div
                        key={teammate.id}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-800 rounded-xl"
                      >
                        <div className="text-2xl">{teammate.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 dark:text-white truncate">{teammate.name}</p>
                            <span className={cn(
                              'px-2 py-0.5 text-xs rounded-full',
                              teammate.status === 'normal' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                              teammate.status === 'injured' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
                              teammate.status === 'unconscious' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                              teammate.status === 'rescued' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                            )}>
                              {teammate.status === 'normal' ? '正常' : teammate.status === 'injured' ? '受伤' : teammate.status === 'unconscious' ? '昏迷' : '已获救'}
                            </span>
                          </div>
                          <div className="mt-1">
                            <ProgressBar
                              value={teammate.health}
                              max={teammate.maxHealth}
                              size="sm"
                              color={teammate.health < 30 ? 'danger' : 'success'}
                            />
                          </div>
                          {teammate.injury && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                              {teammate.injury}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <div className="h-px bg-gray-200 dark:bg-dark-700" />

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={() => setShowInventory(!showInventory)}
              className="w-full flex items-center justify-between text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3"
            >
              <span className="flex items-center gap-2">
                <Backpack className="w-4 h-4" />
                物资背包
              </span>
              {showInventory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            <AnimatePresence>
              {showInventory && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {inventoryWithDetails.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-400 dark:text-gray-500">背包空空如也</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">探索房间收集物资吧</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {inventoryWithDetails.map(({ item, quantity }, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: index * 0.05, type: 'spring', stiffness: 300 }}
                          className="relative group"
                        >
                          <div className={cn(
                            'aspect-square rounded-xl flex items-center justify-center text-2xl',
                            'bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-dark-700',
                            'hover:border-primary-400 dark:hover:border-primary-600 transition-colors cursor-help',
                            item.rarity === 'uncommon' && 'ring-2 ring-green-400/50',
                            item.rarity === 'rare' && 'ring-2 ring-purple-400/50',
                          )}>
                            {item.emoji}
                          </div>
                          {quantity > 1 && (
                            <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                              {quantity}
                            </span>
                          )}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none w-40 z-50">
                            <p className="font-semibold">{item.name}</p>
                            <p className="text-gray-300 text-xs mt-1">{item.description}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </motion.aside>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            variants={sidebarVariants}
            initial="closed"
            animate="open"
            exit="closed"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={cn(
              'fixed left-0 top-0 z-50 h-screen w-72 pt-24 pb-4 overflow-y-auto',
              'bg-white dark:bg-dark-900 border-r border-gray-200 dark:border-dark-700',
              'lg:hidden'
            )}
          >
            <div className="px-4 space-y-6">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  角色状态
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <StatCircle
                    value={health}
                    label="健康"
                    icon={<Heart className="w-4 h-4 text-red-500" />}
                    size="sm"
                  />
                  <StatCircle
                    value={stamina}
                    label="体力"
                    icon={<Zap className="w-4 h-4 text-yellow-500" />}
                    size="sm"
                  />
                  <StatCircle
                    value={morale}
                    label="士气"
                    icon={<Shield className="w-4 h-4 text-blue-500" />}
                    size="sm"
                  />
                </div>
              </motion.div>

              <div className="h-px bg-gray-200 dark:bg-dark-700" />

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  onClick={() => setShowTeammates(!showTeammates)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    队友状态
                  </span>
                  {showTeammates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <AnimatePresence>
                  {showTeammates && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden space-y-2"
                    >
                      {teammates.length === 0 ? (
                        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
                          暂无队友信息
                        </p>
                      ) : (
                        teammates.map((teammate) => (
                          <div
                            key={teammate.id}
                            className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-dark-800 rounded-xl"
                          >
                            <div className="text-2xl">{teammate.avatar}</div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white truncate">{teammate.name}</p>
                              <span className={cn(
                                'text-xs',
                                teammate.status === 'normal' && 'text-green-600',
                                teammate.status === 'injured' && 'text-yellow-600',
                                teammate.status === 'unconscious' && 'text-red-600',
                                teammate.status === 'rescued' && 'text-blue-600',
                              )}>
                                {teammate.status === 'normal' ? '正常' : teammate.status === 'injured' ? '受伤' : teammate.status === 'unconscious' ? '昏迷' : '已获救'}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <div className="h-px bg-gray-200 dark:bg-dark-700" />

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <button
                  onClick={() => setShowInventory(!showInventory)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3"
                >
                  <span className="flex items-center gap-2">
                    <Backpack className="w-4 h-4" />
                    物资背包
                  </span>
                  {showInventory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <AnimatePresence>
                  {showInventory && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      {inventoryWithDetails.length === 0 ? (
                        <div className="text-center py-8">
                          <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                          <p className="text-sm text-gray-400 dark:text-gray-500">背包空空如也</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 gap-2">
                          {inventoryWithDetails.map(({ item, quantity }) => (
                            <div key={item.id} className="relative">
                              <div className={cn(
                                'aspect-square rounded-xl flex items-center justify-center text-2xl',
                                'bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-dark-700',
                              )}>
                                {item.emoji}
                              </div>
                              {quantity > 1 && (
                                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                  {quantity}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
