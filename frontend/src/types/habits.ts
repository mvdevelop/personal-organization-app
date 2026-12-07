export type HabitFrequency = 'daily' | 'weekly'

export interface Habit {
  id: string
  title: string
  description: string
  frequency: HabitFrequency
  daysOfWeek: number[]
  domainId: string | null
  color: string
  reminderTime: string | null
  userId: string
  createdAt: string
  updatedAt: string
}

export interface HabitLog {
  id: string
  habitId: string
  userId: string
  date: string
  completed: boolean
  note: string
}

export interface HabitStreak {
  habitId: string
  title: string
  streak: number
}

export interface CreateLogInput {
  habitId: string
  date: string
  completed?: boolean
}
