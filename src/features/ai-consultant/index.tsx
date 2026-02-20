import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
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
          <Search />
          <ThemeSwitch />
        </div>
      </Header>

      <Main fixed className='p-0'>
        <ConsultantHeader />
        
        {/* Unified Floating Container */}
        <div className='mx-4 mb-4 flex h-full flex-grow overflow-hidden rounded-2xl border bg-background shadow-sm min-h-0'>
          <RecentChats />

          {/* Main Chat Area */}
          <div className='flex flex-1 flex-col min-h-0 overflow-hidden'>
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
      </Main>
    </>
  )
}
