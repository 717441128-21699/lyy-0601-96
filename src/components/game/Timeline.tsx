import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, Lightbulb, MapPin, AlertTriangle } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useGameStore } from '@/store/useGameStore';
import type { ChoiceHistory } from '@/types';

const mockHistory: ChoiceHistory[] = [
  {
    id: '1',
    timestamp: Date.now() - 300000,
    eventId: 'fire_event_001',
    eventTitle: '突发火灾',
    selectedOption: '返回教室拿取重要物品',
    isCorrect: false,
    correctOption: '立即从最近的安全出口撤离',
    explanation: '火灾逃生时，时间就是生命，切勿因贪恋财物而延误逃生时机。',
    consequence: '你返回教室拿东西，但浓烟已经弥漫，你吸入了大量有毒气体。',
    roomId: 'classroom-301',
    type: 'event',
  },
  {
    id: '2',
    timestamp: Date.now() - 240000,
    eventId: 'fire_quiz_001',
    eventTitle: '火灾逃生自救方法',
    selectedOption: '用手拍打火焰',
    isCorrect: false,
    correctOption: '就地打滚压灭火焰',
    explanation: '当身上衣物着火时，应立即就地打滚，利用身体隔绝空气来压灭火焰。用手拍打可能会将火种带到其他部位。',
    consequence: '你用手拍打火焰，导致手部被烧伤，火焰蔓延更快了。',
    roomId: 'hallway-north',
    type: 'quiz',
  },
  {
    id: '3',
    timestamp: Date.now() - 180000,
    eventId: 'fire_event_002',
    eventTitle: '遇到受伤同学',
    selectedOption: '大声呼救等待救援',
    isCorrect: false,
    correctOption: '先确保自身安全再寻求帮助',
    explanation: '在确保自身安全的前提下再进行救助，否则可能造成更多伤亡。应先撤离到安全区域，然后告知救援人员伤者位置。',
    consequence: '你停留在原地呼救，浓烟越来越浓，你们都陷入了危险。',
    roomId: 'hallway-north',
    type: 'event',
  },
  {
    id: '4',
    timestamp: Date.now() - 120000,
    eventId: 'fire_quiz_002',
    eventTitle: '灭火器使用方法',
    selectedOption: '对准火焰顶部喷射',
    isCorrect: false,
    correctOption: '对准火焰根部喷射',
    explanation: '使用灭火器时，应将喷口对准火焰根部进行喷射，这样才能有效灭火。对准火焰顶部无法扑灭火源。',
    consequence: '你对准火焰顶部喷射，不仅没有灭火，反而浪费了宝贵的灭火剂。',
    roomId: 'office',
    type: 'quiz',
  },
  {
    id: '5',
    timestamp: Date.now() - 60000,
    eventId: 'fire_event_003',
    eventTitle: '安全出口选择',
    selectedOption: '乘坐电梯快速撤离',
    isCorrect: false,
    correctOption: '使用楼梯步行撤离',
    explanation: '火灾时绝对不能乘坐电梯，因为电梯可能因断电而停运，同时电梯井容易形成烟囱效应，使人窒息。',
    consequence: '你进入电梯后不久，电梯突然停运，你被困在了电梯里。',
    roomId: 'staircase',
    type: 'event',
  },
];

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  if (minutes > 0) {
    return `${minutes}分${seconds}秒前`;
  }
  return `${seconds}秒前`;
}

interface TimelineItemProps {
  choice: ChoiceHistory;
  index: number;
  isLast: boolean;
}

function TimelineItem({ choice, index, isLast }: TimelineItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      initial={{ x: -30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
      className="relative"
    >
      {!isLast && (
        <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-gray-200 dark:bg-dark-600" />
      )}

      <div className="flex gap-4">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-4 ${
            choice.isCorrect
              ? 'bg-success-100 dark:bg-success-900/30 border-success-200 dark:border-success-800'
              : 'bg-danger-100 dark:bg-danger-900/30 border-danger-200 dark:border-danger-800'
          }`}
        >
          {choice.isCorrect ? (
            <CheckCircle className="w-5 h-5 text-success-500" />
          ) : (
            <XCircle className="w-5 h-5 text-danger-500" />
          )}
        </motion.div>

        <div className="flex-1 pb-6">
          <motion.div
            whileHover={{ scale: 1.01 }}
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-4 rounded-xl border cursor-pointer transition-all ${
              choice.isCorrect
                ? 'bg-success-50 dark:bg-success-900/10 border-success-200 dark:border-success-800 hover:shadow-md hover:shadow-success-500/10'
                : 'bg-danger-50 dark:bg-danger-900/10 border-danger-200 dark:border-danger-800 hover:shadow-md hover:shadow-danger-500/10'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={`font-semibold ${
                    choice.isCorrect ? 'text-success-700 dark:text-success-300' : 'text-danger-700 dark:text-danger-300'
                  }`}>
                    {choice.eventTitle}
                  </h4>
                  <Badge
                    variant={choice.isCorrect ? 'success' : 'danger'}
                    size="sm"
                  >
                    {choice.isCorrect ? '正确' : '错误'}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(choice.timestamp)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {choice.roomId}
                  </span>
                  <span>{getTimeAgo(choice.timestamp)}</span>
                </div>
              </div>
              <motion.button
                animate={{ rotate: isExpanded ? 180 : 0 }}
                className="p-1 rounded-lg hover:bg-white/50 dark:hover:bg-dark-800/50 transition-colors"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </motion.button>
            </div>

            <div className={`text-sm ${
              choice.isCorrect ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'
            }`}>
              <span className="font-medium">你的选择: </span>
              {choice.selectedOption}
            </div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-600 space-y-3">
                    {!choice.isCorrect && choice.correctOption && (
                      <div className="flex items-start gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium text-success-600 dark:text-success-400">正确答案: </span>
                          <span className="text-success-700 dark:text-success-300">{choice.correctOption}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2 text-sm">
                      <AlertTriangle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        choice.isCorrect ? 'text-success-500' : 'text-danger-500'
                      }`} />
                      <div>
                        <span className={`font-medium ${
                          choice.isCorrect ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'
                        }`}>结果: </span>
                        <span className="text-gray-700 dark:text-gray-300">{choice.consequence}</span>
                      </div>
                    </div>

                    {choice.explanation && (
                      <div className="flex items-start gap-2 text-sm p-3 rounded-lg bg-info-50 dark:bg-info-900/20">
                        <Lightbulb className="w-4 h-4 text-info-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium text-info-700 dark:text-info-300">知识解析: </span>
                          <span className="text-info-600 dark:text-info-400">{choice.explanation}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Timeline() {
  const { choiceHistory } = useGameStore();
  const [showAll, setShowAll] = useState(false);

  const displayHistory = choiceHistory.length > 0 ? choiceHistory : mockHistory;
  const visibleHistory = showAll ? displayHistory : displayHistory.slice(0, 3);

  const correctCount = displayHistory.filter((c) => c.isCorrect).length;
  const wrongCount = displayHistory.filter((c) => !c.isCorrect).length;
  const accuracy = displayHistory.length > 0
    ? Math.round((correctCount / displayHistory.length) * 100)
    : 0;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary-500" />
            选择回溯
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="success" size="sm">
              <CheckCircle className="w-3 h-3 mr-1" />
              {correctCount}
            </Badge>
            <Badge variant="danger" size="sm">
              <XCircle className="w-3 h-3 mr-1" />
              {wrongCount}
            </Badge>
            <Badge variant="primary" size="sm">
              正确率 {accuracy}%
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {displayHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <History className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">暂无选择记录</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">开始探索后，你的选择将记录在这里</p>
          </motion.div>
        ) : (
          <>
            <div className="space-y-1">
              {visibleHistory.map((choice, index) => (
                <TimelineItem
                  key={choice.id}
                  choice={choice}
                  index={index}
                  isLast={index === visibleHistory.length - 1}
                />
              ))}
            </div>

            {displayHistory.length > 3 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setShowAll(!showAll)}
                className="w-full mt-4 py-3 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    收起
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    查看全部 {displayHistory.length} 条记录
                  </>
                )}
              </motion.button>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 p-4 rounded-xl bg-gradient-to-r from-primary-50 to-info-50 dark:from-primary-900/20 dark:to-info-900/20 border border-primary-200 dark:border-primary-800"
            >
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-primary-700 dark:text-primary-300 mb-1">💡 学习提示</p>
                  <p className="text-sm text-primary-600 dark:text-primary-400">
                    点击每条记录可以查看详细解析，了解正确的应急处理方法。从错误中学习，在真正的危险来临时做出正确选择！
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
