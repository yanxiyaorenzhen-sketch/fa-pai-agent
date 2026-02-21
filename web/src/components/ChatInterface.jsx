import { useState, useRef, useEffect } from 'react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import { parsePDF, fetchLink, analyze } from '../services/api'

export default function ChatInterface({ onShowReport, onBack }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: '你好！我是法拍房AI助手，请先上传法院PDF文件，再粘贴法拍链接，我来帮你分析风险和价格~',
      timestamp: new Date()
    }
  ])
  
  const [pdfStatus, setPdfStatus] = useState('idle')
  const [linkStatus, setLinkStatus] = useState('idle')
  const [currentPdf, setCurrentPdf] = useState(null)
  const [currentLink, setCurrentLink] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (content) => {
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMessage])

    if (content.includes('分析') || content.includes('开始')) {
      if (pdfStatus === 'success' && linkStatus === 'success') {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: 'assistant',
          content: '分析中，请稍候（5-10秒）...',
          timestamp: new Date(),
          isLoading: true
        }])
        
        try {
          const result = await analyze(currentPdf, currentLink)
          if (result.success) {
            onShowReport(result.data)
            setMessages(prev => [...prev.filter(m => !m.isLoading), {
              id: Date.now() + 1,
              role: 'assistant',
              content: '分析完成！点击查看完整研判报告~',
              timestamp: new Date()
            }])
          }
        } catch (error) {
          setMessages(prev => [...prev.filter(m => !m.isLoading), {
            id: Date.now() + 1,
            role: 'assistant',
            content: '分析出错，请重试',
            timestamp: new Date()
          }])
        }
        return
      }
    }

    setTimeout(() => {
      const responses = [
        '好的，请按流程操作：1.上传法院PDF 2.粘贴法拍链接 3.点击分析',
        '我理解了~ 请先上传法院PDF文件，再粘贴法拍链接，我来帮你分析',
        '收到！请完成"上传PDF+粘贴链接"后，我会进行综合分析'
      ]
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      }])
    }, 500)
  }

  const handleFileUpload = async (file) => {
    setPdfStatus('uploading')
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'assistant',
      content: '正在上传并解析PDF...',
      timestamp: new Date()
    }])

    try {
      const result = await parsePDF(file)
      if (result.success) {
        setPdfStatus('success')
        setCurrentPdf(result.data)
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'PDF解析成功！请粘贴阿里/淘宝法拍房源链接~',
          timestamp: new Date()
        }])
      }
    } catch (error) {
      setPdfStatus('error')
    }
  }

  const handleLinkSubmit = async (link) => {
    if (!link.includes('taobao.com') && !link.includes('alipai.com') && !link.includes('sf.taobao.com')) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: '抱歉，目前仅支持阿里/淘宝法拍链接，请更换链接后重试~',
        timestamp: new Date()
      }])
      return
    }

    setLinkStatus('fetching')
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'assistant',
      content: '正在抓取房源信息...',
      timestamp: new Date()
    }])

    try {
      const result = await fetchLink(link)
      if (result.success) {
        setLinkStatus('success')
        setCurrentLink(result.data)
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          role: 'assistant',
          content: '链接抓取成功！点击下方【开始AI智能分析】获取研判报告~',
          timestamp: new Date()
        }])
      }
    } catch (error) {
      setLinkStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0A0E14' }}>
      {/* 顶部返回栏 */}
      <div className="px-6 py-4" style={{ 
        background: 'rgba(255, 255, 255, 0.02)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-sm transition-colors"
          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
        >
          <span>←</span> 返回首页
        </button>
      </div>

      {/* 对话区 */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="px-6 py-4" style={{
        background: 'rgba(255, 255, 255, 0.02)',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div className="max-w-3xl mx-auto flex gap-3">
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg cursor-pointer transition-all"
            style={{
              background: pdfStatus === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255, 255, 255, 0.05)',
              color: pdfStatus === 'success' ? '#22c55e' : 'rgba(255, 255, 255, 0.7)',
              border: '1px solid ' + (pdfStatus === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.1)')
            }}
          >
            <span>📎</span>
            <span className="text-sm">{pdfStatus === 'success' ? 'PDF已上传' : '上传PDF'}</span>
            <input 
              type="file" 
              accept=".pdf,.jpg,.png" 
              className="hidden"
              onChange={(e) => e.target.files[0] && handleFileUpload(e.target.files[0])}
            />
          </label>
          
          <button 
            onClick={() => {
              const link = prompt('请粘贴阿里/淘宝法拍链接:')
              if (link) handleLinkSubmit(link)
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all"
            style={{
              background: linkStatus === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255, 255, 255, 0.05)',
              color: linkStatus === 'success' ? '#22c55e' : 'rgba(255, 255, 255, 0.7)',
              border: '1px solid ' + (linkStatus === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.1)')
            }}
          >
            <span>🔗</span>
            <span className="text-sm">{linkStatus === 'success' ? '链接已粘贴' : '粘贴链接'}</span>
          </button>
          
          <button 
            onClick={() => {
              if (pdfStatus === 'success' && linkStatus === 'success') {
                handleSendMessage('开始分析')
              }
            }}
            disabled={pdfStatus !== 'success' || linkStatus !== 'success'}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all"
            style={{
              background: pdfStatus === 'success' && linkStatus === 'success' ? '#2b8cee' : 'rgba(255, 255, 255, 0.05)',
              color: pdfStatus === 'success' && linkStatus === 'success' ? 'white' : 'rgba(255, 255, 255, 0.3)',
              cursor: pdfStatus === 'success' && linkStatus === 'success' ? 'pointer' : 'not-allowed'
            }}
          >
            🤖 开始AI智能分析
          </button>
        </div>
      </div>

      {/* 输入框 */}
      <div className="px-6 pb-6">
        <div className="max-w-3xl mx-auto">
          <ChatInput onSend={handleSendMessage} />
        </div>
      </div>
    </div>
  )
}
