import { useState } from 'react'
import type { AxiosError } from 'axios'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'
import { INITIAL_MESSAGES } from '../constants'
import { type Message } from '../types'

interface ChatHistoryMessage {
  id: string | number
  role: 'user' | 'assistant'
  content: string
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)

  const handleSend = async () => {
    if (!input.trim() || isTyping) return

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
    }

    const currentInput = input.trim()
    const previousMessages = [...messages]
    
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)
    setError(null)

    try {
      // Build history for the API
      const history = previousMessages
        .filter(m => m.id > 100)
        .map(m => ({
          role: m.role,
          content: m.content
        }))

      const response = await apiClient.post('/v1/chat/message', {
        message: currentInput,
        history: history,
        chatId: currentChatId
      })

      const { reply, chatId } = response.data.data
      
      if (!currentChatId && chatId) {
        setCurrentChatId(chatId)
      }

      const aiMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: reply,
      }
      
      setMessages((prev) => [...prev, aiMessage])
    } catch (err) {
      toast.error('Failed to get AI response')
      const axiosError = err as AxiosError<{ error?: string }>
      setError(axiosError.response?.data?.error || 'Failed to connect to AI consultant')
      
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const loadChat = async (chatId: string) => {
    setIsTyping(true)
    try {
      const response = await apiClient.get(`/v1/chat/${chatId}`)
      const chatData = response.data.data
      
      const historyMessages: Message[] = chatData.messages.map((m: ChatHistoryMessage) => ({
        id: m.id,
        role: m.role,
        content: m.content
      }))
      
      setMessages(historyMessages)
      setCurrentChatId(chatId)
    } catch {
      toast.error('Failed to load chat history')
      setError('Failed to load chat history')
    } finally {
      setIsTyping(false)
    }
  }

  const startNewChat = () => {
    setMessages(INITIAL_MESSAGES)
    setCurrentChatId(null)
    setInput('')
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
    error,
    currentChatId,
    handleSend,
    handleKeyDown,
    loadChat,
    startNewChat
  }
}
