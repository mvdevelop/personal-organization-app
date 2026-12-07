export interface Subject {
  id: string
  name: string
  category: 'faculdade' | 'concurso' | 'curso' | 'personal'
  color: string
  workload: number
  userId: string
  createdAt: string
  updatedAt: string
}

export interface StudySession {
  id: string
  subjectId: string
  userId: string
  duration: number
  content: string
  technique: 'pomodoro' | 'revisao' | 'exercicio' | 'leitura' | 'outro'
  date: string
  createdAt: string
  updatedAt: string
}
