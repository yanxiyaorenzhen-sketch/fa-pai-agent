import express from 'express'
import { v4 as uuidv4 } from 'uuid'

const router = express.Router()

// 模拟用户数据（生产环境用数据库）
const users = new Map()
const orders = new Map()
const reports = new Map()

// 初始化测试用户
const testUser = {
  id: 'user_001',
  phone: '138****8888',
  nickname: '测试用户',
  password: '123456',
  points: 8500,
  balance: 0,
  vipLevel: 'VIP',
  vipExpire: '2026-12-31',
  createdAt: '2024-06-15'
}
users.set(testUser.id, testUser)

// 初始化测试订单
const testOrders = [
  { id: 'ORD001', userId: 'user_001', type: 'AI分析', amount: 99, status: '已完成', payment: '微信', date: '2025-01-20 14:30' },
  { id: 'ORD002', userId: 'user_001', type: 'VIP月卡', amount: 29, status: '已完成', payment: '支付宝', date: '2025-01-18 10:15' }
]
testOrders.forEach(o => orders.set(o.id, o))

// 初始化测试报告
const testReports = [
  { id: 'RPT001', userId: 'user_001', title: '星河湾小区法拍房分析', status: '已完成', date: '2025-01-20 14:30' },
  { id: 'RPT002', userId: 'user_001', title: '保利花园尽调报告', status: '已完成', date: '2025-01-18 10:15' }
]
testReports.forEach(r => reports.set(r.id, r))

// 发送验证码
router.post('/send-code', (req, res) => {
  const { phone } = req.body
  if (!phone) return res.status(400).json({ error: '请输入手机号' })
  
  // 模拟发送验证码
  res.json({ success: true, message: '验证码已发送', code: '123456' })
})

// 手机号登录/注册
router.post('/login', (req, res) => {
  const { phone, code } = req.body
  if (!phone || !code) return res.status(400).json({ error: '请输入手机号和验证码' })
  
  // 验证码校验（模拟）
  if (code !== '123456') {
    return res.status(400).json({ error: '验证码错误' })
  }
  
  // 查找或创建用户
  let user = Array.from(users.values()).find(u => u.phone === phone)
  if (!user) {
    user = {
      id: 'user_' + uuidv4().substring(0, 8),
      phone,
      nickname: '用户' + phone.slice(-4),
      password: '',
      points: 100, // 新用户送100积分
      balance: 0,
      vipLevel: '免费',
      vipExpire: null,
      createdAt: new Date().toISOString().split('T')[0]
    }
    users.set(user.id, user)
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      points: user.points,
      balance: user.balance,
      vipLevel: user.vipLevel,
      vipExpire: user.vipExpire
    }
  })
})

// 密码登录
router.post('/login-password', (req, res) => {
  const { phone, password } = req.body
  if (!phone || !password) return res.status(400).json({ error: '请输入手机号和密码' })
  
  const user = Array.from(users.values()).find(u => u.phone === phone && u.password === password)
  if (!user) {
    return res.status(400).json({ error: '手机号或密码错误' })
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      points: user.points,
      balance: user.balance,
      vipLevel: user.vipLevel,
      vipExpire: user.vipExpire
    }
  })
})

// 获取用户信息
router.get('/profile/:userId', (req, res) => {
  const { userId } = req.params
  const user = users.get(userId)
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      points: user.points,
      balance: user.balance,
      vipLevel: user.vipLevel,
      vipExpire: user.vipExpire,
      createdAt: user.createdAt
    }
  })
})

// 更新用户信息
router.put('/profile/:userId', (req, res) => {
  const { userId } = req.params
  const { nickname } = req.body
  const user = users.get(userId)
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  if (nickname) user.nickname = nickname
  users.set(userId, user)
  
  res.json({ success: true, data: { nickname: user.nickname } })
})

// 获取用户订单
router.get('/orders/:userId', (req, res) => {
  const { userId } = req.params
  const userOrders = Array.from(orders.values()).filter(o => o.userId === userId)
  
  res.json({ success: true, data: userOrders })
})

// 获取用户报告
router.get('/reports/:userId', (req, res) => {
  const { userId } = req.params
  const userReports = Array.from(reports.values()).filter(r => r.userId === userId)
  
  res.json({ success: true, data: userReports })
})

// 积分记录
router.get('/points/:userId', (req, res) => {
  const { userId } = req.params
  const user = users.get(userId)
  
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  // 模拟积分记录
  const pointsHistory = [
    { id: 1, type: '收入', amount: 100, desc: '新用户注册奖励', date: user.createdAt },
    { id: 2, type: '支出', amount: -99, desc: 'AI分析消耗', date: '2025-01-20' },
    { id: 3, type: '收入', amount: 500, desc: '充值赠送', date: '2025-01-18' }
  ]
  
  res.json({ success: true, data: pointsHistory, total: user.points })
})

// 充值
router.post('/recharge', (req, res) => {
  const { userId, amount, payment } = req.body
  
  if (!userId || !amount || !payment) {
    return res.status(400).json({ error: '参数不完整' })
  }
  
  const user = users.get(userId)
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  // 模拟充值（实际对接微信/支付宝）
  user.balance += amount
  
  // 赠送积分
  let bonusPoints = 0
  if (amount >= 100) bonusPoints = Math.floor(amount / 10)
  user.points += bonusPoints
  
  users.set(userId, user)
  
  // 创建订单
  const order = {
    id: 'ORD' + Date.now(),
    userId,
    type: '余额充值',
    amount,
    bonusPoints,
    status: '已完成',
    payment,
    date: new Date().toLocaleString('zh-CN')
  }
  orders.set(order.id, order)
  
  res.json({
    success: true,
    data: {
      orderId: order.id,
      balance: user.balance,
      points: user.points,
      bonusPoints
    }
  })
})

// VIP购买
router.post('/vip/buy', (req, res) => {
  const { userId, package: pkg } = req.body
  
  if (!userId || !pkg) {
    return res.status(400).json({ error: '参数不完整' })
  }
  
  const user = users.get(userId)
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  // VIP套餐
  const vipPackages = {
    'monthly': { name: '月卡', price: 29, days: 30 },
    'quarterly': { name: '季卡', price: 79, days: 90 },
    'yearly': { name: '年卡', price: 299, days: 365 }
  }
  
  const vip = vipPackages[pkg]
  if (!vip) {
    return res.status(400).json({ error: '无效的VIP套餐' })
  }
  
  // 模拟支付
  user.balance -= vip.price
  user.vipLevel = 'VIP'
  user.vipExpire = new Date(Date.now() + vip.days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  users.set(userId, user)
  
  // 创建订单
  const order = {
    id: 'ORD' + Date.now(),
    userId,
    type: `VIP${vip.name}`,
    amount: vip.price,
    status: '已完成',
    payment: '余额支付',
    date: new Date().toLocaleString('zh-CN')
  }
  orders.set(order.id, order)
  
  res.json({
    success: true,
    data: {
      orderId: order.id,
      vipLevel: user.vipLevel,
      vipExpire: user.vipExpire
    }
  })
})

// 积分兑换VIP
router.post('/vip/exchange', (req, res) => {
  const { userId } = req.body
  
  const user = users.get(userId)
  if (!user) {
    return res.status(404).json({ error: '用户不存在' })
  }
  
  // 需要的积分
  const requiredPoints = 2000
  
  if (user.points < requiredPoints) {
    return res.status(400).json({ error: `积分不足，需要${requiredPoints}积分` })
  }
  
  user.points -= requiredPoints
  user.vipLevel = 'VIP'
  user.vipExpire = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  users.set(userId, user)
  
  res.json({
    success: true,
    data: {
      vipLevel: user.vipLevel,
      vipExpire: user.vipExpire,
      points: user.points
    }
  })
})

export default router
