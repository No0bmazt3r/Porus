// Used as placeholder background while an image is generating
export const GRADIENTS = [
  'from-rose-200 via-pink-200 to-purple-200',
  'from-blue-300 via-cyan-200 to-teal-200',
  'from-amber-200 via-orange-200 to-yellow-200',
  'from-emerald-200 via-green-200 to-lime-200',
  'from-slate-200 via-gray-200 to-zinc-300',
  'from-violet-200 via-purple-200 to-fuchsia-200',
  'from-indigo-200 via-blue-200 to-sky-200',
]

// Pick a deterministic gradient from a numeric seed (e.g. timestamp % length)
export function pickGradient(seed: number): string {
  return GRADIENTS[Math.abs(seed) % GRADIENTS.length]
}
