import { useEffect, useRef, useState, type FormEvent } from 'react'
import './App.css'

type Expiry = '30min' | '4hr' | '24hr' | '7d' | 'never'
type FieldName = 'originalUrl' | 'customCode'

type ApiPayload = {
  message?: string
  data?: unknown
  errors?: Array<{ path?: string; message?: string }>
}

const expiryOptions: Array<{ value: Expiry; short: string; label: string }> = [
  { value: '30min', short: '30m', label: '30 minutes' },
  { value: '4hr', short: '4h', label: '4 hours' },
  { value: '24hr', short: '24h', label: '24 hours' },
  { value: '7d', short: '7d', label: '7 days' },
  { value: 'never', short: '∞', label: 'No expiry' },
]

function isApiPayload(value: unknown): value is ApiPayload {
  return typeof value === 'object' && value !== null
}

function getExpiryLabel(value: Expiry) {
  return expiryOptions.find((option) => option.value === value)?.label ?? '24 hours'
}

function App() {
  const [originalUrl, setOriginalUrl] = useState('')
  const [customCode, setCustomCode] = useState('')
  const [expiresAt, setExpiresAt] = useState<Expiry>('24hr')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shortUrl, setShortUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const urlInputRef = useRef<HTMLInputElement>(null)
  const customInputRef = useRef<HTMLInputElement>(null)
  const redirectStarted = useRef(false)
  const isRedirecting = window.location.pathname !== '/'

  useEffect(() => {
    if (window.location.pathname === '/' || redirectStarted.current) return
    redirectStarted.current = true
    window.location.replace(`/api${window.location.pathname}`)
  }, [])

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
    setShortUrl('')
    setCopied(false)
    setCopyError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setFormError('')
    setShortUrl('')
    setCopied(false)
    setCopyError('')

    const cleanUrl = originalUrl.trim()
    const cleanCode = customCode.trim()
    const nextErrors: Partial<Record<FieldName, string>> = {}

    if (!cleanUrl) {
      nextErrors.originalUrl = 'Enter the URL you want to shorten.'
    } else if (cleanUrl.length > 2048) {
      nextErrors.originalUrl = 'Keep the URL under 2,048 characters.'
    } else {
      const normalizedUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(cleanUrl)
        ? cleanUrl
        : `https://${cleanUrl}`
      try {
        const parsedUrl = new URL(normalizedUrl)
        if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
          nextErrors.originalUrl = 'Enter a valid web address, such as example.com.'
        } else if (normalizedUrl.length > 2048) {
          nextErrors.originalUrl = 'Keep the URL under 2,048 characters.'
        }
      } catch {
        nextErrors.originalUrl = 'Enter a valid web address, such as example.com.'
      }
    }

    if (cleanCode && !/^[a-zA-Z0-9]{2,10}$/.test(cleanCode)) {
      if (cleanCode.length < 2) {
        nextErrors.customCode = 'Use at least 2 characters.'
      } else if (cleanCode.length > 10) {
        nextErrors.customCode = 'Keep the ending to 10 characters or fewer.'
      } else {
        nextErrors.customCode = 'Use letters and numbers only.'
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      if (nextErrors.originalUrl) urlInputRef.current?.focus()
      else customInputRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalUrl: cleanUrl,
          ...(cleanCode ? { customCode: cleanCode } : {}),
          expiresAt,
        }),
      })
      const payload: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        if (isApiPayload(payload)) {
          const apiErrors = Array.isArray(payload.errors) ? payload.errors : []
          const mappedErrors: Partial<Record<FieldName, string>> = {}
          for (const issue of apiErrors) {
            const field = issue.path?.split('.').at(-1)
            if ((field === 'originalUrl' || field === 'customCode') && issue.message) {
              mappedErrors[field] ??= issue.message
            }
          }

          if (Object.keys(mappedErrors).length > 0) {
            setFieldErrors(mappedErrors)
            if (mappedErrors.originalUrl) urlInputRef.current?.focus()
            else customInputRef.current?.focus()
          } else if (response.status === 409 && cleanCode) {
            setFieldErrors({ customCode: 'That ending is already in use. Try another one.' })
            customInputRef.current?.focus()
          } else if (response.status >= 500) {
            setFormError('The service hit a problem. Try again shortly.')
          } else {
            setFormError(payload.message || 'That link could not be created. Check the details and try again.')
          }
        } else {
          setFormError('The service returned an unreadable response. Try again.')
        }
        return
      }

      if (!isApiPayload(payload) || typeof payload.data !== 'string') {
        setFormError('The service did not return a short link. Try again.')
        return
      }

      setShortUrl(payload.data)
    } catch {
      setFormError('Could not reach the service. Check that it is running, then try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function copyShortUrl() {
    if (!shortUrl) return
    setCopyError('')
    try {
      await navigator.clipboard.writeText(shortUrl)
      setCopied(true)
    } catch {
      setCopied(false)
      setCopyError('Copy is unavailable here. Select the link and copy it.')
    }
  }

  if (isRedirecting) {
    return (
      <main className="redirect-screen" aria-live="polite">
        <span className="redirect-mark" aria-hidden="true" />
        <p>Opening your link</p>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand-name" href="/" aria-label="URL shortener home">
          URL shortener
        </a>
      </header>

      <main className="page-main">
        <div className="workspace">
          <section className="intro" aria-labelledby="page-title">
            <h1 id="page-title">A shorter link, on your terms.</h1>
            <p className="intro-copy">
              Paste a URL, choose how long it lives, and make the ending yours.
            </p>
            <div className="intro-detail">
              <span className="detail-line" aria-hidden="true" />
              <span>Long URL in. Short URL out.</span>
            </div>
          </section>

          <section className="composer" aria-labelledby="composer-title">
            <div className="composer-heading">
              <h2 id="composer-title">Create a short link</h2>
              <p>A short address that points to your URL.</p>
            </div>

            {formError && (
              <div className="form-error" role="alert">
                <span className="error-icon" aria-hidden="true">!</span>
                <p>{formError}</p>
              </div>
            )}

            <form className="link-form" onSubmit={handleSubmit} noValidate>
              <div className={`field field--url${fieldErrors.originalUrl ? ' field--invalid' : ''}`}>
                <label htmlFor="original-url">Long URL</label>
                <input
                  ref={urlInputRef}
                  id="original-url"
                  name="originalUrl"
                  type="text"
                  disabled={isSubmitting}
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Paste a link or enter a web address"
                  value={originalUrl}
                  aria-invalid={Boolean(fieldErrors.originalUrl)}
                  aria-describedby={fieldErrors.originalUrl ? 'original-url-error' : undefined}
                  onChange={(event) => {
                    setOriginalUrl(event.target.value)
                    clearFieldError('originalUrl')
                  }}
                />
                {fieldErrors.originalUrl && (
                  <p className="field-error" id="original-url-error" role="alert">
                    {fieldErrors.originalUrl}
                  </p>
                )}
              </div>

              <div className={`field${fieldErrors.customCode ? ' field--invalid' : ''}`}>
                <label htmlFor="custom-code">Custom ending <span>(optional)</span></label>
                <input
                  ref={customInputRef}
                  id="custom-code"
                  name="customCode"
                  type="text"
                  disabled={isSubmitting}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="e.g. launch"
                  value={customCode}
                  aria-invalid={Boolean(fieldErrors.customCode)}
                  aria-describedby={fieldErrors.customCode ? 'custom-code-error' : 'custom-code-help'}
                  onChange={(event) => {
                    setCustomCode(event.target.value)
                    clearFieldError('customCode')
                  }}
                />
                {fieldErrors.customCode ? (
                  <p className="field-error" id="custom-code-error" role="alert">
                    {fieldErrors.customCode}
                  </p>
                ) : (
                  <p className="field-help" id="custom-code-help">2–10 letters or numbers</p>
                )}
              </div>

              <fieldset className="lifetime-fieldset" disabled={isSubmitting}>
                <legend>Link lifetime</legend>
                <div className="lifetime-options">
                  {expiryOptions.map((option) => (
                    <label className="lifetime-option" key={option.value}>
                      <input
                        className="lifetime-radio"
                        type="radio"
                        name="expiresAt"
                        value={option.value}
                        checked={expiresAt === option.value}
                        aria-describedby="lifetime-help"
                        onChange={() => {
                          setExpiresAt(option.value)
                          setShortUrl('')
                          setCopied(false)
                          setCopyError('')
                        }}
                      />
                      <span className="lifetime-card">
                        <span className="lifetime-value">{option.short}</span>
                        <span className="lifetime-label">{option.label}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="field-help" id="lifetime-help">Choose when it stops working</p>
              </fieldset>

              <button className="submit-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating your link…' : 'Create short link'}
              </button>
            </form>

            {shortUrl && (
              <div className="result" role="status" aria-live="polite">
                <div className="result-heading">
                  <div className="result-ready">
                    <span className="result-dot" aria-hidden="true" />
                    <span>Short link ready</span>
                  </div>
                  <span className="result-expiry">
                    {expiresAt === 'never' ? 'No expiry' : `Lives for ${getExpiryLabel(expiresAt)}`}
                  </span>
                </div>
                <div className="result-link-row">
                  <input
                    className="result-url"
                    aria-label="Your new short link"
                    readOnly
                    value={shortUrl}
                    onFocus={(event) => event.currentTarget.select()}
                  />
                  <button className="copy-button" type="button" onClick={copyShortUrl}>
                    {copied ? (
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="m4 10 4 4 8-8" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="7" y="7" width="9" height="10" rx="1.5" />
                        <path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v7A1.5 1.5 0 0 0 5.5 14H7" />
                      </svg>
                    )}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                {copyError && <p className="copy-error" role="alert">{copyError}</p>}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <span>No account required.</span>
        <span>Choose when your link expires.</span>
      </footer>
    </div>
  )
}

export default App
