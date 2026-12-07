export interface Milestone {
  title: string
  completed: boolean
  date: string | null
}

export interface Goal {
  id: string
  title: string
  description: string
  type: 'purchase' | 'travel' | 'learning' | 'health' | 'career' | 'custom'
  targetValue: number | null
  currentValue: number
  deadline: string | null
  domainId: string | null
  status: 'active' | 'completed' | 'cancelled'
  milestones: Milestone[]
  userId: string
  createdAt: string
  updatedAt: string
}
