import { initials } from '../lib/formatters'

interface AvatarProps {
  name?: string | null
  avatarUrl?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-20 w-20 text-xl',
}

export function Avatar({ name, avatarUrl, size = 'md' }: AvatarProps) {
  const cls = SIZE_CLASSES[size]
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'User avatar'}
        className={`${cls} rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0`}
      />
    )
  }

  return (
    <div
      className={`${cls} rounded-full bg-navy-900 text-white font-semibold flex items-center justify-center shrink-0 select-none`}
      aria-label={name || 'User avatar'}
    >
      {initials(name)}
    </div>
  )
}
