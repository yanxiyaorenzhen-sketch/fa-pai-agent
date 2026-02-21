import { useState } from 'react'

// V3 B端功能页面
export default function B2BFeatures() {
  const [activeTab, setActiveTab] = useState('batch')

  const tabs = [
    { id: 'batch', label: '📦 批量分析', icon: '📦' },
    { id: 'export', label: '📥 数据导出', icon: '📥' },
    { id: 'api', label: '🔌 API接入', icon: '🔌' },
    { id: 'agent', label: '🏢 中介入口', icon: '🏢' }
  ]

  return (
    <div className="p-6 min-h-screen" style={{ background: '#0A0E14' }}>
      {/* V3功能标签 */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition ${
              activeTab === tab.id 
                ? 'bg-purple-500 text-white' 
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
        {activeTab === 'batch' && <BatchSection />}
        {activeTab === 'export' && <ExportSection />}
        {activeTab === 'api' && <APISection />}
        {activeTab === 'agent' && <AgentSection />}
      </div>
    </div>
  )
}

// 批量分析
function BatchSection() {
  const [urls, setUrls] = useState([''])
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)

  const addUrlInput = () => {
    if (urls.length < 10) {
      setUrls([...urls, ''])
    }
  }

  const updateUrl = (index, value) => {
    const newUrls = [...urls]
    newUrls[index] = value
    setUrls(newUrls)
  }

  const removeUrl = (index) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index))
    }
  }

  const handleAnalyze = () => {
    const validUrls = urls.filter(u => u.trim())
    if (validUrls.length === 0) return
    
    setLoading(true)
    
    // 模拟批量分析
    setTimeout(() => {
      setResults(validUrls.map((url, idx) => ({
        url,
        success: true,
        address: `批量分析-${idx + 1}`,
        difficulty: ['简单', '中等', '困难'][Math.floor(Math.random() * 3)],
        priceRange: Math.floor(Math.random() * 100 + 200) + '-' + Math.floor(Math.random() * 100 + 250) + '万',
        risk: Math.floor(Math.random() * 30 + 10) + '%'
      })))
      setLoading(false)
    }, 3000)
  }

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">📦 批量分析 (最多10个)</h3>
      
      <div className="space-y-3 mb-6">
        {urls.map((url, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => updateUrl(idx, e.target.value)}
              placeholder={`法第${idx + 1}个链接`}
              className="flex-1 px-4 py-2 border rounded-lg"
            />
            {urls.length > 1 && (
              <button 
                onClick={() => removeUrl(idx)}
                className="px-3 text-red-500 hover:bg-red-50 rounded"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3 mb-6">
        <button 
          onClick={addUrlInput}
          disabled={urls.length >= 10}
          className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          + 添加链接
        </button>
        <button 
          onClick={handleAnalyze}
          disabled={loading || urls.filter(u => u.trim()).length === 0}
          className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300"
        >
          {loading ? '分析中...' : '开始批量分析'}
        </button>
      </div>

      {results && (
        <div className="space-y-3">
          <h4 className="font-bold">分析结果</h4>
          {results.map((result, idx) => (
            <div key={idx} className="p-4 border rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm text-gray-500 truncate flex-1">{result.url}</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  result.difficulty === '简单' ? 'bg-green-100 text-green-700' :
                  result.difficulty === '中等' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {result.difficulty}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">{result.priceRange}</span>
                <span className="text-sm text-gray-500">风险: {result.risk}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// 数据导出
function ExportSection() {
  const [format, setFormat] = useState('json')
  const [exporting, setExporting] = useState(false)
  const [exported, setExported] = useState(false)

  const handleExport = () => {
    setExporting(true)
    
    setTimeout(() => {
      setExporting(false)
      setExported(true)
    }, 2000)
  }

  const dataTypes = [
    { id: 'reports', name: '研判报告', count: 23, selected: true },
    { id: 'points', name: '积分记录', count: 45, selected: false },
    { id: 'favorites', name: '收藏房源', count: 12, selected: false }
  ]

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">📥 数据导出</h3>
      
      {/* 选择数据类型 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">选择数据类型</h4>
        <div className="space-y-2">
          {dataTypes.map(dt => (
            <label key={dt.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input type="checkbox" defaultChecked={dt.selected} className="mr-3" />
              <span className="flex-1">{dt.name}</span>
              <span className="text-gray-500">{dt.count}条</span>
            </label>
          ))}
        </div>
      </div>

      {/* 选择格式 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">导出格式</h4>
        <div className="flex gap-3">
          {['json', 'excel', 'csv'].map(f => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-4 py-2 rounded-lg ${
                format === f ? 'bg-purple-500 text-white' : 'border hover:bg-gray-50'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* 导出按钮 */}
      <button 
        onClick={handleExport}
        disabled={exporting}
        className="w-full py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300"
      >
        {exporting ? '导出中...' : '导出数据'}
      </button>

      {exported && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          ✅ 导出成功！文件已生成
        </div>
      )}
    </div>
  )
}

// API接入
function APISection() {
  const [apiKey] = useState('sk-fa-pai-' + Math.random().toString(36).substring(2, 15))
  
  const endpoints = [
    { method: 'POST', path: '/api/v2/batch/analyze', desc: '批量房源分析' },
    { method: 'GET', path: '/api/v2/history/:address', desc: '查询历史成交' },
    { method: 'POST', path: '/api/analyze', desc: '单个房源分析' }
  ]

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">🔌 API接口开放</h3>
      
      {/* API密钥 */}
      <div className="mb-6">
        <h4 className="font-medium mb-2">API密钥</h4>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={apiKey} 
            readOnly 
            className="flex-1 px-4 py-2 border rounded-lg bg-gray-50"
          />
          <button className="px-4 py-2 border rounded-lg hover:bg-gray-50">
            复制
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-2">请妥善保管您的API密钥，不要泄露给他人</p>
      </div>

      {/* 接口列表 */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">可用接口</h4>
        <div className="space-y-2">
          {endpoints.map((ep, idx) => (
            <div key={idx} className="flex items-center p-3 border rounded-lg">
              <span className={`px-2 py-1 rounded text-xs font-bold mr-3 ${
                ep.method === 'GET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {ep.method}
              </span>
              <code className="flex-1 text-sm">{ep.path}</code>
              <span className="text-sm text-gray-500">{ep.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 使用示例 */}
      <div>
        <h4 className="font-medium mb-3">调用示例</h4>
        <pre className="p-4 bg-gray-900 text-green-400 rounded-lg text-sm overflow-x-auto">
{`curl -X POST https://api.fapai.com/api/v2/batch/analyze \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"urls": ["https://sf.taobao.com/..."]}'`}
        </pre>
      </div>
    </div>
  )
}

// 中介入口
function AgentSection() {
  const [features] = useState([
    { icon: '👥', title: '团队管理', desc: '创建团队账号，分配子账号' },
    { icon: '📊', title: '批量客户管理', desc: '管理多个客户同时分析' },
    { icon: '📈', title: '数据统计', desc: '查看团队使用情况和报表' },
    { icon: '💰', title: '佣金体系', desc: '成交后可获得佣金返利' }
  ])

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">🏢 中介专属入口</h3>
      
      {/* 介绍 */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white mb-6">
        <h4 className="text-xl font-bold mb-2">开启中介服务</h4>
        <p className="opacity-90 mb-4">为房产中介、投资公司提供批量分析、团队协作、数据管理等专属功能</p>
        <button className="px-6 py-2 bg-white text-purple-600 rounded-lg font-medium">
          申请开通
        </button>
      </div>

      {/* 功能列表 */}
      <div className="grid grid-cols-2 gap-4">
        {features.map((feature, idx) => (
          <div key={idx} className="p-4 border rounded-lg">
            <span className="text-2xl mb-2 block">{feature.icon}</span>
            <div className="font-bold mb-1">{feature.title}</div>
            <div className="text-sm text-gray-500">{feature.desc}</div>
          </div>
        ))}
      </div>

      {/* 定价 */}
      <div className="mt-6">
        <h4 className="font-medium mb-3">企业定价</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold">¥999</div>
            <div className="text-gray-500">/月</div>
            <div className="text-sm mt-2">基础版</div>
          </div>
          <div className="text-center p-4 border-2 border-purple-500 rounded-lg relative">
            <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs px-2 py-1 rounded-bl">热门</div>
            <div className="text-2xl font-bold">¥2999</div>
            <div className="text-gray-500">/月</div>
            <div className="text-sm mt-2">专业版</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold">¥9999</div>
            <div className="text-gray-500">/月</div>
            <div className="text-sm mt-2">企业版</div>
          </div>
        </div>
      </div>
    </div>
  )
}
