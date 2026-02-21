import { useState, useEffect } from 'react'

// V2新增功能页面
export default function V2Features() {
  const [activeTab, setActiveTab] = useState('history')

  const tabs = [
    { id: 'history', label: '📊 历史成交', icon: '📊' },
    { id: 'monitor', label: '🔔 竞拍监控', icon: '🔔' },
    { id: 'agent', label: '👨‍💼 人工预约', icon: '👨‍💼' },
    { id: 'level', label: '⭐ 积分等级', icon: '⭐' }
  ]

  return (
    <div className="p-6 min-h-screen" style={{ background: '#0A0E14' }}>
      {/* V2功能标签 */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition ${
              activeTab === tab.id 
                ? 'bg-blue-500 text-white' 
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 内容区域 */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        {activeTab === 'history' && <HistorySection />}
        {activeTab === 'monitor' && <MonitorSection />}
        {activeTab === 'agent' && <AgentSection />}
        {activeTab === 'level' && <LevelSection />}
      </div>
    </div>
  )
}

// 历史成交查询
function HistorySection() {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)

  const handleSearch = () => {
    if (!address) return
    setLoading(true)
    
    // 模拟搜索
    setTimeout(() => {
      setResults([
        { 成交价: '268万', 成交时间: '2025-12-15', 户型: '3室2厅', 面积: '89平米', 单价: '30112元/平米' },
        { 成交价: '255万', 成交时间: '2025-11-20', 户型: '3室1厅', 面积: '85平米', 单价: '30000元/平米' },
        { 成交价: '282万', 成交时间: '2025-10-08', 户型: '3室2厅', 面积: '92平米', 单价: '30652元/平米' }
      ])
      setLoading(false)
    }, 1500)
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">📊 同小区历史成交查询</h3>
      
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="输入小区名称查询历史成交..."
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <button 
          onClick={handleSearch}
          disabled={loading || !address}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300"
        >
          {loading ? '查询中...' : '查询'}
        </button>
      </div>

      {results && (
        <div className="space-y-3">
          {results.map((item, idx) => (
            <div key={idx} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xl font-bold text-green-600">{item.成交价}</span>
                  <span className="text-gray-500 ml-3">{item.户型} | {item.面积}</span>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <div>{item.成交时间}</div>
                  <div>{item.单价}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// 竞拍监控
function MonitorSection() {
  const [monitors, setMonitors] = useState([
    { id: 1, url: 'https://sf.taobao.com/...', status: '即将开始', currentPrice: '260万', bidders: 3, timeLeft: '2小时' },
    { id: 2, url: 'https://sf.taobao.com/...', status: '进行中', currentPrice: '285万', bidders: 8, timeLeft: '30分钟' }
  ])

  const [newUrl, setNewUrl] = useState('')

  const addMonitor = () => {
    if (!newUrl) return
    setMonitors([...monitors, {
      id: Date.now(),
      url: newUrl,
      status: '监控中',
      currentPrice: '-',
      bidders: 0,
      timeLeft: '-'
    }])
    setNewUrl('')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case '进行中': return 'bg-green-100 text-green-700'
      case '即将开始': return 'bg-yellow-100 text-yellow-700'
      case '已结束': return 'bg-gray-100 text-gray-700'
      default: return 'bg-blue-100 text-blue-700'
    }
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">🔔 竞拍实时监控</h3>
      
      {/* 添加监控 */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          placeholder="输入要监控的法拍链接..."
          className="flex-1 px-4 py-2 border rounded-lg"
        />
        <button 
          onClick={addMonitor}
          disabled={!newUrl}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          添加监控
        </button>
      </div>

      {/* 监控列表 */}
      <div className="space-y-3">
        {monitors.map(monitor => (
          <div key={monitor.id} className="p-4 border rounded-lg">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <p className="text-sm text-gray-500 truncate">{monitor.url}</p>
                <span className={`inline-block px-2 py-1 rounded text-xs mt-1 ${getStatusColor(monitor.status)}`}>
                  {monitor.status}
                </span>
              </div>
              <button className="text-red-500 text-sm">删除</button>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">当前价格</p>
                <p className="font-bold">{monitor.currentPrice}</p>
              </div>
              <div>
                <p className="text-gray-500">报名人数</p>
                <p className="font-bold">{monitor.bidders}人</p>
              </div>
              <div>
                <p className="text-gray-500">剩余时间</p>
                <p className="font-bold">{monitor.timeLeft}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// 人工预约
function AgentSection() {
  const [serviceType, setServiceType] = useState('')
  const [formData, setFormData] = useState({ property: '', time: '', contact: '' })

  const services = [
    { id: 'consultation', name: '专家咨询', price: '299元/30分钟' },
    { id: 'agent_bid', name: '代理参拍', price: '1999元/次' },
    { id: 'due_diligence', name: '深度尽调', price: '999元/次' }
  ]

  const handleSubmit = () => {
    if (!serviceType || !formData.property || !formData.contact) {
      alert('请填写完整信息')
      return
    }
    alert('预约成功！客服将尽快联系您')
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">👨‍💼 人工代办预约</h3>
      
      {/* 服务选择 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {services.map(service => (
          <div 
            key={service.id}
            onClick={() => setServiceType(service.id)}
            className={`p-4 border rounded-lg cursor-pointer transition ${
              serviceType === service.id ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-300'
            }`}
          >
            <div className="font-bold mb-1">{service.name}</div>
            <div className="text-sm text-gray-500">{service.price}</div>
          </div>
        ))}
      </div>

      {/* 预约表单 */}
      <div className="space-y-4">
        <input
          type="text"
          placeholder="房源信息（链接或地址）"
          value={formData.property}
          onChange={(e) => setFormData({...formData, property: e.target.value})}
          className="w-full px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="期望时间"
          value={formData.time}
          onChange={(e) => setFormData({...formData, time: e.target.value})}
          className="w-full px-4 py-2 border rounded-lg"
        />
        <input
          type="text"
          placeholder="联系方式"
          value={formData.contact}
          onChange={(e) => setFormData({...formData, contact: e.target.value})}
          className="w-full px-4 py-2 border rounded-lg"
        />
        <button 
          onClick={handleSubmit}
          className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          提交预约
        </button>
      </div>
    </div>
  )
}

// 积分等级
function LevelSection() {
  const [userPoints] = useState(8500)
  
  const levels = [
    { level: 1, name: '新手', minPoints: 0, discount: 0, icon: '🌱' },
    { level: 2, name: '常客', minPoints: 5000, discount: 5, icon: '🌿' },
    { level: 3, name: '会员', minPoints: 15000, discount: 10, icon: '🌳' },
    { level: 4, name: 'VIP', minPoints: 30000, discount: 15, icon: '⭐' },
    { level: 5, name: 'SVIP', minPoints: 50000, discount: 20, icon: '👑' }
  ]

  const currentLevel = levels.find(l => userPoints >= l.minPoints) || levels[0]
  const nextLevel = levels[levels.indexOf(currentLevel) + 1]
  const progress = nextLevel 
    ? ((userPoints - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
    : 100

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">⭐ 积分等级体系</h3>
      
      {/* 当前等级 */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white mb-6">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{currentLevel.icon}</span>
          <div>
            <div className="text-2xl font-bold">{currentLevel.name}</div>
            <div className="opacity-80">当前积分: {userPoints}</div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-3xl font-bold">{currentLevel.discount}%</div>
            <div className="opacity-80">专属折扣</div>
          </div>
        </div>
        
        {nextLevel && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span>距{nextLevel.name}还需 {nextLevel.minPoints - userPoints} 积分</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-white/30 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      {/* 等级权益 */}
      <div className="space-y-3">
        {levels.map(level => (
          <div 
            key={level.level}
            className={`flex items-center p-4 rounded-lg ${
              level.level === currentLevel.level ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
            }`}
          >
            <span className="text-2xl mr-3">{level.icon}</span>
            <div className="flex-1">
              <div className="font-bold">{level.name}</div>
              <div className="text-sm text-gray-500">≥ {level.minPoints} 积分</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-blue-600">{level.discount}% 折扣</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
