export interface AchievementItem {
  slug: string
  title: string
  description: string
  icon: string
  category: string
  xpReward: number
  unlocked: boolean
  unlockedAt: string | null
}

export interface GamificationCounters {
  tasksCreated: number
  tasksCompleted: number
  habitsCreated: number
  goalsCreated: number
  goalsCompleted: number
  studySessions: number
  studyMinutes: number
  notesCreated: number
}

/** Resposta de GET /api/gamification/stats. */
export interface GamificationStats {
  level: number
  currentXp: number
  nextLevelXp: number
  progress: number
  totalXp: number
  unlockedAchievements: AchievementItem[]
  counters: GamificationCounters
}
