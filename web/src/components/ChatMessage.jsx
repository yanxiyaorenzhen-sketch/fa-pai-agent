export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div 
        className="max-w-[70%] rounded-2xl px-4 py-3"
        style={{
          background: isUser 
            ? '#2b8cee'
            : 'rgba(255, 255, 255, 0.08)',
          color: 'white',
          border: isUser ? 'none' : '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        <p className={`text-xs mt-2 ${isUser ? 'text-blue-100' : 'text-white/40'}`}>
          {message.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}
