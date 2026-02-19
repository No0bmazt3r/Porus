import { useState } from 'react'
import {
  Send,
  Paperclip,
  Bot,
  Sparkles,
  Loader2,
  Plus,
  FileText,
  Upload,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

type UploadedFile = {
  id: number
  name: string
  size: string
}

const aiModels = [
  { id: 'gpt-4o', name: 'GPT-4o', badge: 'Recommended' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'gemini-pro', name: 'Gemini Pro' },
]

const chatModes = [
  {
    id: 'consultant',
    label: 'Consultant',
    description: 'Brand strategy assistant',
  },
  {
    id: 'copywriter',
    label: 'Copywriter',
    description: 'Writes engaging copy',
  },
  { id: 'analyst', label: 'Analyst', description: 'Breaks down analytics' },
  { id: 'coach', label: 'Coach', description: 'Motivational, supportive' },
]

const user = {
  name: 'Sharvin Kanesan',
  email: 'sharvinkanesan6@gmail.com',
  avatar: '/avatars/shadcn.jpg',
  initials: 'SK',
}

const initialMessages: Message[] = [
  {
    id: 1,
    role: 'assistant',
    content:
      "Hello! I'm your AI consultant. How can I help you with your brand strategy today?",
  },
]

export function AIConsultant() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [model, setModel] = useState('gpt-4o')
  const [chatMode, setChatMode] = useState('consultant')
  const [isTyping, setIsTyping] = useState(false)
  const [files, setFiles] = useState<UploadedFile[]>([])

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content:
          'Based on your question, here are my recommendations:\n\n• Focus on consistent visual branding\n• Post regularly on your key platforms\n• Engage with your audience daily\n\nWould you like me to elaborate on any of these?',
      }
      setMessages((prev) => [...prev, aiMessage])
      setIsTyping(false)
    }, 1500)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileUpload = () => {
    // Simulate file upload
    const newFile: UploadedFile = {
      id: Date.now(),
      name: `document-${files.length + 1}.pdf`,
      size: '2.4 MB',
    }
    setFiles((prev) => [...prev, newFile])
  }

  const removeFile = (id: number) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main fixed>
        <div className='flex h-[calc(100vh-5rem)] gap-4'>
          {/* Main Chat Area */}
          <Card className='flex flex-1 flex-col overflow-hidden'>
            {/* Chat Header */}
            <div className='flex items-center justify-between border-b px-4 py-3'>
              <div className='flex items-center gap-3'>
                <div className='flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600'>
                  <Bot className='size-5 text-white' />
                </div>
                <div>
                  <h1 className='font-semibold'>
                    AI {chatModes.find((m) => m.id === chatMode)?.label}
                  </h1>
                  <p className='text-xs text-muted-foreground'>
                    {chatModes.find((m) => m.id === chatMode)?.description}
                  </p>
                </div>
                <Select value={chatMode} onValueChange={setChatMode}>
                  <SelectTrigger className='ml-4 w-36'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {chatModes.map((mode) => (
                      <SelectItem key={mode.id} value={mode.id}>
                        {mode.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className='w-44'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {aiModels.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <div className='flex items-center gap-2'>
                        {m.name}
                        {m.badge && (
                          <Badge
                            variant='secondary'
                            className='px-1 py-0 text-[10px]'
                          >
                            {m.badge}
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Messages */}
            <ScrollArea className='flex-1 p-4'>
              <div className='space-y-4'>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-3',
                      msg.role === 'user' && 'flex-row-reverse'
                    )}
                  >
                    <div
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-gradient-to-br from-violet-500 to-purple-600 text-white'
                      )}
                    >
                      {msg.role === 'user' ? user.initials : 'AI'}
                    </div>
                    <div
                      className={cn(
                        'max-w-[70%] rounded-2xl px-4 py-2.5 text-sm',
                        msg.role === 'user'
                          ? 'rounded-br-md bg-primary text-primary-foreground'
                          : 'rounded-bl-md bg-muted'
                      )}
                    >
                      <p className='whitespace-pre-wrap'>{msg.content}</p>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className='flex items-center gap-2 text-muted-foreground'>
                    <Loader2 className='size-4 animate-spin' />
                    <span className='text-sm'>AI is thinking...</span>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className='border-t p-4'>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='icon'
                  onClick={handleFileUpload}
                >
                  <Paperclip className='size-4' />
                </Button>
                <div className='relative flex-1'>
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder='Ask about brand strategy, content ideas...'
                    className='max-h-32 min-h-11 resize-none pr-12'
                    rows={1}
                  />
                  <Button
                    onClick={handleSend}
                    size='icon'
                    disabled={!input.trim() || isTyping}
                    className='absolute right-1.5 bottom-1.5 size-8'
                  >
                    <Send className='size-4' />
                  </Button>
                </div>
              </div>
              <p className='mt-2 text-xs text-muted-foreground'>
                <Sparkles className='mr-1 inline size-3' />
                Press Enter to send
              </p>
            </div>
          </Card>

          {/* Uploads Sidebar */}
          <Card className='hidden w-72 shrink-0 flex-col lg:flex'>
            <div className='flex items-center justify-between border-b px-4 py-3'>
              <h2 className='font-semibold'>Uploads</h2>
              <Button size='sm' onClick={handleFileUpload}>
                <Plus className='mr-1 size-4' />
                Add
              </Button>
            </div>

            <ScrollArea className='flex-1 p-3'>
              {files.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-8 text-center'>
                  <FileText className='mb-2 size-8 text-muted-foreground/50' />
                  <p className='text-sm text-muted-foreground'>
                    No files uploaded
                  </p>
                  <p className='mt-1 text-xs text-muted-foreground/70'>
                    Upload docs to give AI more context
                  </p>
                </div>
              ) : (
                <div className='space-y-2'>
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className='flex items-center gap-2 rounded-lg bg-muted/50 p-2'
                    >
                      <FileText className='size-4 text-red-500' />
                      <div className='min-w-0 flex-1'>
                        <p className='truncate text-sm'>{file.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {file.size}
                        </p>
                      </div>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='size-6'
                        onClick={() => removeFile(file.id)}
                      >
                        <X className='size-3' />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Drop Zone */}
            <div className='border-t p-3'>
              <div className='flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/30'>
                <Upload className='mb-1 size-5 text-muted-foreground' />
                <p className='text-xs text-muted-foreground'>Drop files here</p>
              </div>
            </div>
          </Card>
        </div>
      </Main>
    </>
  )
}
