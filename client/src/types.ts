export interface Note {
  id: string
  body: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  version: number
  dirty: boolean
}