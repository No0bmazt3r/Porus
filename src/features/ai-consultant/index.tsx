import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ChatHeader } from './components/chat-header'
import { ChatInput } from './components/chat-input'
import { MessageList } from './components/message-list'
import { RecentChats } from './components/recent-chats'
import { UploadsSidebar } from './components/uploads-sidebar'
import { useChat, useFileUpload } from './hooks/use-chat'
// import { WelcomeScreen } from './components/welcome-screen' // Removed

export function AIConsultant() {
  const [model, setModel] = useState('gpt-4o')
  const [chatMode, setChatMode] = useState('consultant')
  const { messages, input, setInput, isTyping, handleSend, handleKeyDown } =
    useChat()
  const { files, handleFileUpload, removeFile } = useFileUpload()

  // const handleQuestionClick = (question: string) => { // Removed
  //   setInput(question)
  // }

  // const handleActionClick = (actionId: string) => { // Removed
  //   // Implement logic for different actions if needed
  //   console.log(`Action clicked: ${actionId}`)
  // }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main fixed>
        <div className='flex h-full flex-grow gap-4'>
          <RecentChats />

          {/* Main Chat Area */}
          <Card className='flex flex-1 flex-col overflow-hidden shadow-none'>
            <ChatHeader
              chatMode={chatMode}
              setChatMode={setChatMode}
              model={model}
              setModel={setModel}
            />

            {/* Always render MessageList now */}
            <MessageList messages={messages} isTyping={isTyping} />

            <ChatInput
              input={input}
              setInput={setInput}
              handleSend={handleSend}
              handleKeyDown={handleKeyDown}
              handleFileUpload={handleFileUpload}
              isTyping={isTyping}
            />
          </Card>

          <UploadsSidebar
            files={files}
            handleFileUpload={handleFileUpload}
            removeFile={removeFile}
          />
        </div>
      </Main>
    </>
  )
}
