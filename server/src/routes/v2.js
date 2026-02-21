import express from 'express'
import {
  getHistoricalTransactions,
  AuctionMonitorService,
  AgentService,
  PointsLevelService,
  BatchAnalysisService,
  DataExportService,
  getPremiumServices
} from '../services/v2Services.js'

const router = express.Router()

// 1. 同小区历史成交查询
router.get('/history/:address', async (req, res) => {
  try {
    const { address } = req.params
    const result = await getHistoricalTransactions(decodeURIComponent(address))
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 竞拍监控服务
const monitorService = new AuctionMonitorService()

// 添加竞拍监控
router.post('/monitor/subscribe', async (req, res) => {
  try {
    const { userId, url, callback } = req.body
    const result = await monitorService.subscribe(userId, url, callback)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 移除监控
router.post('/monitor/unsubscribe', async (req, res) => {
  try {
    const { userId, subscriptionId } = req.body
    const result = monitorService.unsubscribe(userId, subscriptionId)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 获取用户监控列表
router.get('/monitor/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const subscriptions = monitorService.getUserSubscriptions(userId)
    res.json({ success: true, data: subscriptions })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 检查竞拍状态
router.get('/monitor/check', async (req, res) => {
  try {
    const { url } = req.query
    const result = await monitorService.checkAuction(url)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 人工预约服务
const agentService = new AgentService()

// 预约人工服务
router.post('/appointment', async (req, res) => {
  try {
    const { userId, type, property, preferredTime, contact } = req.body
    
    if (!userId || !type) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    
    const result = await agentService.bookAppointment(userId, {
      type, property, preferredTime, contact
    })
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 获取用户预约
router.get('/appointment/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const appointments = agentService.getUserAppointments(userId)
    res.json({ success: true, data: appointments })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 取消预约
router.post('/appointment/cancel', async (req, res) => {
  try {
    const { appointmentId } = req.body
    const result = agentService.cancelAppointment(appointmentId)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 积分等级
const levelService = new PointsLevelService()

// 获取用户等级
router.get('/level/:points', async (req, res) => {
  try {
    const { points } = req.params
    const level = levelService.getUserLevel(parseInt(points))
    res.json({ success: true, data: level })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 获取所有等级
router.get('/levels', async (req, res) => {
  try {
    const levels = levelService.getAllLevels()
    res.json({ success: true, data: levels })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 批量分析
const batchService = new BatchAnalysisService()

router.post('/batch/analyze', async (req, res) => {
  try {
    const { urls } = req.body
    
    if (!urls || !Array.isArray(urls)) {
      return res.status(400).json({ success: false, error: '请提供URL列表' })
    }
    
    if (urls.length > 10) {
      return res.status(400).json({ success: false, error: '最多支持10个URL批量分析' })
    }
    
    const result = await batchService.analyzeMultiple(urls)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 数据导出
const exportService = new DataExportService()

router.get('/export/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { format } = req.query
    
    const result = await exportService.exportUserData(userId, format || 'json')
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 增值服务列表
router.get('/premium', async (req, res) => {
  try {
    const services = getPremiumServices()
    res.json({ success: true, data: services })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router
