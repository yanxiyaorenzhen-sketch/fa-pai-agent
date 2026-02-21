import { useState } from 'react'

export default function Sidebar({ onUserCenterClick }) {
  const [activeTab, setActiveTab] = useState('chat')

  const tabs = [
    { id: 'chat', label: '💬 对话', icon: '💬' },
    { id: 'history', label: '📋 历史', icon: '📋' },
    { id: 'user', label: '👤 我的', icon: '👤' }
  ]

  return (
    <div className="w-16 bg-white border-r flex flex-col items-center py-4">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => {
            setActiveTab(tab.id)
            if (tab.id === 'user' || tab.id === 'history') {
              onUserCenterClick()
            }
          }}
          className={`w-12 h-12 rounded-lg flex items-center justify-center mb-2 transition ${
            activeTab === tab.id 
              ? 'bg-blue-100 text-blue-600' 
              : 'text-gray-500 hover:bg-gray-100'
          }`}
          title={tab.label}
        >
          {tab.icon}
        </button>
      ))}
    </div>
  )
}
