import Link from "next/link"
import { Trophy } from "lucide-react"

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2">
              <Trophy className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">DataFut</h1>
              <p className="text-xs text-muted-foreground">Dados em tempo real</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Início
            </Link>
            <Link
              href="/teams"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Times
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
