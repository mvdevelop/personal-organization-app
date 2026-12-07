export type TaskPriority = 'low' | 'medium' | 'high'

export type TaskFilter = 'all' | 'active' | 'completed'

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  priority: TaskPriority
  dueDate: string | null
  userId: string
  createdAt: string
  updatedAt: string
}

export interface CreateTaskInput {
  title: string
  description?: string
  priority?: TaskPriority
  dueDate?: string | null
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  completed?: boolean
  priority?: TaskPriority
  dueDate?: string | null
}
