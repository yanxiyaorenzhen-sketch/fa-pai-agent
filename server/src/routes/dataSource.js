import express from 'express'

const router = express.Router()

// 数据源配置
const dataSources = [
  { 
    id: 'ds_001', 
    name: '阿里拍卖', 
    type: 'auction',
    provider: '阿里巴巴',
    url: 'https://sf.taobao.com',
    status: 'active',
    description: '淘宝司法拍卖平台',
    dataType: ['房源信息', '拍卖公告', '成交记录'],
    updateFreq: '实时',
    lastSync: '2025-01-20 14:30:00',
    totalRecords: 125680,
    todayNew: 156,
    reliability: 98.5,
    cost: 0
  },
  { 
    id: 'ds_002', 
    name: '京东拍卖', 
    type: 'auction',
    provider: '京东',
    url: 'https://auction.jd.com',
    status: 'active',
    description: '京东司法拍卖平台',
    dataType: ['房源信息', '拍卖公告', '成交记录'],
    updateFreq: '实时',
    lastSync: '2025-01-20 14:28:00',
    totalRecords: 89650,
    todayNew: 89,
    reliability: 97.8,
    cost: 0
  },
  { 
    id: 'ds_003', 
    name: '人民法院诉讼资产网', 
    type: 'court',
    provider: '最高人民法院',
    url: 'www.sfzrm.cn',
    status: 'active',
    description: '法院官方诉讼资产平台',
    dataType: ['拍卖公告', '执行裁定', '法律文书'],
    updateFreq: '每小时',
    lastSync: '2025-01-20 14:00:00',
    totalRecords: 456780,
    todayNew: 234,
    reliability: 99.5,
    cost: 0
  },
  { 
    id: 'ds_004', 
    name: '链家数据库', 
    type: 'market',
    provider: '链家',
    url: 'https://www.lianjia.com',
    status: 'active',
    description: '二手房市场数据',
    dataType: ['挂牌价', '成交价', '户型', '面积'],
    updateFreq: '每日',
    lastSync: '2025-01-20 08:00:00',
    totalRecords: 892340,
    todayNew: 1234,
    reliability: 96.2,
    cost: 5000
  },
  { 
    id: 'ds_005', 
    name: '贝壳找房', 
    type: 'market',
    provider: '贝壳',
    url: 'https://www.ke.com',
    status: 'active',
    description: '新房/二手房数据',
    dataType: ['房价走势', '区域分析', '楼盘信息'],
    updateFreq: '每日',
    lastSync: '2025-01-20 08:00:00',
    totalRecords: 678900,
    todayNew: 856,
    reliability: 95.8,
    cost: 5000
  },
  { 
    id: 'ds_006', 
    name: '房天下', 
    type: 'market',
    provider: '房天下',
    url: 'https://www.fang.com',
    status: 'inactive',
    description: '房产门户数据',
    dataType: ['房价数据', '楼盘信息'],
    updateFreq: '每日',
    lastSync: '2025-01-15 08:00:00',
    totalRecords: 456780,
    todayNew: 0,
    reliability: 90.5,
    cost: 3000
  },
  { 
    id: 'ds_007', 
    name: '各地法院公开网', 
    type: 'court',
    provider: '各地法院',
    url: '各省市法院官网',
    status: 'active',
    description: '各地方法院拍卖信息',
    dataType: ['拍卖公告', '执行信息'],
    updateFreq: '每日',
    lastSync: '2025-01-20 12:00:00',
    totalRecords: 234567,
    todayNew: 345,
    reliability: 94.0,
    cost: 0
  },
  { 
    id: 'ds_008', 
    name: '自然资源部', 
    type: 'government',
    provider: '自然资源部',
    url: 'https://www.mnr.gov.cn',
    status: 'active',
    description: '不动产登记数据',
    dataType: ['产权信息', '抵押状态'],
    updateFreq: '每周',
    lastSync: '2025-01-18 08:00:00',
    totalRecords: 567890,
    todayNew: 0,
    reliability: 99.8,
    cost: 0
  }
]

// 数据同步日志
const syncLogs = [
  { id: 'sync_001', source: '阿里拍卖', type: '增量', records: 156, status: '成功', duration: 12, time: '2025-01-20 14:30:00' },
  { id: 'sync_002', source: '京东拍卖', type: '增量', records: 89, status: '成功', duration: 8, time: '2025-01-20 14:28:00' },
  { id: 'sync_003', source: '链家数据库', type: '全量', records: 1234, status: '成功', duration: 156, time: '2025-01-20 08:00:00' },
  { id: 'sync_004', source: '贝壳找房', type: '增量', records: 856, status: '成功', duration: 45, time: '2025-01-20 08:05:00' },
  { id: 'sync_005', source: '人民法院诉讼资产网', type: '增量', records: 234, status: '成功', duration: 23, time: '2025-01-20 14:00:00' },
  { id: 'sync_006', source: '房天下', type: '增量', records: 0, status: '失败', duration: 5, time: '2025-01-20 08:00:00', error: '请求超时' }
]

// 数据统计
const dataStats = {
  totalSources: 8,
  activeSources: 7,
  totalRecords: 4097547,
  todayNewRecords: 2914,
  avgReliability: 96.8,
  dataTypes: {
    auction: { name: '拍卖数据', count: 215330 },
    market: { name: '市场数据', count: 1571240 },
    court: { name: '法院数据', count: 691347 },
    government: { name: '政府数据', count: 567890 }
  }
}

// 获取数据源列表
router.get('/list', (req, res) => {
  res.json({ success: true, data: dataSources })
})

// 获取单个数据源
router.get('/:id', (req, res) => {
  const source = dataSources.find(d => d.id === req.params.id)
  if (source) {
    res.json({ success: true, data: source })
  } else {
    res.json({ success: false, error: '数据源不存在' })
  }
})

// 添加数据源
router.post('/add', (req, res) => {
  const { name, type, provider, url, description, dataType, updateFreq, cost } = req.body
  const newSource = {
    id: `ds_${Date.now()}`,
    name,
    type,
    provider,
    url,
    status: 'inactive',
    description,
    dataType: dataType || [],
    updateFreq: updateFreq || '每日',
    lastSync: '-',
    totalRecords: 0,
    todayNew: 0,
    reliability: 0,
    cost: cost || 0
  }
  dataSources.push(newSource)
  res.json({ success: true, data: newSource })
})

// 更新数据源
router.put('/update/:id', (req, res) => {
  const { id } = req.params
  const { name, url, description, dataType, updateFreq, cost } = req.body
  const source = dataSources.find(d => d.id === id)
  
  if (source) {
    if (name) source.name = name
    if (url) source.url = url
    if (description) source.description = description
    if (dataType) source.dataType = dataType
    if (updateFreq) source.updateFreq = updateFreq
    if (cost !== undefined) source.cost = cost
    res.json({ success: true, data: source })
  } else {
    res.json({ success: false, error: '数据源不存在' })
  }
})

// 删除数据源
router.delete('/delete/:id', (req, res) => {
  const { id } = req.params
  const idx = dataSources.findIndex(d => d.id === id)
  
  if (idx > -1) {
    dataSources.splice(idx, 1)
    res.json({ success: true })
  } else {
    res.json({ success: false, error: '数据源不存在' })
  }
})

// 切换数据源状态
router.post('/toggle/:id', (req, res) => {
  const { id } = req.params
  const source = dataSources.find(d => d.id === id)
  
  if (source) {
    source.status = source.status === 'active' ? 'inactive' : 'active'
    res.json({ success: true, data: source })
  } else {
    res.json({ success: false, error: '数据源不存在' })
  }
})

// 手动同步数据
router.post('/sync/:id', (req, res) => {
  const { id } = req.params
  const source = dataSources.find(d => d.id === id)
  
  if (source) {
    // 模拟同步
    source.lastSync = new Date().toISOString().replace('T', ' ').split('.')[0]
    res.json({ success: true, message: '数据同步已启动', estimatedTime: '1-5分钟' })
  } else {
    res.json({ success: false, error: '数据源不存在' })
  }
})

// 获取同步日志
router.get('/sync/logs', (req, res) => {
  res.json({ success: true, data: syncLogs })
})

// 获取数据统计
router.get('/stats', (req, res) => {
  res.json({ success: true, data: dataStats })
})

// 获取数据类型分布
router.get('/types', (req, res) => {
  res.json({ 
    success: true, 
    data: [
      { type: 'auction', name: '拍卖数据', count: 215330, color: '#667eea' },
      { type: 'market', name: '市场数据', count: 1571240, color: '#f093fb' },
      { type: 'court', name: '法院数据', count: 691347, color: '#22c55e' },
      { type: 'government', name: '政府数据', count: 567890, color: '#f59e0b' }
    ]
  })
})

export default router
