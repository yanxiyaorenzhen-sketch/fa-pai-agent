import pdf from 'pdf-parse'

export async function parsePDF(buffer, filename) {
  try {
    const data = await pdf(buffer)
    const text = data.text
    
    // 提取关键信息
    const result = {
      // 房产地址 - 多种模式匹配
      房产地址: extractPattern(text, /地址[：:]\s*(.+)/) || 
                extractPattern(text, /坐落[：:]\s*(.+)/) ||
                extractPattern(text, /(.{2,6}市.{2,6}区.{5,30}路.{0,20})/) ||
                extractPattern(text, /(.{2,6}市.{2,6}区.{5,30}小区.{0,15})/) ||
                extractPattern(text, /(.{2,6}市.{2,6}区.{5,30}号.+室)/) ||
                '未知地址',
      
      // 权属情况
      权属情况: extractPattern(text, /权属[状况]?[：:]\s*(.+)/) || 
                extractPattern(text, /房屋所有权[：:]\s*(.+)/) ||
                '商品房',
      
      // 查封记录
      查封记录: extractPattern(text, /查封[法院]?[：:]\s*(.+)/) || 
                extractPattern(text, /查封情况[：:]\s*(.+)/) ||
                '无',
      查封法院: extractPattern(text, /查封法院[：:]\s*(.+)/) ||
                extractPattern(text, /执行法院[：:]\s*(.+)/),
      查封时间: extractPattern(text, /查封时间[：:]\s*(.+)/) ||
                extractPattern(text, /查封日期[：:]\s*(.+)/),
      
      // 瑕疵说明
      瑕疵说明: extractPattern(text, /瑕疵[说明]?[：:]\s*(.{10,200})/) || 
                extractPattern(text, /占有[情况]?[：:]\s*(.{10,200})/) ||
                extractPattern(text, /租赁[情况]?[：:]\s*(.{10,200})/) ||
                extractPattern(text, /居住[情况]?[：:]\s*(.{10,200})/) ||
                extractPattern(text, /腾退[情况]?[：:]\s*(.{10,200})/),
      
      // 处置法院
      处置法院: extractPattern(text, /处置法院[：:]\s*(.+)/) ||
                extractPattern(text, /执行法院[：:]\s*(.+)/) ||
                extractPattern(text, /法院[：:]\s*(.+)/),
      
      // 拍卖信息
      拍卖时间: extractPattern(text, /拍卖时间[：:]\s*(.+)/) ||
                extractPattern(text, /开拍时间[：:]\s*(.+)/) ||
                extractPattern(text, /竞价开始时间[：:]\s*(.+)/),
      保证金: extractPrice(text, /保证金[：:]\s*(\d+[万]?)/),
      评估价: extractPrice(text, /评估价[：:]\s*(\d+[万]?)/),
      起拍价: extractPrice(text, /起拍价[：:]\s*(\d+[万]?)/),
      
      // 额外信息
      建筑面积: extractPattern(text, /建筑面积[：:]\s*(\d+\.?\d*\s*㎡?)/) ||
                extractPattern(text, /面积[：:]\s*(\d+\.?\d*\s*㎡?)/),
      房屋结构: extractPattern(text, /结构[：:]\s*(.+)/) ||
                extractPattern(text, /房屋结构[：:]\s*(.+)/),
      规划用途: extractPattern(text, /规划用途[：:]\s*(.+)/) ||
                extractPattern(text, /用途[：:]\s*(.+)/),
      建成年代: extractPattern(text, /建成年代[：:]\s*(.+)/) ||
                extractPattern(text, /建筑年代[：:]\s*(.+)/),
      
      // 原始文本
      原始文本: text.substring(0, 8000)
    }
    
    // 计算风险评分
    result.风险评分 = calculateRiskScore(result)
    
    return result
  } catch (error) {
    console.error('PDF解析错误:', error)
    throw new Error('PDF解析失败: ' + error.message)
  }
}

function extractPattern(text, regex) {
  const match = text.match(regex)
  if (match) {
    // 清理提取的文本
    let result = match[1].trim()
    // 移除多余空白
    result = result.replace(/\s+/g, ' ')
    // 限制长度
    if (result.length > 200) {
      result = result.substring(0, 200) + '...'
    }
    return result
  }
  return null
}

function extractPrice(text, regex) {
  const match = text.match(regex)
  if (match) {
    let num = parseFloat(match[1])
    // 如果没有"万"字，默认单位是元，转为万
    if (!match[1].includes('万')) {
      num = num / 10000
    }
    return Math.round(num * 10) / 10 // 保留一位小数
  }
  return null
}

function calculateRiskScore(result) {
  let score = 100
  
  // 有查封记录
  if (result.查封记录 && result.查封记录 !== '无') {
    score -= 30
    // 多重查封
    if (result.查封记录.includes('多') || result.查封记录.includes('轮')) {
      score -= 20
    }
  }
  
  // 有瑕疵/居住/租赁
  if (result.瑕疵说明) {
    const issues = result.瑕疵说明
    if (issues.includes('住') || issues.includes('居住')) {
      score -= 25
    }
    if (issues.includes('租') || issues.includes('租赁')) {
      score -= 15
    }
    if (issues.includes('拒绝') || issues.includes('拒不')) {
      score -= 30
    }
    if (issues.includes('占用')) {
      score -= 20
    }
  }
  
  // 产权问题
  if (result.权属情况) {
    if (result.权属情况.includes('经济') || result.权属情况.includes('保障')) {
      score -= 15
    }
    if (result.权属情况.includes('集体')) {
      score -= 30
    }
  }
  
  return Math.max(0, score)
}

// 支持的文件类型
export function isSupportedFile(filename) {
  const supported = ['.pdf', '.jpg', '.jpeg', '.png']
  return supported.some(ext => filename.toLowerCase().endsWith(ext))
}
