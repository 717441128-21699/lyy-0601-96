import type { RatingGrade, GameState, Difficulty } from '@/types';

interface ScoreBreakdown {
  totalScore: number;
  accuracyScore: number;
  timeScore: number;
  knowledgeScore: number;
  rescueScore: number;
  survivalScore: number;
  difficultyBonus: number;
}

interface ScoringConfig {
  maxAccuracyWeight: number;
  maxTimeWeight: number;
  maxKnowledgeWeight: number;
  maxRescueWeight: number;
  maxSurvivalWeight: number;
  difficultyMultiplier: Record<Difficulty, number>;
  gradeThresholds: Record<RatingGrade, number>;
}

const defaultConfig: ScoringConfig = {
  maxAccuracyWeight: 300,
  maxTimeWeight: 200,
  maxKnowledgeWeight: 200,
  maxRescueWeight: 150,
  maxSurvivalWeight: 150,
  difficultyMultiplier: {
    easy: 1,
    normal: 1.2,
    hard: 1.5,
  },
  gradeThresholds: {
    S: 900,
    A: 750,
    B: 600,
    C: 400,
    D: 0,
  },
};

export function calculateScore(
  state: GameState,
  config: Partial<ScoringConfig> = {}
): ScoreBreakdown {
  const cfg = { ...defaultConfig, ...config };
  const { correctChoices = state.correctChoices, wrongChoices = state.wrongChoices } = state;
  const totalChoices = correctChoices + wrongChoices;

  const accuracyScore =
    totalChoices > 0
      ? Math.round(
          (correctChoices / totalChoices) * cfg.maxAccuracyWeight
        )
      : 0;

  const maxTime = 300;
  const timeRatio = Math.max(0, Math.min(1, state.survivalTime / maxTime));
  const timeScore = Math.round(timeRatio * cfg.maxTimeWeight);

  const knowledgeScore = Math.min(
    state.knowledgePoints * 10,
    cfg.maxKnowledgeWeight
  );

  const rescueScore = Math.min(
    state.rescuedTeammates * 30,
    cfg.maxRescueWeight
  );

  const survivalScore = state.isCompleted ? cfg.maxSurvivalWeight : 0;

  const baseScore =
    accuracyScore + timeScore + knowledgeScore + rescueScore + survivalScore;

  const difficultyMultiplier = cfg.difficultyMultiplier[state.difficulty];
  const difficultyBonus = Math.round(
    baseScore * (difficultyMultiplier - 1)
  );

  const totalScore = baseScore + difficultyBonus;

  return {
    totalScore,
    accuracyScore,
    timeScore,
    knowledgeScore,
    rescueScore,
    survivalScore,
    difficultyBonus,
  };
}

export function calculateGrade(score: number): RatingGrade {
  const thresholds: RatingGrade[] = ['S', 'A', 'B', 'C', 'D'];

  for (const grade of thresholds) {
    if (score >= defaultConfig.gradeThresholds[grade]) {
      return grade;
    }
  }

  return 'D';
}

export function getGradeColor(grade: RatingGrade): string {
  const colors: Record<RatingGrade, string> = {
    S: '#FFD700',
    A: '#C0C0C0',
    B: '#CD7F32',
    C: '#4682B4',
    D: '#8B4513',
  };
  return colors[grade];
}

export function getGradeDescription(grade: RatingGrade): string {
  const descriptions: Record<RatingGrade, string> = {
    S: '完美表现！你是真正的生存大师！',
    A: '优秀！你的应急处理能力非常出色！',
    B: '良好！继续保持，还有提升空间！',
    C: '及格，需要加强安全知识学习！',
    D: '需要努力，建议多进行安全演练！',
  };
  return descriptions[grade];
}

export function calculateAccuracyRate(
  correct: number,
  total: number
): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function formatScore(score: number): string {
  return score.toLocaleString('zh-CN');
}
