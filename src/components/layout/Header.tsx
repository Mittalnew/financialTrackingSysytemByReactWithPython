import type { ReactNode } from 'react'

type Props = { title: string; subtitle?: string; action?: ReactNode }

export default function Header({ title, subtitle, action }: Props) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-[#14201c] sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm leading-relaxed text-[#5c6b64]">{subtitle}</p>}
      </div>
      {action && <div className="w-full min-w-0 sm:w-auto">{action}</div>}
    </header>
  )
}
