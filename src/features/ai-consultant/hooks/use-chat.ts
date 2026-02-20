import { useState } from 'react'
import { Message, UploadedFile } from '../types'
import { GRADIENTS, INITIAL_MESSAGES } from '../constants'

function getRandomGradient(): string {
  return GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)]
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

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
        content: `Based on your question, here are my recommendations:

• Focus on consistent visual branding
• Post regularly on your key platforms
• Engage with your audience daily

Would you like me to elaborate on any of these?`,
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

  return {
    messages,
    input,
    setInput,
    isTyping,
    handleSend,
    handleKeyDown,
  }
}

export function useFileUpload() {
  const [files, setFiles] = useState<UploadedFile[]>([])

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

  return {
    files,
    handleFileUpload,
    removeFile,
  }
}
