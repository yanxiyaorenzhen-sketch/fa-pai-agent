import { v4 as uuidv4 } from 'uuid'

// 模拟微信支付（实际需要接入微信支付API）
export class WeChatPayService {
  constructor() {
    this.appId = process.env.WECHAT_APP_ID || 'wx1234567890'
    this.mchId = process.env.WECHAT_MCH_ID || '1234567890'
    this.apiKey = process.env.WECHAT_API_KEY || 'your-api-key'
  }

  // 创建支付订单
  async createOrder(userId, packageInfo) {
    const orderId = `ORDER_${Date.now()}_${uuidv4().substring(0, 8)}`
    
    // 模拟返回支付参数
    const payParams = {
      orderId,
      appId: this.appId,
      timeStamp: Math.floor(Date.now() / 1000).toString(),
      nonceStr: uuidv4().replace(/-/g, '').substring(0, 32),
      package: `prepay_id=wx${Date.now()}prepayid`,
      signType: 'MD5',
      paySign: this.generateSign({
        appId: this.appId,
        timeStamp: Math.floor(Date.now() / 1000).toString(),
        nonceStr: uuidv4().replace(/-/g, '').substring(0, 32),
        package: `prepay_id=wx${Date.now()}prepayid`
      })
    }

    // 保存订单
    await this.saveOrder(orderId, {
      userId,
      packageId: packageInfo.id,
      amount: packageInfo.price,
      status: 'pending',
      createdAt: new Date().toISOString()
    })

    return {
      success: true,
      orderId,
      payParams
    }
  }

  // 支付回调
  async handleCallback(callbackData) {
    // 验证签名
    if (!this.verifySign(callbackData)) {
      return { success: false, error: '签名验证失败' }
    }

    // 更新订单状态
    const orderId = callbackData.out_trade_no
    await this.updateOrder(orderId, {
      status: 'paid',
      transactionId: callbackData.transaction_id,
      paidAt: new Date().toISOString()
    })

    return { success: true }
  }

  // 查询订单状态
  async queryOrder(orderId) {
    return this.getOrder(orderId)
  }

  // 生成签名
  generateSign(params) {
    const sorted = Object.keys(params).sort()
    const signStr = sorted.map(k => `${k}=${params[k]}`).join('&') + `&key=${this.apiKey}`
    return this.md5(signStr).toUpperCase()
  }

  // 验证签名
  verifySign(params) {
    const sign = params.sign
    delete params.sign
    const calculated = this.generateSign(params)
    return sign === calculated
  }

  md5(str) {
    // 简化实现，实际使用 crypto
    return Buffer.from(str).toString('base64')
  }

  // 订单存储（实际使用数据库）
  async saveOrder(orderId, orderData) {
    const orders = await this.getOrders()
    orders[orderId] = orderData
    // 实际保存到数据库
  }

  async getOrder(orderId) {
    // 实际从数据库查询
    return null
  }

  async updateOrder(orderId, updateData) {
    // 实际更新数据库
  }

  async getOrders() {
    return {}
  }
}

// 支付宝服务（可选）
export class AlipayService {
  constructor() {
    this.appId = process.env.ALIPAY_APP_ID || '2021001234567890'
    this.privateKey = process.env.ALIPAY_PRIVATE_KEY || ''
    this.alipayPublicKey = process.env.ALIPAY_PUBLIC_KEY || ''
  }

  // 创建支付订单
  async createOrder(userId, packageInfo) {
    const orderId = `ALI_${Date.now()}_${uuidv4().substring(0, 8)}`
    
    // 返回支付宝支付链接
    const payUrl = `https://openapi.alipay.com/gateway.do?biz_content=${encodeURIComponent(JSON.stringify({
      out_trade_no: orderId,
      total_amount: packageInfo.price,
      subject: `法拍房AI助手-${packageInfo.name}`,
      product_code: 'FAST_INSTANT_TRADE_PAY'
    }))}`

    return {
      success: true,
      orderId,
      payUrl,
      qrCode: `https://qr.alipay.com/${orderId}` // 实际需要生成
    }
  }
}

// 充值套餐配置
export const RECHARGE_PACKAGES = [
  {
    id: 1,
    name: '基础套餐',
    price: 99,
    points: 5000,
    bonusPoints: 1500,  // 额外赠送
    bonusReports: 3,    // 免费报告次数
    description: '适合首次体验用户'
  },
  {
    id: 2,
    name: '进阶套餐',
    price: 199,
    points: 12000,
    bonusPoints: 4000,
    bonusReports: 8,
    description: '适合经常使用用户',
    popular: true
  },
  {
    id: 3,
    name: '豪华套餐',
    price: 399,
    points: 28000,
    bonusPoints: 12000,
    bonusReports: 20,
    description: '适合专业投资用户'
  },
  {
    id: 4,
    name: '企业套餐',
    price: 999,
    points: 80000,
    bonusPoints: 40000,
    bonusReports: 60,
    description: '适合中介/投资公司'
  }
]

// 获取套餐
export function getPackage(packageId) {
  return RECHARGE_PACKAGES.find(p => p.id === packageId)
}

// 获取所有套餐
export function getAllPackages() {
  return RECHARGE_PACKAGES
}
