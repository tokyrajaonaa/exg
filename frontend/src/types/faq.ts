export type FAQCategory = {
  id: string
  name: string
  position: number
}

export type FAQAnswer = {
  id: string
  answer: string
  position: number
}

export type FAQQuestion = {
  id: string
  category_id: string | null
  category_name: string | null
  question: string
  position: number
  answers: FAQAnswer[]
}
