const API_BASE = 'http://localhost:3001/api'

// ============ 通用接口 ============

// PDF解析
export async function parsePDF(file) {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch(`${API_BASE}/parse-pdf`, {
    method: 'POST',
    body: formData
  })
  return response.json()
}

// 链接抓取
export async function fetchLink(url) {
  const response = await fetch(`${API_BASE}/fetch-link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  })
  return response.json()
}

// 综合研判
export async function analyze(pdfResult, linkResult) {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pdfResult, linkResult })
  })
  return response.json()
}

// ============ 用户接口 ============

// 发送验证码
export async function sendCode(phone) {
  const response = await fetch(`${API_BASE}/user/send-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone })
  })
  return response.json()
}

// 手机号登录/注册
export async function login(phone, code) {
  const response = await fetch(`${API_BASE}/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, code })
  })
  return response.json()
}

// 密码登录
export async function loginPassword(phone, password) {
  const response = await fetch(`${API_BASE}/user/login-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, password })
  })
  return response.json()
}

// 获取用户信息
export async function getProfile(userId) {
  const response = await fetch(`${API_BASE}/user/profile/${userId}`)
  return response.json()
}

// 更新用户信息
export async function updateProfile(userId, data) {
  const response = await fetch(`${API_BASE}/user/profile/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return response.json()
}

// 获取用户订单
export async function getOrders(userId) {
  const response = await fetch(`${API_BASE}/user/orders/${userId}`)
  return response.json()
}

// 获取用户报告
export async function getReports(userId) {
  const response = await fetch(`${API_BASE}/user/reports/${userId}`)
  return response.json()
}

// 获取积分记录
export async function getPoints(userId) {
  const response = await fetch(`${API_BASE}/user/points/${userId}`)
  return response.json()
}

// 充值
export async function recharge(userId, amount, payment) {
  const response = await fetch(`${API_BASE}/user/recharge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, amount, payment })
  })
  return response.json()
}

// 购买VIP
export async function buyVip(userId, pkg) {
  const response = await fetch(`${API_BASE}/user/vip/buy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, package: pkg })
  })
  return response.json()
}

// 积分兑换VIP
export async function exchangeVip(userId) {
  const response = await fetch(`${API_BASE}/user/vip/exchange`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId })
  })
  return response.json()
}

// ============ 管理员接口 ============

// 管理员登录
export async function adminLogin(username, password) {
  const response = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  return response.json()
}

// 获取统计数据
export async function getAdminStats() {
  const response = await fetch(`${API_BASE}/admin/stats`)
  return response.json()
}

// 获取用户列表
export async function getAdminUsers() {
  const response = await fetch(`${API_BASE}/admin/users`)
  return response.json()
}

// 获取订单列表
export async function getAdminOrders() {
  const response = await fetch(`${API_BASE}/admin/orders`)
  return response.json()
}
