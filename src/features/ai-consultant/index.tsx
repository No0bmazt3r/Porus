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
      <Header />

      <Main fixed className='p-0'>
        <ConsultantHeader />

        {/* Container Wrapper */}
        <div className='relative mx-4 mb-4 flex h-full min-h-0 flex-grow bg-muted/5'>
          {/* Cutout Utilities - Revealed by the container's rounded corner */}
          <div className='absolute top-0 right-0 z-10 flex items-center gap-1.5 p-3'>
            <Button
              variant='ghost'
              size='icon'
              className='size-9 rounded-full text-muted-foreground/60 transition-colors hover:bg-muted/50 hover:text-foreground'
            >
              <History className='size-5' />
            </Button>
            <ThemeSwitch />
          </div>

          {/* Unified Floating Container with Large Cutout Radius */}
          <div className='flex w-full flex-grow overflow-hidden rounded-3xl rounded-tr-[80px] border bg-background shadow-sm'>
            <RecentChats />

            {/* Main Chat Area */}
            <div className='flex min-h-0 flex-1 flex-col overflow-hidden'>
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
