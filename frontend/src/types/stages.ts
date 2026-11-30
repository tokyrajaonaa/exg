export type StagePhrase = {
  id: string
  content: string
  position: number
}

export type ConversationStage = {
  id: string
  title: string
  description: string | null
  position: number
  is_active: boolean
  phrases: StagePhrase[]
}
