import type { ChoiceHistory, QuizQuestion } from '@/types';

type ErrorCategory = 'knowledge' | 'decision' | 'teamwork';

interface ErrorAnalysis {
  category: ErrorCategory;
  count: number;
  percentage: number;
  examples: string[];
}

interface Suggestion {
  category: ErrorCategory;
  title: string;
  description: string;
  tips: string[];
  resources: string[];
  priority: 'high' | 'medium' | 'low';
}

interface SuggestionResult {
  errors: ErrorAnalysis[];
  suggestions: Suggestion[];
  overallAdvice: string;
}

const categoryConfig: Record<ErrorCategory, { name: string; icon: string }> = {
  knowledge: { name: '知识类', icon: '📚' },
  decision: { name: '判断类', icon: '🎯' },
  teamwork: { name: '协作类', icon: '🤝' },
};

const suggestionTemplates: Record<ErrorCategory, Omit<Suggestion, 'priority'>> = {
  knowledge: {
    category: 'knowledge',
    title: '加强安全知识学习',
    description: '你在安全知识方面存在薄弱环节，建议系统学习相关知识。',
    tips: [
      '每天花15分钟学习安全知识手册',
      '关注安全教育公众号获取资讯',
      '参加安全知识培训课程',
      '做练习题巩固记忆',
    ],
    resources: ['《应急安全知识手册》', '国家应急管理部官网'],
  },
  decision: {
    category: 'decision',
    title: '提升应急判断能力',
    description: '你在紧急情况下的判断能力需要加强，建议多进行模拟演练。',
    tips: [
      '多参与应急模拟演练',
      '学习典型事故案例分析',
      '培养快速评估风险的能力',
      '练习在压力下冷静思考',
    ],
    resources: ['《应急决策指南》', '事故案例分析视频'],
  },
  teamwork: {
    category: 'teamwork',
    title: '增强团队协作意识',
    description: '你在团队协作方面需要提升，建议加强团队配合训练。',
    tips: [
      '积极参与团队协作训练',
      '学习有效沟通技巧',
      '了解团队成员的角色职责',
      '练习紧急情况下的信息传递',
    ],
    resources: ['《团队应急协作手册》', '团队沟通培训课程'],
  },
};

export function analyzeErrors(
  choiceHistory: ChoiceHistory[],
  questions: QuizQuestion[] = []
): ErrorAnalysis[] {
  const wrongChoices = choiceHistory.filter((c) => !c.isCorrect);
  const totalWrong = wrongChoices.length;
  if (totalWrong === 0) return [];

  const counts: Record<ErrorCategory, { count: number; examples: string[] }> = {
    knowledge: { count: 0, examples: [] },
    decision: { count: 0, examples: [] },
    teamwork: { count: 0, examples: [] },
  };

  wrongChoices.forEach((choice) => {
    const question = questions.find((q) => q.id === choice.eventId);
    const category = question?.category || 'knowledge';
    counts[category].count++;
    if (counts[category].examples.length < 3) {
      counts[category].examples.push(choice.eventTitle);
    }
  });

  return (Object.keys(counts) as ErrorCategory[])
    .map((category) => ({
      category,
      count: counts[category].count,
      percentage: Math.round((counts[category].count / totalWrong) * 100),
      examples: counts[category].examples,
    }))
    .filter((e) => e.count > 0)
    .sort((a, b) => b.count - a.count);
}

export function generateSuggestions(
  choiceHistory: ChoiceHistory[],
  questions: QuizQuestion[] = []
): SuggestionResult {
  const errors = analyzeErrors(choiceHistory, questions);

  if (errors.length === 0) {
    return {
      errors: [],
      suggestions: [],
      overallAdvice: '太棒了！你在所有问题上都做出了正确选择！',
    };
  }

  const suggestions: Suggestion[] = errors.map((error, index) => ({
    ...suggestionTemplates[error.category],
    priority: index === 0 ? 'high' : index === 1 ? 'medium' : 'low',
  }));

  const totalChoices = choiceHistory.length;
  const wrongCount = choiceHistory.filter((c) => !c.isCorrect).length;
  const accuracy = Math.round(((totalChoices - wrongCount) / totalChoices) * 100);

  let overallAdvice: string;
  if (accuracy >= 90) {
    overallAdvice = `正确率 ${accuracy}%，表现优秀！建议重点关注薄弱环节。`;
  } else if (accuracy >= 70) {
    overallAdvice = `正确率 ${accuracy}%，表现良好！针对错误类型加强学习。`;
  } else if (accuracy >= 50) {
    overallAdvice = `正确率 ${accuracy}%，还需努力！建议系统学习安全知识。`;
  } else {
    overallAdvice = `正确率 ${accuracy}%，需要加强！建议从基础知识开始。`;
  }

  return { errors, suggestions, overallAdvice };
}

export function formatSuggestions(result: SuggestionResult): string {
  if (result.suggestions.length === 0) return result.overallAdvice;

  let output = `${result.overallAdvice}\n\n`;

  result.suggestions.forEach((s, i) => {
    const config = categoryConfig[s.category];
    const priority = s.priority === 'high' ? '重点' : s.priority === 'medium' ? '适当' : '持续';
    output += `${i + 1}. ${config.icon} ${s.title} [${priority}]\n`;
    output += `   ${s.description}\n\n   建议：\n`;
    s.tips.slice(0, 3).forEach((tip) => {
      output += `   • ${tip}\n`;
    });
    output += '\n';
  });

  return output;
}

export function getCategoryName(category: ErrorCategory): string {
  return categoryConfig[category].name;
}
