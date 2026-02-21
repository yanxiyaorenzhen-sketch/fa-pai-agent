import express from 'express'

const router = express.Router()

// 管理员数据
const admins = [
  { id: 'admin_001', username: 'superadmin', password: 'admin123', name: '超级管理员', level: 'super', levelName: '超级管理员', permissions: ['*'], status: '正常', lastLogin: '2025-01-20 10:30', createdAt: '2024-01-01' },
  { id: 'admin_002', username: 'admin01', password: 'admin123', name: '运营经理', level: 'ops', levelName: '运营管理员', permissions: ['users', 'orders', 'reports', 'agents'], status: '正常', lastLogin: '2025-01-19 16:45', createdAt: '2024-03-15' },
  { id: 'admin_003', username: 'finance01', password: 'admin123', name: '财务主管', level: 'finance', levelName: '财务管理员', permissions: ['orders', 'finance'], status: '正常', lastLogin: '2025-01-18 09:20', createdAt: '2024-05-20' },
  { id: 'admin_004', username: 'support01', password: 'admin123', name: '客服专员', level: 'support', levelName: '客服管理员', permissions: ['users', 'reports'], status: '正常', lastLogin: '2025-01-20 11:00', createdAt: '2024-08-10' }
]

// 管理员等级配置
const adminLevels = [
  { level: 'super', name: '超级管理员', permissions: ['*'], description: '拥有所有权限' },
  { level: 'ops', name: '运营管理员', permissions: ['users', 'orders', 'reports', 'agents', 'data', 'settings'], description: '运营相关管理' },
  { level: 'finance', name: '财务管理员', permissions: ['orders', 'finance', 'reports'], description: '财务和订单管理' },
  { level: 'support', name: '客服管理员', permissions: ['users', 'reports'], description: '用户和报告管理' }
]

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body
  const admin = admins.find(a => a.username === username && a.password === password)
  
  if (admin) {
    res.json({
      success: true,
      data: {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        level: admin.level,
        levelName: admin.levelName,
        permissions: admin.permissions
      }
    })
  } else {
    res.json({ success: false, error: '用户名或密码错误' })
  }
})

// 获取管理员列表
router.get('/list', (req, res) => {
  res.json({
    success: true,
    data: admins.map(a => ({
      id: a.id,
      username: a.username,
      name: a.name,
      level: a.level,
      levelName: a.levelName,
      status: a.status,
      lastLogin: a.lastLogin,
      createdAt: a.createdAt
    }))
  })
})

// 获取管理员等级列表
router.get('/levels', (req, res) => {
  res.json({ success: true, data: adminLevels })
})

// 添加管理员
router.post('/add', (req, res) => {
  const { username, password, name, level } = req.body
  const newAdmin = {
    id: `admin_${Date.now()}`,
    username,
    password,
    name,
    level,
    levelName: adminLevels.find(l => l.level === level)?.name || '未知',
    permissions: adminLevels.find(l => l.level === level)?.permissions || [],
    status: '正常',
    lastLogin: '-',
    createdAt: new Date().toISOString().split('T')[0]
  }
  admins.push(newAdmin)
  res.json({ success: true, data: newAdmin })
})

// 编辑管理员
router.put('/update/:id', (req, res) => {
  const { id } = req.params
  const { name, level, status } = req.body
  const admin = admins.find(a => a.id === id)
  
  if (admin) {
    if (name) admin.name = name
    if (level) {
      admin.level = level
      admin.levelName = adminLevels.find(l => l.level === level)?.name || '未知'
      admin.permissions = adminLevels.find(l => l.level === level)?.permissions || []
    }
    if (status) admin.status = status
    res.json({ success: true, data: admin })
  } else {
    res.json({ success: false, error: '管理员不存在' })
  }
})

// 删除管理员
router.delete('/delete/:id', (req, res) => {
  const { id } = req.params
  const idx = admins.findIndex(a => a.id === id)
  
  if (idx > -1) {
    admins.splice(idx, 1)
    res.json({ success: true })
  } else {
    res.json({ success: false, error: '管理员不存在' })
  }
})

export default router
