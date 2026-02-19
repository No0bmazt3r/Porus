export type GeneratedImage = {
  id: number
  prompt: string
  imageUrl: string
  gradient: string
  createdAt: Date
  status: 'generating' | 'completed' | 'failed'
}

export type PromptSuggestion = {
  id: number
  text: string
  category: string
}

export const sampleImages: GeneratedImage[] = [
  {
    id: 1,
    prompt: 'Minimal product promo for skincare brand',
    imageUrl: '',
    gradient: 'from-rose-200 via-pink-200 to-purple-200',
    createdAt: new Date(2026, 1, 19, 9, 30),
    status: 'completed',
  },
  {
    id: 2,
    prompt: 'Abstract gradient background for tech startup',
    imageUrl: '',
    gradient: 'from-blue-300 via-cyan-200 to-teal-200',
    createdAt: new Date(2026, 1, 19, 9, 45),
    status: 'completed',
  },
  {
    id: 3,
    prompt: 'Cozy coffee shop aesthetic for Instagram',
    imageUrl: '',
    gradient: 'from-amber-200 via-orange-200 to-yellow-200',
    createdAt: new Date(2026, 1, 19, 10, 0),
    status: 'completed',
  },
  {
    id: 4,
    prompt: 'Modern fitness motivation post',
    imageUrl: '',
    gradient: 'from-emerald-200 via-green-200 to-lime-200',
    createdAt: new Date(2026, 1, 19, 10, 15),
    status: 'completed',
  },
  {
    id: 5,
    prompt: 'Elegant fashion brand promo',
    imageUrl: '',
    gradient: 'from-slate-200 via-gray-200 to-zinc-300',
    createdAt: new Date(2026, 1, 19, 10, 30),
    status: 'completed',
  },
  {
    id: 6,
    prompt: 'Vibrant food photography style',
    imageUrl: '',
    gradient: 'from-red-200 via-orange-200 to-yellow-200',
    createdAt: new Date(2026, 1, 19, 10, 45),
    status: 'completed',
  },
]

export const promptSuggestions: PromptSuggestion[] = [
  {
    id: 1,
    text: 'Minimal product showcase with soft shadows',
    category: 'Product',
  },
  {
    id: 2,
    text: 'Abstract gradient background for social media',
    category: 'Background',
  },
  {
    id: 3,
    text: 'Lifestyle photography style for brand post',
    category: 'Lifestyle',
  },
  { id: 4, text: 'Bold typography poster design', category: 'Typography' },
  {
    id: 5,
    text: 'Clean and modern infographic layout',
    category: 'Infographic',
  },
  { id: 6, text: 'Aesthetic flat lay composition', category: 'Flat Lay' },
]
