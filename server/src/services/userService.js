// 用户服务
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '../data')

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

const USERS_FILE = path.join(DATA_DIR, 'users.json')
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json')
const POINTS_FILE = path.join(DATA_DIR, 'points.json')

// 初始化数据文件
function initDataFile(file, defaultData = []) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2))
  }
  return JSON.parse(fs.readFileSync(file, 'utf-8'))
}

// 用户管理
export class UserService {
  constructor() {
    this.users = initDataFile(USERS_FILE, [])
  }

  // 手机号一键登录（注册）
  login(phone) {
    let user = this.users.find(u => u.phone === phone)
    
    if (!user) {
      // 新用户注册
      user = {
        id: uuidv4(),
        phone,
        createdAt: new Date().toISOString(),
        freeTrialUsed: false,  // 是否使用过免费机会
        points: 0
      }
      this.users.push(user)
      this.save()
    }
    
    return {
      id: user.id,
      phone: this.maskPhone(user.phone),
      createdAt: user.createdAt,
      freeTrialUsed: user.freeTrialUsed,
      points: user.points
    }
  }

  // 获取用户信息
  getUser(userId) {
    const user = this.users.find(u => u.id === userId)
    if (!user) return null
    
    return {
      id: user.id,
      phone: this.maskPhone(user.phone),
      createdAt: user.createdAt,
      freeTrialUsed: user.freeTrialUsed,
      points: user.points
    }
  }

  // 赠送免费机会
  giveFreeTrial(userId) {
    const user = this.users.find(u => u.id === userId)
    if (!user || user.freeTrialUsed) return false
    
    user.freeTrialUsed = true
    this.save()
    return true
  }

  // 消耗积分
  deductPoints(userId, amount) {
    const user = this.users.find(u => u.id === userId)
    if (!user) return { success: false, error: '用户不存在' }
    
    if (user.points < amount) {
      return { success: false, error: '积分不足', points: user.points }
    }
    
    user.points -= amount
    this.save()
    return { success: true, points: user.points }
  }

  // 充值积分
  addPoints(userId, amount) {
    const user = this.users.find(u => u.id === userId)
    if (!user) return { success: false, error: '用户不存在' }
    
    user.points += amount
    this.save()
    return { success: true, points: user.points }
  }

  // 获取积分记录
  getPointRecords(userId) {
    const records = initDataFile(POINTS_FILE, [])
    return records
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  // 添加积分记录
  addPointRecord(userId, type, amount, description) {
    const records = initDataFile(POINTS_FILE, [])
    records.push({
      id: uuidv4(),
      userId,
      type, // 'recharge' | 'consume' | 'bonus'
      amount,
      description,
      createdAt: new Date().toISOString()
    })
    fs.writeFileSync(POINTS_FILE, JSON.stringify(records, null, 2))
  }

  // 获取充值套餐
  getRechargePackages() {
    return [
      { id: 1, price: 99, points: 5000, bonusReports: 3 },
      { id: 2, price: 199, points: 12000, bonusReports: 8 },
      { id: 3, price: 399, points: 28000, bonusReports: 20 }
    ]
  }

  maskPhone(phone) {
    return phone.substring(0, 3) + '****' + phone.substring(7)
  }

  save() {
    fs.writeFileSync(USERS_FILE, JSON.stringify(this.users, null, 2))
  }
}

// 报告服务
export class ReportService {
  constructor() {
    this.reports = initDataFile(REPORTS_FILE, [])
  }

  // 保存报告
  saveReport(userId, reportData) {
    const report = {
      id: uuidv4(),
      userId,
      ...reportData,
      createdAt: new Date().toISOString()
    }
    this.reports.push(report)
    this.save()
    return report
  }

  // 获取用户报告列表
  getUserReports(userId) {
    return this.reports
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(r => ({
        id: r.id,
        address: r.address,
        difficulty: r.difficulty,
        priceRange: r.priceRange,
        createdAt: r.createdAt
      }))
  }

  // 获取报告详情
  getReport(reportId) {
    return this.reports.find(r => r.id === reportId)
  }

  save() {
    fs.writeFileSync(REPORTS_FILE, JSON.stringify(this.reports, null, 2))
  }
}
