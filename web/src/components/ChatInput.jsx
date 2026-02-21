import { useState } from 'react'

export default function ChatInput({ onSend }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    onSend(input)
    setInput('')
  }

  return (
    <form 
      onSubmit={handleSubmit} 
      className="flex gap-2 items-center"
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        padding: '6px 6px 6px 16px',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="输入消息..."
        className="flex-1 bg-transparent border-none outline-none text-white"
      />
      <label 
        className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all hover:bg-white/10"
        style={{ color: 'rgba(255, 255, 255, 0.5)' }}
      >
        📎
        <input type="file" accept=".pdf,.jpg,.png" className="hidden" />
      </label>
      <button 
        type="submit"
        className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
        style={{ background: '#2b8cee' }}
      >
        ➤
      </button>
    </form>
  )
}
