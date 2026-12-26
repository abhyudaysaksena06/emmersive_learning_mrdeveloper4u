import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge knows Tailwind's own names. Ours have to be listed.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ['control', 'card'] } },
})

export const cn = (...inputs) => twMerge(clsx(inputs))
