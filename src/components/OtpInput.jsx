import { useRef } from 'react'

export default function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([])
  const digits = value.split('')

  const handleChange = (e, idx) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = val
    onChange(next.join(''))
    if (val && idx < 7) inputsRef.current[idx + 1]?.focus()
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && idx > 0) inputsRef.current[idx - 1]?.focus()
    if (e.key === 'ArrowRight' && idx < 7) inputsRef.current[idx + 1]?.focus()
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8)
    onChange(pasted.padEnd(8, '').slice(0, 8))
    const focusIdx = Math.min(pasted.length, 7)
    inputsRef.current[focusIdx]?.focus()
  }

  return (
    <div className="flex gap-2 justify-between">
      {Array.from({ length: 8 }).map((_, idx) => (
        <input
          key={idx}
          ref={(el) => (inputsRef.current[idx] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[idx] || ''}
          onChange={(e) => handleChange(e, idx)}
          onKeyDown={(e) => handleKeyDown(e, idx)}
          onPaste={handlePaste}
          disabled={disabled}
          className="otp-input"
          autoComplete="off"
        />
      ))}
    </div>
  )
}