import { Code, GraduationCap, Plus, Search } from 'lucide-react'

interface WelcomeScreenProps {
  onQuestionClick: (question: string) => void
}

const SUGGESTIONS = [
  {
    icon: <Search className='size-3.5' />,
    label: 'Brand Audit',
  },
  {
    icon: <Plus className='size-3.5' />,
    label: 'Content Strategy',
  },
  {
    icon: <GraduationCap className='size-3.5' />,
    label: 'Market Trends',
  },
  {
    icon: <Code className='size-3.5' />,
    label: 'Competitor Analysis',
  },
]

const QUESTIONS = [
  'How can I improve my brand engagement on Instagram?',
  'Suggest a 30-day content calendar based on my business brief.',
  'What are the trending content pillars for my industry?',
  'Analyze my current brand voice and suggest improvements.',
]

export function WelcomeScreen({ onQuestionClick }: WelcomeScreenProps) {
  return (
    <div className='flex flex-1 flex-col items-center justify-center px-4 py-8 text-center'>
      <h1 className='mb-8 text-3xl font-bold tracking-tight'>
        How can I help you?
      </h1>

      <div className='mb-10 flex flex-wrap justify-center gap-2'>
        {SUGGESTIONS.map((s) => (
          <button
            key={s.label}
            className='flex items-center gap-1.5 rounded-full border border-border bg-muted/30 px-4 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-primary/50 hover:text-foreground active:scale-95'
          >
            {s.icon}
            {s.label}
          </button>
        ))}
      </div>

      <div className='flex w-full max-w-[640px] flex-col'>
        {QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onQuestionClick(q)}
            className='w-full border-t border-border/50 py-4 text-left text-[13px] text-muted-foreground transition-colors first:border-t hover:text-foreground'
          >
            {q}
          </button>
        ))}
        <div className='w-full border-t border-border/50' />
      </div>
    </div>
  )
}
