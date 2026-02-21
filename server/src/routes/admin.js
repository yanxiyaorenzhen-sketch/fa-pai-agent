import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const router = express.Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '../../data')

// 读取数据
function readJson(file) {
  const filePath = path.join(DATA_DIR, file)
  if (!fs.existsSync(filePath)) {
    return []
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

// 统计数据
router.get('/stats', (req, res) => {
  try {
    const users = readJson('users.json')
    const reports = readJson('reports.json')
    const points = readJson('points.json')
    
    const today = new Date().toISOString().split('T')[0]
    
    const todayUsers = users.filter(u => 
      u.createdAt && u.createdAt.startsWith(today)
    ).length
    
    const todayReports = reports.filter(r => 
      r.createdAt && r.createdAt.startsWith(today)
    ).length
    
    const totalPoints = users.reduce((sum, u) => sum + (u.points || 0), 0)
    
    const rechargeTotal = points
      .filter(p => p.type === 'recharge')
      .reduce((sum, p) => sum + Math.abs(p.amount), 0)
    
    res.json({
      success: true,
      data: {
        totalUsers: users.length,
        totalReports: reports.length,
        todayUsers,
        todayReports,
        pointsBalance: totalPoints,
        rechargeTotal
      }
    })
  } catch (error) {
    console.error('统计错误:', error)
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

// 获取所有用户
router.get('/users', (req, res) => {
  try {
    const users = readJson('users.json')
    const data = users.map(u => ({
      id: u.id,
      phone: u.phone ? u.phone.substring(0, 3) + '****' + u.phone.substring(7) : '',
      points: u.points || 0,
      freeTrialUsed: u.freeTrialUsed || false,
      createdAt: u.createdAt
    }))
    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ error: '获取用户列表失败' })
  }
})

// 获取所有报告
router.get('/reports', (req, res) => {
  try {
    const reports = readJson('reports.json')
    const data = reports.map(r => ({
      id: r.id,
      userId: r.userId,
      address: r.address || '未知',
      difficulty: r.difficulty || '未知',
      priceRange: r.priceRange || '未知',
      createdAt: r.createdAt
    }))
    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ error: '获取报告列表失败' })
  }
})

// 充值
router.post('/users/:userId/points', (req, res) => {
  try {
    const { userId } = req.params
    const { amount } = req.body
    
    const users = readJson('users.json')
    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '用户不存在' })
    }
    
    users[userIndex].points = (users[userIndex].points || 0) + amount
    
    const usersFile = path.join(DATA_DIR, 'users.json')
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2))
    
    // 记录
    const pointsFile = path.join(DATA_DIR, 'points.json')
    const points = readJson('points.json')
    points.push({
      id: Date.now().toString(),
      userId,
      type: 'admin_add',
      amount,
      description: '管理员手动充值',
      createdAt: new Date().toISOString()
    })
    fs.writeFileSync(pointsFile, JSON.stringify(points, null, 2))
    
    res.json({ success: true, points: users[userIndex].points })
  } catch (error) {
    res.status(500).json({ error: '充值失败' })
  }
})

// 禁用用户
router.post('/users/:userId/disable', (req, res) => {
  try {
    const { userId } = req.params
    
    const users = readJson('users.json')
    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      return res.status(404).json({ error: '用户不存在' })
    }
    
    users[userIndex].disabled = true
    
    const usersFile = path.join(DATA_DIR, 'users.json')
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2))
    
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: '操作失败' })
  }
})

export default router
