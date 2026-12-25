import { useHealth } from "@/pages/home/hooks/use-health"

export default function HomePage() {
  const serverMessage = useHealth()

  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-4xl">Paisa Vasool</h1>
      <p>
        Practise the money conversations you avoid, before they cost you.
      </p>
      <p className="text-sm text-muted-foreground" role="status">
        {serverMessage}
      </p>
    </main>
  )
}
