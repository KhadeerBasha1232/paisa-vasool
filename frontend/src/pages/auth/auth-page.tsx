import { Link, Navigate } from "react-router"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { CredentialsForm } from "@/pages/auth/components/credentials-form"
import { paths } from "@/routes/paths"

export interface AuthPageProps {
  mode: "login" | "signup"
}

export default function AuthPage({ mode }: AuthPageProps) {
  const { t } = useLanguage()
  const { account, logIn, signUp } = useAuth()
  const isSignup = mode === "signup"

  // Also takes over once the form succeeds
  if (account) return <Navigate to={paths.levels} replace />

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-12 px-5 pt-6 pb-16 lg:grid-cols-2 lg:px-8 short:pt-0 short:pb-6">
      <div className="hidden flex-col items-start gap-6 lg:flex">
        <div className="flex -space-x-8">
          {["friend", isSignup ? "landlord" : "auto", "hr"].map((character) => (
            <span key={character} className="group transition-transform hover:z-10 hover:scale-105">
              <CharacterAvatar
                character={character}
                mood={isSignup ? "annoyed" : "warm"}
                className="size-36 ring-4 ring-white"
              />
            </span>
          ))}
        </div>
        <p className="heading text-4xl leading-tight">{t("tagline")}</p>
      </div>

      <section className="mx-auto flex w-full max-w-md animate-rise-in flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm sm:p-8 short:gap-4 short:px-6 short:py-5">
        <header>
          <h1 className="heading text-3xl">{t(isSignup ? "signupTitle" : "loginTitle")}</h1>
          <p className="mt-2 leading-relaxed text-muted-foreground short:mt-1 short:text-sm">
            {t(isSignup ? "signupText" : "loginText")}
          </p>
        </header>
        <CredentialsForm key={mode} mode={mode} onSubmit={isSignup ? signUp : logIn} />
        <div className="flex flex-col items-center gap-3 text-center short:flex-row short:justify-between short:text-sm">
          <p>
            {t(isSignup ? "haveAccount" : "needAccount")}{" "}
            <Link
              to={isSignup ? paths.login : paths.signup}
              className="font-semibold underline underline-offset-4"
            >
              {t(isSignup ? "login" : "signup")}
            </Link>
          </p>
          <Link to={paths.levels} className="text-muted-foreground underline underline-offset-4">
            {t("guest")}
          </Link>
        </div>
      </section>
    </main>
  )
}
