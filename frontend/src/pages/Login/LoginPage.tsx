import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LoaderCircle, LogIn } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/faq" replace />
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login(email, password)
      const redirectTo = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      navigate(redirectTo && redirectTo !== '/login' ? redirectTo : '/faq', { replace: true })
    } catch (loginError: unknown) {
      const responseError = (loginError as { response?: { data?: { error?: string } } }).response?.data?.error
      setError(responseError ?? 'Impossible de se connecter')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4 py-8 sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary-soft/80 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-surface/70 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border/80 bg-white shadow-[0_24px_80px_rgba(70,48,25,0.08)] md:min-h-[620px] md:grid-cols-[1fr_0.92fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#171411] p-10 text-white md:flex lg:p-14">
          <div aria-hidden="true" className="absolute -bottom-28 -right-24 h-80 w-80 rounded-full border-[48px] border-primary/20" />
          <div aria-hidden="true" className="absolute -bottom-20 -right-16 h-56 w-56 rounded-full border border-primary/40" />
          <div className="relative flex items-center gap-3">
            <span className="text-lg font-semibold tracking-tight">EXG</span>
          </div>
          <div className="relative max-w-md py-12">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFB46B]">Votre espace de travail</p>
            <p className="text-4xl font-semibold leading-[1.13] tracking-[-0.045em] lg:text-5xl">
              Toutes vos conversations, parfaitement organisées.
            </p>
            <p className="mt-6 max-w-sm text-sm leading-6 text-white/60">
              Retrouvez vos réponses, vos scripts et vos idées au même endroit.
            </p>
          </div>
          <p className="relative text-xs text-white/45">Un espace privé, conçu pour votre équipe.</p>
        </aside>

        <section className="flex items-center px-6 py-10 sm:px-10 md:px-9 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-9 flex items-center gap-3 md:hidden">
              <div>
                <p className="text-lg font-semibold tracking-tight text-ink">EXG</p>
                <p className="text-sm text-muted">Espace des chatters</p>
              </div>
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Bon retour</p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">Connexion</h1>
            <p className="mt-3 text-sm leading-6 text-muted">Connectez-vous pour retrouver vos scripts privés.</p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-ink">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 w-full rounded-xl border border-border bg-[#FEFDFB] px-4 text-sm outline-none transition placeholder:text-[#AAA39B] focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
              placeholder="prenom@exemple.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-ink">Mot de passe</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-[#FEFDFB] px-4 pr-11 text-sm outline-none transition placeholder:text-[#AAA39B] focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                placeholder="Votre mot de passe"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted transition hover:text-primary"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-danger/20 bg-red-50 px-3 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-label={submitting ? 'Connexion en cours' : 'Se connecter'}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-sm shadow-primary/15 transition hover:bg-primary-hover focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && <LoaderCircle className="animate-spin" size={18} />}
            {!submitting && <LogIn className="sm:hidden" size={18} />}
            <span className="hidden sm:inline">{submitting ? 'Connexion...' : 'Se connecter'}</span>
          </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
