import { useState } from 'react'
import { History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { ChatInput } from './components/chat-input'
import { ConsultantHeader } from './components/consultant-header'
import { MessageList } from './components/message-list'
import { RecentChats } from './components/recent-chats'
import { WelcomeScreen } from './components/welcome-screen'
import { useChat } from './hooks/use-chat'

export function AIConsultant() {
  const [model, setModel] = useState('gpt-4o')
  const { messages, input, setInput, isTyping, handleSend, handleKeyDown } =
    useChat()

  // Consider it "empty" if there are no messages
  const isEmpty = messages.length === 0

  const handleQuestionClick = (question: string) => {
    setInput(question)
  }

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main fixed className='p-0'>
        <ConsultantHeader />

        {/* Container Wrapper */}
        <div className='relative mx-4 mb-4 flex h-full min-h-0 flex-grow bg-muted/5'>
          {/* Unified Floating Container */}
          <div className='flex w-full flex-grow overflow-hidden rounded-3xl border bg-background shadow-sm'>
            <RecentChats />

            {/* Main Chat Area */}
            <div className='relative flex min-h-0 flex-1 flex-col overflow-hidden'>
              {/* History Button - Moved inside the main chat area but kept subtle */}
              <div className='absolute top-4 right-4 z-10'>
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-9 rounded-full text-muted-foreground/60 transition-colors hover:bg-muted/50 hover:text-foreground'
                >
                  <History className='size-5' />
                </Button>
              </div>

              {isEmpty ? (
                <WelcomeScreen onQuestionClick={handleQuestionClick} />
              ) : (
                <MessageList messages={messages} isTyping={isTyping} />
              )}

              <div className='mt-auto'>
                <ChatInput
                  input={input}
                  setInput={setInput}
                  handleSend={handleSend}
                  handleKeyDown={handleKeyDown}
                  isTyping={isTyping}
                  model={model}
                  setModel={setModel}
                />
              </div>
            </div>
          </div>
        </div>
      </Main>
    </>
  )
}
