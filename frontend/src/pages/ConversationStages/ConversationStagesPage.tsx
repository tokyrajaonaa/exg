import { useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronDown, Copy, GripVertical, Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../../services/api'
import type { ConversationStage, StagePhrase } from '../../types/stages'
import { copyToClipboard } from '../../utils/clipboard'

export function ConversationStagesPage() {
  const [stages, setStages] = useState<ConversationStage[]>([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState<string | null>(null)
  const [stageModal, setStageModal] = useState<ConversationStage | 'new' | null>(null)
  const [phraseModal, setPhraseModal] = useState<{ stageId: string; phrase?: StagePhrase } | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [draggedStageId, setDraggedStageId] = useState<string | null>(null)
  const [draggedPhraseId, setDraggedPhraseId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const load = async () => {
    setLoading(true)
    const response = await api.get<{ stages: ConversationStage[] }>('/stages')
    setStages(response.data.stages)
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

  const toggleStage = async (stage: ConversationStage) => {
    await api.put(`/stages/${stage.id}`, {
      title: stage.title,
      description: stage.description,
      position: stage.position,
      is_active: !stage.is_active,
    })
    await load()
  }

  const removeStage = async (stage: ConversationStage) => {
    if (!window.confirm(`Supprimer l'étape « ${stage.title} » ?`)) return
    await api.delete(`/stages/${stage.id}`)
    await load()
  }

  const removePhrase = async (phraseId: string) => {
    if (!window.confirm('Supprimer cette phrase ?')) return
    await api.delete(`/stages/phrases/${phraseId}`)
    await load()
  }

  const reorderStages = async (targetId: string) => {
    if (!draggedStageId || draggedStageId === targetId) return
    const ordered = [...stages]
    const sourceIndex = ordered.findIndex((stage) => stage.id === draggedStageId)
    const targetIndex = ordered.findIndex((stage) => stage.id === targetId)
    const [moved] = ordered.splice(sourceIndex, 1)
    ordered.splice(targetIndex, 0, moved)
    setStages(ordered)
    await api.patch('/stages/reorder', { ids: ordered.map((stage) => stage.id) })
  }

  const reorderPhrases = async (stageId: string, targetId: string) => {
    if (!draggedPhraseId || draggedPhraseId === targetId) return
    const stage = stages.find((item) => item.id === stageId)
    if (!stage) return
    const ordered = [...stage.phrases]
    const sourceIndex = ordered.findIndex((phrase) => phrase.id === draggedPhraseId)
    const targetIndex = ordered.findIndex((phrase) => phrase.id === targetId)
    const [moved] = ordered.splice(sourceIndex, 1)
    ordered.splice(targetIndex, 0, moved)
    setStages((current) => current.map((item) =>
      item.id === stageId ? { ...item, phrases: ordered } : item,
    ))
    await api.patch(`/stages/${stageId}/phrases/reorder`, { ids: ordered.map((phrase) => phrase.id) })
  }

  const normalizedSearch = search.trim().toLowerCase()
  const filteredStages = stages.filter((stage) =>
    stage.title.toLowerCase().includes(normalizedSearch)
    || (stage.description?.toLowerCase().includes(normalizedSearch) ?? false)
    || stage.phrases.some((phrase) => phrase.content.toLowerCase().includes(normalizedSearch))
  )

  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">Parcours de conversation</p>
          <h1 className="text-[1.65rem] font-semibold tracking-tight text-ink sm:text-2xl">Conversation par étapes</h1>
          <p className="mt-1.5 text-sm text-muted">Organisez les scripts adaptés à vos conversations.</p>
        </div>
        <button onClick={() => setStageModal('new')} aria-label="Ajouter une étape" className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm shadow-primary/15 transition hover:bg-primary-hover">
          <Plus size={19} /> <span className="hidden sm:inline">Ajouter une étape</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" /></div>
      ) : filteredStages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white py-16 text-center text-sm text-muted">
          {search ? 'Aucun résultat trouvé.' : 'Aucune étape pour le moment.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStages.map((stage, index) => {
            const open = openId === stage.id
            return (
              <article
                key={stage.id}
                draggable
                onDragStart={() => setDraggedStageId(stage.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => void reorderStages(stage.id)}
                onDragEnd={() => setDraggedStageId(null)}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm shadow-slate-200/50 transition-shadow hover:shadow-md ${stage.is_active ? 'border-border/80' : 'border-border opacity-65'}`}
              >
                <div className="flex min-h-[68px] items-center gap-1.5 px-2.5 sm:gap-2 sm:px-4">
                  <GripVertical size={18} className="shrink-0 cursor-grab text-slate-300" />
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : stage.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left sm:gap-3"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{stage.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {stage.description && <span className="block max-w-full truncate text-xs text-muted">{stage.description}</span>}
                        <span className="inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">
                          {stage.phrases.length} {stage.phrases.length === 1 ? 'phrase' : 'phrases'}
                        </span>
                      </span>
                    </span>
                    <ChevronDown size={18} className={`ml-auto shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleStage(stage)}
                    className={`relative h-6 w-10 shrink-0 rounded-full transition sm:w-11 ${stage.is_active ? 'bg-primary' : 'bg-slate-300'}`}
                    aria-label={stage.is_active ? 'Désactiver l’étape' : 'Activer l’étape'}
                  >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${stage.is_active ? 'left-5 sm:left-6' : 'left-1'}`} />
                  </button>
                  <span className="hidden text-xs font-medium text-muted xl:inline">
                    {stage.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button onClick={() => setStageModal(stage)} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-slate-100 hover:text-primary" aria-label="Modifier l’étape"><Pencil size={15} /></button>
                  <button onClick={() => void removeStage(stage)} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-slate-100 hover:text-danger" aria-label="Supprimer l’étape"><Trash2 size={15} /></button>
                </div>

                {open && (
                  <div className="animate-reveal-soft border-t border-border bg-[#FEFDFB] p-3 sm:p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-medium text-ink">Phrases</p>
                      <button onClick={() => setPhraseModal({ stageId: stage.id })} aria-label="Ajouter une phrase" title="Ajouter une phrase" className="flex h-10 items-center gap-2 px-3 text-sm font-medium text-primary transition hover:bg-primary-soft">
                        <Plus size={18} /> <span className="hidden sm:inline">Ajouter une phrase</span>
                      </button>
                    </div>

                    {stage.phrases.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-sm text-muted">Aucune phrase enregistrée.</p>
                    ) : (
                      <div className="space-y-2">
                        {stage.phrases.map((phrase) => (
                          <div
                            key={phrase.id}
                            draggable
                            onDragStart={() => setDraggedPhraseId(phrase.id)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => void reorderPhrases(stage.id, phrase.id)}
                            onDragEnd={() => setDraggedPhraseId(null)}
                            className="flex items-start gap-2 rounded-xl border border-border/60 bg-white px-3 py-3"
                          >
                            <GripVertical size={16} className="mt-1 shrink-0 cursor-grab text-slate-300" />
                            <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm leading-6 text-ink">{phrase.content}</p>
                            <button onClick={() => setPhraseModal({ stageId: stage.id, phrase })} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-primary-soft hover:text-primary" aria-label="Modifier la phrase"><Pencil size={16} /></button>
                            <button onClick={() => void removePhrase(phrase.id)} className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-danger" aria-label="Supprimer la phrase"><Trash2 size={16} /></button>
                            <button onClick={() => void copyText(phrase.id, phrase.content)} className="shrink-0 rounded-lg p-2 text-primary transition hover:bg-primary-soft" aria-label="Copier la phrase">
                              {copiedId === phrase.id ? <Check size={17} /> : <Copy size={17} />}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {stageModal && (
        <StageModal
          initial={stageModal === 'new' ? null : stageModal}
          onClose={() => setStageModal(null)}
          onSaved={() => { setStageModal(null); void load() }}
        />
      )}
      {phraseModal && (
        <PhraseModal
          initial={phraseModal.phrase}
          onClose={() => setPhraseModal(null)}
          onSave={async (content) => {
            if (phraseModal.phrase) await api.put(`/stages/phrases/${phraseModal.phrase.id}`, { content })
            else await api.post(`/stages/${phraseModal.stageId}/phrases`, { content })
            setPhraseModal(null)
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

function StageModal({ initial, onClose, onSaved }: {
  initial: ConversationStage | null
  onClose: () => void
  onSaved: () => void
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [isActive, setIsActive] = useState(initial?.is_active ?? true)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    const body = { title, description: description || null, is_active: isActive, position: initial?.position }
    if (initial) await api.put(`/stages/${initial.id}`, body)
    else await api.post('/stages', body)
    setSaving(false)
    onSaved()
  }

  return (
    <Modal title={initial ? 'Modifier l’étape' : 'Nouvelle étape'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Titre"><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={200} className="h-11 w-full rounded-xl border border-border bg-[#FEFDFB] px-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" /></Field>
        <Field label="Description (facultative)"><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} className="w-full resize-y rounded-xl border border-border bg-[#FEFDFB] px-3 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" /></Field>
        <label className="flex items-center gap-3 text-sm text-ink">
          <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="h-4 w-4 accent-primary" />
          Étape active
        </label>
        <ModalActions saving={saving} onClose={onClose} />
      </form>
    </Modal>
  )
}

function PhraseModal({ initial, onClose, onSave }: {
  initial?: StagePhrase
  onClose: () => void
  onSave: (content: string) => Promise<void>
}) {
  const [content, setContent] = useState(initial?.content ?? '')
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    await onSave(content)
  }
  return (
    <Modal title={initial ? 'Modifier la phrase' : 'Nouvelle phrase'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Phrase ou question"><textarea autoFocus value={content} onChange={(event) => setContent(event.target.value)} required maxLength={5000} rows={5} className="w-full resize-y rounded-xl border border-border bg-[#FEFDFB] px-3 py-3 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" /></Field>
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
