import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ChatHeader } from './components/chat-header'
import { ChatInput } from './components/chat-input'
import { MessageList } from './components/message-list'
import { UploadsSidebar } from './components/uploads-sidebar'
import { useChat, useFileUpload } from './hooks/use-chat'

export function AIConsultant() {
  const [model, setModel] = useState('gpt-4o')
  const [chatMode, setChatMode] = useState('consultant')
  const { messages, input, setInput, isTyping, handleSend, handleKeyDown } =
    useChat()
  const { files, handleFileUpload, removeFile } = useFileUpload()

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
          <Card className='flex flex-1 flex-col overflow-hidden border-b-0 rounded-b-none shadow-none pb-0'>
            <ChatHeader
              chatMode={chatMode}
              setChatMode={setChatMode}
              model={model}
              setModel={setModel}
            />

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
