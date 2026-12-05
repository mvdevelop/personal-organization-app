export interface Note {
  id: string
  title: string
  content: string
  color: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface CreateNoteInput {
  title: string
  content?: string
  color?: string
}

export interface UpdateNoteInput {
  title?: string
  content?: string
  color?: string
}
