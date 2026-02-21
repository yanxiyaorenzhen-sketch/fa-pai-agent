import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { parsePDF } from './services/pdfParser.js'
import { fetchAuctionLink } from './services/linkScraper.js'
import { analyzeRisk } from './services/riskAnalyzer.js'
import { estimateValue } from './services/valueEstimator.js'
import { calculateBidding } from './services/biddingCalculator.js'
import { calculateTax } from './services/taxCalculator.js'
import userRoutes from './routes/user.js'
import adminRoutes from './routes/admin.js'
import v2Routes from './routes/v2.js'
import adminManageRoutes from './routes/adminManage.js'
import aiAgentRoutes from './routes/aiAgent.js'
import aiModelRoutes from './routes/aiModel.js'
import dataSourceRoutes from './routes/dataSource.js'

const app = express()
const PORT = 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use('/api/user', userRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/v2', v2Routes)
app.use('/api/admin-manage', adminManageRoutes)
app.use('/api/ai-agent', aiAgentRoutes)
app.use('/api/ai-model', aiModelRoutes)
app.use('/api/data-source', dataSourceRoutes)

// File upload config
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
})

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// PDF上传解析
app.post('/api/parse-pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请上传PDF文件' })
    }
    
    const result = await parsePDF(req.file.buffer, req.file.originalname)
    res.json({ success: true, data: result })
  } catch (error) {
    console.error('PDF解析错误:', error)
    res.status(500).json({ error: 'PDF解析失败' })
  }
})

// 链接抓取
app.post('/api/fetch-link', async (req, res) => {
  try {
    const { url } = req.body
    
    if (!url) {
      return res.status(400).json({ error: '请提供法拍链接' })
    }
    
    // 验证链接是否合法
    if (!url.includes('taobao.com') && !url.includes('alipai.com') && !url.includes('sf.taobao.com')) {
      return res.status(400).json({ error: '仅支持阿里/淘宝法拍链接' })
    }
    
    const result = await fetchAuctionLink(url)
    res.json({ success: true, data: result })
  } catch (error) {
    console.error('链接抓取错误:', error)
    res.status(500).json({ error: '链接抓取失败' })
  }
})

// 综合研判
app.post('/api/analyze', async (req, res) => {
  try {
    const { pdfResult, linkResult } = req.body
    
    if (!pdfResult || !linkResult) {
      return res.status(400).json({ error: '缺少必要数据' })
    }
    
    // 1. 风险研判
    const riskResult = await analyzeRisk(pdfResult, linkResult)
    
    // 2. 估值测算
    const valueResult = await estimateValue(pdfResult, linkResult, riskResult)
    
    // 3. 竞拍辅助
    const biddingResult = await calculateBidding(valueResult, riskResult)
    
    // 4. 税费测算
    const taxResult = await calculateTax(valueResult)
    
    // 汇总结果
    const report = {
      // 房源信息
      address: linkResult.房源地址 || pdfResult.房产地址 || '未知',
      court: pdfResult.处置法院 || linkResult.处置法院 || '未知',
      startPrice: linkResult.起拍价 || pdfResult.起拍价 || 0,
      evalPrice: linkResult.评估价 || pdfResult.评估价 || 0,
      
      // 风险研判
      difficulty: riskResult.法拍难度,
      difficultyDesc: riskResult.难度说明,
      transfer: riskResult.过户,
      vacate: riskResult.腾退,
      loan: riskResult.贷款,
      risks: riskResult.风险点,
      
      // 估值
      priceRange: valueResult.预计成交价区间,
      suggestedPrice: valueResult.建议心理价位,
      bankValue: valueResult.银行估值,
      loanSpace: valueResult.可贷款空间,
      downPayment: valueResult.首付预算,
      
      // 竞拍
      biddingStrategy: biddingResult.出价策略,
      riskReserve: biddingResult.风险预留金,
      
      // 税费
      taxDetails: taxResult.税费明细,
      totalTax: taxResult.税费合计,
      
      // 报告生成时间
      generatedAt: new Date().toISOString()
    }
    
    res.json({ success: true, data: report })
  } catch (error) {
    console.error('综合研判错误:', error)
    res.status(500).json({ error: '研判分析失败' })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 法拍房AI服务已启动: http://localhost:${PORT}`)
})
