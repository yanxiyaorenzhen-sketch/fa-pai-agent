import express from 'express'

const router = express.Router()

// 大模型API配置
const apiConfigs = [
  { 
    id: 'api_001', 
    name: 'OpenAI GPT-4', 
    provider: 'openai',
    model: 'gpt-4',
    apiKey: 'sk-****...****1234',
    baseUrl: 'https://api.openai.com/v1',
    status: 'active',
    monthlyLimit: 100000,
    monthlyUsed: 45600,
    cost: 0.03,
    priority: 1,
    enabled: true
  },
  { 
    id: 'api_002', 
    name: 'OpenAI GPT-4o', 
    provider: 'openai',
    model: 'gpt-4o',
    apiKey: 'sk-****...****5678',
    baseUrl: 'https://api.openai.com/v1',
    status: 'active',
    monthlyLimit: 100000,
    monthlyUsed: 32100,
    cost: 0.015,
    priority: 2,
    enabled: true
  },
  { 
    id: 'api_003', 
    name: 'Claude 3.5 Sonnet', 
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-20241022',
    apiKey: 'sk-ant-****...****',
    baseUrl: 'https://api.anthropic.com/v1',
    status: 'active',
    monthlyLimit: 50000,
    monthlyUsed: 12500,
    cost: 0.015,
    priority: 3,
    enabled: true
  },
  { 
    id: 'api_004', 
    name: 'MiniMax M2.5', 
    provider: 'minimax',
    model: 'MiniMax-M2.5',
    apiKey: '****...****',
    baseUrl: 'https://api.minimax.chat/v1',
    status: 'inactive',
    monthlyLimit: 100000,
    monthlyUsed: 0,
    cost: 0.01,
    priority: 4,
    enabled: false
  },
  { 
    id: 'api_005', 
    name: 'DeepSeek Chat', 
    provider: 'deepseek',
    model: 'deepseek-chat',
    apiKey: 'sk-****...****',
    baseUrl: 'https://api.deepseek.com/v1',
    status: 'inactive',
    monthlyLimit: 100000,
    monthlyUsed: 0,
    cost: 0.008,
    priority: 5,
    enabled: false
  }
]

// API调用日志
const apiLogs = [
  { id: 'log_001', timestamp: '2025-01-20 14:30:25', agent: '主智能体', provider: 'openai', model: 'gpt-4', tokens: 1500, duration: 2.3, status: 'success', cost: 0.045 },
  { id: 'log_002', timestamp: '2025-01-20 14:29:58', agent: 'PDF解析助手', provider: 'openai', model: 'gpt-4o', tokens: 800, duration: 1.5, status: 'success', cost: 0.012 },
  { id: 'log_003', timestamp: '2025-01-20 14:29:30', agent: '风险评估专家', provider: 'openai', model: 'gpt-4', tokens: 1200, duration: 2.1, status: 'success', cost: 0.036 },
  { id: 'log_004', timestamp: '2025-01-20 14:28:55', agent: '估值分析师', provider: 'anthropic', model: 'claude-3-5-sonnet', tokens: 950, duration: 1.8, status: 'success', cost: 0.014 },
  { id: 'log_005', timestamp: '2025-01-20 14:28:20', agent: '税费计算师', provider: 'openai', model: 'gpt-4o', tokens: 400, duration: 0.8, status: 'success', cost: 0.006 }
]

// 模型供应商
const providers = [
  { id: 'openai', name: 'OpenAI', logo: '🤖', status: 'connected' },
  { id: 'anthropic', name: 'Anthropic', logo: '🧠', status: 'connected' },
  { id: 'minimax', name: 'MiniMax', logo: '📊', status: 'connected' },
  { id: 'deepseek', name: 'DeepSeek', logo: '🔍', status: 'connected' },
  { id: 'azure', name: 'Azure OpenAI', logo: '☁️', status: 'disconnected' },
  { id: 'google', name: 'Google Gemini', logo: '🌐', status: 'disconnected' }
]

// 获取API配置列表
router.get('/list', (req, res) => {
  res.json({ success: true, data: apiConfigs })
})

// 获取单个API配置
router.get('/:id', (req, res) => {
  const config = apiConfigs.find(a => a.id === req.params.id)
  if (config) {
    res.json({ success: true, data: config })
  } else {
    res.json({ success: false, error: 'API配置不存在' })
  }
})

// 添加API配置
router.post('/add', (req, res) => {
  const { name, provider, model, apiKey, baseUrl, monthlyLimit, cost, priority } = req.body
  const newConfig = {
    id: `api_${Date.now()}`,
    name,
    provider,
    model,
    apiKey: apiKey ? `sk-****...****${apiKey.slice(-4)}` : '',
    baseUrl: baseUrl || `https://api.${provider}.com/v1`,
    status: 'active',
    monthlyLimit: monthlyLimit || 50000,
    monthlyUsed: 0,
    cost: cost || 0.01,
    priority: priority || 10,
    enabled: true
  }
  apiConfigs.push(newConfig)
  res.json({ success: true, data: newConfig })
})

// 更新API配置
router.put('/update/:id', (req, res) => {
  const { id } = req.params
  const { name, model, apiKey, baseUrl, monthlyLimit, cost, priority, enabled } = req.body
  const config = apiConfigs.find(a => a.id === id)
  
  if (config) {
    if (name) config.name = name
    if (model) config.model = model
    if (apiKey) config.apiKey = `sk-****...****${apiKey.slice(-4)}`
    if (baseUrl) config.baseUrl = baseUrl
    if (monthlyLimit) config.monthlyLimit = monthlyLimit
    if (cost !== undefined) config.cost = cost
    if (priority) config.priority = priority
    if (enabled !== undefined) config.enabled = enabled
    res.json({ success: true, data: config })
  } else {
    res.json({ success: false, error: 'API配置不存在' })
  }
})

// 删除API配置
router.delete('/delete/:id', (req, res) => {
  const { id } = req.params
  const idx = apiConfigs.findIndex(a => a.id === id)
  
  if (idx > -1) {
    apiConfigs.splice(idx, 1)
    res.json({ success: true })
  } else {
    res.json({ success: false, error: 'API配置不存在' })
  }
})

// 切换API状态
router.post('/toggle/:id', (req, res) => {
  const { id } = req.params
  const config = apiConfigs.find(a => a.id === id)
  
  if (config) {
    config.enabled = !config.enabled
    config.status = config.enabled ? 'active' : 'inactive'
    res.json({ success: true, data: config })
  } else {
    res.json({ success: false, error: 'API配置不存在' })
  }
})

// 获取API调用日志
router.get('/logs', (req, res) => {
  res.json({ success: true, data: apiLogs })
})

// 获取供应商列表
router.get('/providers', (req, res) => {
  res.json({ success: true, data: providers })
})

// 测试API连接
router.post('/test/:id', (req, res) => {
  const config = apiConfigs.find(a => a.id === req.params.id)
  
  if (config) {
    // 模拟测试
    res.json({ success: true, message: 'API连接测试成功', latency: Math.floor(Math.random() * 500) + 100 })
  } else {
    res.json({ success: false, error: 'API配置不存在' })
  }
})

// 获取API使用统计
router.get('/stats', (req, res) => {
  const totalUsed = apiConfigs.reduce((sum, c) => sum + c.monthlyUsed, 0)
  const totalLimit = apiConfigs.reduce((sum, c) => sum + c.monthlyLimit, 0)
  const activeCount = apiConfigs.filter(c => c.enabled).length
  
  res.json({
    success: true,
    data: {
      totalUsed,
      totalLimit,
      usageRate: Math.round((totalUsed / totalLimit) * 100),
      activeCount,
      todayCalls: 1256,
      todayCost: 18.5,
      avgLatency: 1.8
    }
  })
})

export default router
