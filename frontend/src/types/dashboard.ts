import type { Task } from './tasks'
import type { Goal } from './goals'

export interface DashboardData {
  tasks: {
    total: number
    pending: number
    completed: number
    today: number
    overdue: number
    recent: (Pick<Task, 'id' | 'title' | 'completed' | 'priority'> & { dueDate: string | null })[]
  }
  habits: {
    total: number
    todayCheckIns: number
    bestStreak: number
    streaks: { title: string; streak: number; color: string }[]
  }
  goals: {
    active: number
    completed: number
    recent: (Pick<Goal, 'id' | 'title' | 'type' | 'targetValue' | 'currentValue'> & { deadline: string | null })[]
  }
  studies: {
    subjects: number
    weekSessions: number
    weekStudyHours: number
  }
  notes: {
    total: number
    recent: { id: string; title: string; updatedAt: string }[]
  }
}
