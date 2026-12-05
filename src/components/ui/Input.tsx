import { useState } from 'react'
import type { InputHTMLAttributes } from 'react'
import { HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  /** Show an eye button to reveal a password field. */
  passwordToggle?: boolean
}

export default function Input({ label, className = '', passwordToggle = false, type, ...props }: Props) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password' || passwordToggle
  const inputType = isPassword && passwordToggle ? (visible ? 'text' : 'password') : type

  return (
    <label className="block text-sm">
      {label && <span className="mb-1.5 block font-medium text-ink-muted">{label}</span>}
      <span className="relative block">
        <input
          {...props}
          type={inputType}
          className={`w-full rounded-xl border border-[var(--line)] bg-white/80 px-3 py-2.5 text-ink outline-none transition-colors placeholder:text-ink-muted/50 focus:border-brand focus:bg-white ${
            passwordToggle ? 'pr-11' : ''
          } ${className}`}
        />
        {passwordToggle && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((value) => !value)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5c6b64] hover:bg-[#e7efe9] hover:text-[#14201c]"
          >
            {visible ? <HiOutlineEyeSlash size={18} /> : <HiOutlineEye size={18} />}
          </button>
        )}
      </span>
    </label>
  )
}
