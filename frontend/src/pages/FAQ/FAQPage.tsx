import { useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronDown, Copy, FolderPlus, Pencil, Plus, Search, Tag, Trash2, X } from 'lucide-react'
import { api } from '../../services/api'
import type { FAQCategory, FAQQuestion } from '../../types/faq'
import { copyToClipboard } from '../../utils/clipboard'

export function FAQPage() {
  const [categories, setCategories] = useState<FAQCategory[]>([])
  const [questions, setQuestions] = useState<FAQQuestion[]>([])
  const [search, setSearch] = useState('')
  const [questionModal, setQuestionModal] = useState<FAQQuestion | 'new' | null>(null)
  const [categoryModal, setCategoryModal] = useState<FAQCategory | 'new' | null>(null)
  const [answerModal, setAnswerModal] = useState<{ questionId: string; answerId?: string; answer?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(() => new Set())

  const load = async () => {
    setLoading(true)
    const [categoryResponse, questionResponse] = await Promise.all([
      api.get<{ categories: FAQCategory[] }>('/faq/categories'),
      api.get<{ questions: FAQQuestion[] }>('/faq/questions'),
    ])
    setCategories(categoryResponse.data.categories)
    setQuestions(questionResponse.data.questions)
    setLoading(false)
  }

  useEffect(() => { void load() }, [])
  useEffect(() => {
    const handleGlobalSearch = (event: Event) => setSearch((event as CustomEvent<string>).detail)
    window.addEventListener('chatterspace-search', handleGlobalSearch)
    return () => window.removeEventListener('chatterspace-search', handleGlobalSearch)
  }, [])

  const copyText = async (id: string, text: string) => {
    if (await copyToClipboard(text)) {
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((current) => current === id ? null : current), 1600)
    }
  }

  const toggleQuestion = (questionId: string) => {
    setExpandedQuestions((current) => {
      const next = new Set(current)
      if (next.has(questionId)) next.delete(questionId)
      else next.add(questionId)
      return next
    })
  }

  const removeQuestion = async (id: string) => {
    if (!window.confirm('Supprimer cette question ?')) return
    await api.delete(`/faq/questions/${id}`)
    await load()
  }

  const removeAnswer = async (id: string) => {
    if (!window.confirm('Supprimer cette réponse ?')) return
    await api.delete(`/faq/answers/${id}`)
    await load()
  }

  const removeCategory = async (id: string) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return
    await api.delete(`/faq/categories/${id}`)
    await load()
  }

  const normalizedSearch = search.trim().toLowerCase()
  const filteredQuestions = questions.filter((item) =>
    item.question.toLowerCase().includes(normalizedSearch)
    || item.answers.some((answer) => answer.answer.toLowerCase().includes(normalizedSearch))
  )

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">Bibliothèque de scripts</p>
          <h1 className="text-[1.8rem] font-semibold tracking-[-0.04em] text-ink sm:text-3xl">Questions fréquentes</h1>
          <p className="mt-1.5 text-sm text-muted">Retrouvez rapidement les réponses adaptées à vos conversations.</p>
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-2">
          <button onClick={() => setCategoryModal('new')} aria-label="Ajouter une catégorie" title="Ajouter une catégorie" className="flex h-11 w-11 items-center justify-center border border-border bg-white text-sm font-medium text-ink shadow-sm transition hover:bg-slate-50 sm:h-11 sm:w-auto sm:px-3">
            <Tag size={18} className="sm:hidden" />
            <span className="hidden sm:inline">Catégorie</span>
          </button>
          <button onClick={() => setQuestionModal('new')} aria-label="Ajouter une question" title="Ajouter une question" className="flex h-11 items-center justify-center gap-2 border border-primary bg-primary px-3 text-sm font-semibold text-white shadow-sm shadow-primary/15 transition hover:bg-primary-hover sm:px-4">
            <FolderPlus size={18} />
            <span className="hidden sm:inline">Ajouter une question</span>
          </button>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setCategoryModal(category)}
              className="rounded-full border border-border/80 bg-white px-3.5 py-2 text-xs font-medium text-muted shadow-sm transition hover:border-primary/40 hover:text-primary"
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher une question ou une réponse..."
          className="h-12 w-full rounded-2xl border border-border/80 bg-white pl-10 pr-3 text-sm shadow-sm outline-none transition placeholder:text-[#AAA39B] focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" /></div>
      ) : filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white py-16 text-center text-sm text-muted">
          {search ? 'Aucun résultat trouvé.' : 'Aucune question pour le moment.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-sm shadow-slate-200/50 transition hover:shadow-md hover:shadow-slate-200/60">
              <div className="flex items-start gap-1.5 px-3 py-4 sm:gap-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => toggleQuestion(item.id)}
                  aria-expanded={expandedQuestions.has(item.id)}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <span className="min-w-0 flex-1">
                    {item.category_name && <span className="mb-1 block text-xs font-semibold text-primary">{item.category_name}</span>}
                    <span className="block text-[15px] font-semibold leading-6 text-ink sm:text-base">{item.question}</span>
                    <span className="mt-1.5 inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
                      {item.answers.length} {item.answers.length === 1 ? 'réponse' : 'réponses'}
                    </span>
                  </span>
                  <ChevronDown
                    size={19}
                    className={`mt-1 shrink-0 text-muted transition-transform duration-200 ${expandedQuestions.has(item.id) ? 'rotate-180' : ''}`}
                  />
                </button>
                <div className="flex shrink-0 items-center">
                  <button onClick={() => setQuestionModal(item)} className="rounded-lg p-2 text-muted transition hover:bg-primary-soft hover:text-primary" aria-label="Modifier la question"><Pencil size={16} /></button>
                  <button onClick={() => void removeQuestion(item.id)} className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-danger" aria-label="Supprimer la question"><Trash2 size={16} /></button>
                </div>
              </div>

              <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expandedQuestions.has(item.id) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="min-h-0 overflow-hidden">
                  <div className="space-y-2 border-t border-border/70 bg-[#FEFDFB] p-3 sm:p-4">
                {item.answers.map((answer) => (
                  <div key={answer.id} className="group flex items-start gap-1.5 rounded-xl border border-border/60 bg-white px-2.5 py-2.5 sm:gap-2 sm:px-3 sm:py-3">
                    <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm leading-6 text-ink">{answer.answer}</p>
                    <button onClick={() => setAnswerModal({ questionId: item.id, answerId: answer.id, answer: answer.answer })} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-white hover:text-primary" aria-label="Modifier la réponse"><Pencil size={15} /></button>
                    <button onClick={() => void removeAnswer(answer.id)} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-white hover:text-danger" aria-label="Supprimer la réponse"><Trash2 size={15} /></button>
                    <button onClick={() => void copyText(answer.id, answer.answer)} className="shrink-0 rounded-lg p-2 text-primary transition hover:bg-primary-soft" aria-label="Copier la réponse">
                      {copiedId === answer.id ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                ))}
                <button onClick={() => setAnswerModal({ questionId: item.id })} aria-label="Ajouter une réponse" title="Ajouter une réponse" className="flex h-10 items-center gap-2 px-3 text-sm font-medium text-primary transition hover:bg-primary/5">
                  <Plus size={18} /> <span className="hidden sm:inline">Ajouter une réponse</span>
                </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {questionModal && (
        <QuestionModal
          initial={questionModal === 'new' ? null : questionModal}
          categories={categories}
          onClose={() => setQuestionModal(null)}
          onSaved={() => { setQuestionModal(null); void load() }}
        />
      )}
      {categoryModal && (
        <CategoryModal
          initial={categoryModal === 'new' ? null : categoryModal}
          onClose={() => setCategoryModal(null)}
          onSaved={() => { setCategoryModal(null); void load() }}
          onDelete={(id) => { setCategoryModal(null); void removeCategory(id) }}
        />
      )}
      {answerModal && (
        <AnswerModal
          value={answerModal.answer ?? ''}
          editing={Boolean(answerModal.answerId)}
          onClose={() => setAnswerModal(null)}
          onSave={async (answer) => {
            if (answerModal.answerId) await api.put(`/faq/answers/${answerModal.answerId}`, { answer })
            else await api.post(`/faq/questions/${answerModal.questionId}/answers`, { answer })
            setAnswerModal(null)
            await load()
          }}
        />
      )}
      {copiedId && (
        <div role="status" className="fixed bottom-24 right-4 z-[80] flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg sm:bottom-5 sm:right-5">
          <Check size={17} className="text-success" /> Copié !
        </div>
      )}
    </section>
  )
}

function QuestionModal({ initial, categories, onClose, onSaved }: {
  initial: FAQQuestion | null
  categories: FAQCategory[]
  onClose: () => void
  onSaved: () => void
}) {
  const [question, setQuestion] = useState(initial?.question ?? '')
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? '')
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    const body = { question, category_id: categoryId || null }
    if (initial) await api.put(`/faq/questions/${initial.id}`, body)
    else await api.post('/faq/questions', body)
    setSaving(false)
    onSaved()
  }

  return (
    <Modal title={initial ? 'Modifier la question' : 'Nouvelle question'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Question">
          <input autoFocus value={question} onChange={(event) => setQuestion(event.target.value)} required maxLength={2000} className="h-11 w-full rounded-xl border border-border bg-[#FEFDFB] px-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" />
        </Field>
        <Field label="Catégorie (facultative)">
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-11 w-full rounded-xl border border-border bg-[#FEFDFB] px-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10">
            <option value="">Sans catégorie</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </Field>
        <ModalActions saving={saving} onClose={onClose} />
      </form>
    </Modal>
  )
}

function CategoryModal({ initial, onClose, onSaved, onDelete }: {
  initial: FAQCategory | null
  onClose: () => void
  onSaved: () => void
  onDelete: (id: string) => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    if (initial) await api.put(`/faq/categories/${initial.id}`, { name })
    else await api.post('/faq/categories', { name })
    setSaving(false)
    onSaved()
  }
  return (
    <Modal title={initial ? 'Modifier la catégorie' : 'Nouvelle catégorie'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nom"><input autoFocus value={name} onChange={(event) => setName(event.target.value)} required maxLength={150} className="h-11 w-full rounded-xl border border-border bg-[#FEFDFB] px-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" /></Field>
        {initial && <button type="button" onClick={() => onDelete(initial.id)} className="text-sm font-medium text-danger">Supprimer cette catégorie</button>}
        <ModalActions saving={saving} onClose={onClose} />
      </form>
    </Modal>
  )
}

function AnswerModal({ value, editing, onClose, onSave }: {
  value: string
  editing: boolean
  onClose: () => void
  onSave: (answer: string) => Promise<void>
}) {
  const [answer, setAnswer] = useState(value)
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await onSave(answer)
  }
  return (
    <Modal title={editing ? 'Modifier la réponse' : 'Nouvelle réponse'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Réponse"><textarea autoFocus value={answer} onChange={(event) => setAnswer(event.target.value)} required maxLength={5000} rows={5} className="w-full resize-y rounded-xl border border-border bg-[#FEFDFB] px-3 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" /></Field>
        <ModalActions saving={saving} onClose={onClose} />
      </form>
    </Modal>
  )
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/35 p-4 backdrop-blur-sm">
      <section className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-white shadow-[0_24px_80px_rgba(17,17,17,0.16)]">
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <h2 className="font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-muted transition hover:bg-canvas" aria-label="Fermer"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </section>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-ink"><span className="mb-2 block">{label}</span>{children}</label>
}

function ModalActions({ saving, onClose }: { saving: boolean; onClose: () => void }) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <button type="button" onClick={onClose} className="h-10 rounded-xl border border-border px-4 text-sm font-medium text-ink transition hover:bg-canvas">Annuler</button>
      <button type="submit" disabled={saving} className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60">{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
    </div>
  )
}
