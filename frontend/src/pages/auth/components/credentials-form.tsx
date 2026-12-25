import { useState } from "react"
import type { FormEvent } from "react"
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react"

import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"
import { errorKey } from "@/lib/error-key"
import type { Credentials } from "@/lib/api/auth-api"

export interface CredentialsFormProps {
  mode: "login" | "signup"
  onSubmit: (credentials: Credentials) => Promise<void>
}

const errorTexts: Record<number, TextKey> = {
  401: "errorWrong",
  409: "errorTaken",
  422: "errorName",
  424: "errorDown",
  429: "errorMany",
}

export function CredentialsForm({ mode, onSubmit }: CredentialsFormProps) {
  const { t } = useLanguage()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [visible, setVisible] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const isSignup = mode === "signup"

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSending(true)
    setError("")
    try {
      await onSubmit({ username: username.trim(), password })
    } catch (problem) {
      const key = problem instanceof ApiError ? errorTexts[problem.status] : undefined
      setError(t(key ?? errorKey(problem)))
      setSending(false)
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">{t("username")}</Label>
        <Input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={isSignup ? 3 : undefined}
          maxLength={20}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          aria-describedby={isSignup ? "username-hint" : undefined}
          className="h-12 rounded-lg px-4 text-base"
        />
        {isSignup && (
          <p id="username-hint" className="text-sm text-muted-foreground">
            {t("usernameHint")}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{t("password")}</Label>
        <div className="relative">
          <Input
            id="password"
            type={visible ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={isSignup ? 8 : undefined}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={isSignup ? "password-hint" : undefined}
            className="h-12 rounded-lg ps-4 pe-12 text-base"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={t(visible ? "hidePassword" : "showPassword")}
            className="absolute inset-y-0 end-1 grid w-11 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {visible ? <RiEyeOffLine className="size-5" /> : <RiEyeLine className="size-5" />}
          </button>
        </div>
        {isSignup && (
          <p id="password-hint" className="text-sm text-muted-foreground">
            {t("passwordHint")}
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="font-medium text-destructive">
          {error}
        </p>
      )}
      <PillButton type="submit" disabled={sending} className="w-full">
        {t(isSignup ? "signup" : "login")}
      </PillButton>
    </form>
  )
}
