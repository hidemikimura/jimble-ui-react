// テスト専用: FieldContext を直接使う最小の Field（本物の Field に依存せずにフォーム部品の連携を確かめる）
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { FieldContext, type FieldContextValue, type FieldValidator } from '../../internal/field-context'

interface TestFieldProps {
  label: string
  hint?: string
  required?: boolean
  validate?: FieldValidator
  children: ReactNode
}

export function TestField({ label, hint, required = false, validate, children }: TestFieldProps) {
  const [controlId, setControlId] = useState('')
  const [messages, setMessages] = useState<Record<string, string>>({})
  const register = useCallback((id: string) => {
    setControlId((current) => current || id)
    return () => setControlId((current) => (current === id ? '' : current))
  }, [])
  const report = useCallback((id: string, message: string) => {
    setMessages((current) => (current[id] === message ? current : { ...current, [id]: message }))
  }, [])
  const runValidator = useCallback(
    (value: Parameters<FieldValidator>[0]) => (validate ? validate(value) || '' : ''),
    [validate],
  )
  const error = Object.values(messages).find(Boolean) ?? ''
  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId: 'tf-label',
      hintId: hint ? 'tf-hint' : undefined,
      errorId: error ? 'tf-error' : undefined,
      label,
      required,
      explicitError: false,
      invalid: error !== '',
      register,
      report,
      runValidator,
    }),
    [controlId, hint, error, label, required, register, report, runValidator],
  )
  return (
    <FieldContext.Provider value={value}>
      <div>
        <label id="tf-label" htmlFor={controlId || undefined}>
          {label}
        </label>
        {children}
        {hint ? <p id="tf-hint">{hint}</p> : null}
        {error ? (
          <p id="tf-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  )
}
