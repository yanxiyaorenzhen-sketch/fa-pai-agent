// 风险分析服务
export async function analyzeRisk(pdfResult, linkResult) {
  // 基础评分
  let score = 100
  const risks = []
  
  // 1. 查封情况分析
  if (pdfResult.查封记录 && pdfResult.查封记录 !== '无') {
    score -= 30
    risks.push({
      类型: '查封记录',
      说明: pdfResult.查封记录,
      严重程度: '高'
    })
  }
  
  // 2. 瑕疵情况分析
  if (pdfResult.瑕疵说明) {
    if (pdfResult.瑕疵说明.includes('租') || pdfResult.瑕疵说明.includes('住')) {
      score -= 20
      risks.push({
        类型: '居住/租赁',
        说明: pdfResult.瑕疵说明,
        严重程度: '中'
      })
    }
  }
  
  // 3. 产权分析
  const 权属 = pdfResult.权属情况 || '商品房'
  if (权属.includes('经济') || 权属.includes('保障')) {
    score -= 15
    risks.push({
      类型: '产权性质',
      说明: '经济适用房需满5年才能交易',
      严重程度: '中'
    })
  }
  
  // 4. 价格分析
  const 起拍价 = linkResult.起拍价 || 0
  const 评估价 = linkResult.评估价 || 1
  const 溢价率 = (评估价 - 起拍价) / 评估价
  
  if (溢价率 > 0.5) {
    score -= 10
    risks.push({
      类型: '高价风险',
      说明: '起拍价低于评估价50%以上，可能存在溢价风险',
      严重程度: '低'
    })
  }
  
  // 计算难度等级
  let 难度, 难度说明
  if (score >= 80) {
    难度 = '简单'
    难度说明 = '产权清晰，无查封、无租赁、无人住，可正常交易'
  } else if (score >= 60) {
    难度 = '中等'
    难度说明 = '产权清晰，有少量瑕疵但可处理'
  } else if (score >= 40) {
    难度 = '困难'
    难度说明 = '产权复杂、有查封或租赁，需额外处理'
  } else {
    难度 = '极难'
    难度说明 = '存在重大法律风险，建议放弃'
  }
  
  // 判断过户可行性
  let 过户 = { 结论: '✅', 说明: '产权清晰，可正常过户' }
  if (score < 60) {
    过户 = { 结论: '⚠️', 说明: '需先解除查封或其他障碍' }
  }
  if (score < 40) {
    过户 = { 结论: '❌', 说明: '存在法律障碍，无法过户' }
  }
  
  // 判断腾退可行性
  let 腾退 = { 结论: '✅', 说明: '房屋空置，可直接入住' }
  if (pdfResult.瑕疵说明?.includes('住') || pdfResult.瑕疵说明?.includes('租')) {
    腾退 = { 结论: '⚠️', 说明: '需协商腾退，可能需要时间' }
  }
  if (pdfResult.瑕疵说明?.includes('拒绝') || pdfResult.瑕疵说明?.includes('强行')) {
    腾退 = { 结论: '❌', 说明: '有人居住且拒不配合，难以腾退' }
  }
  
  // 判断贷款可行性
  let 贷款 = { 结论: '✅', 说明: '法拍房可正常贷款' }
  if (难度 === '极难') {
    贷款 = { 结论: '❌', 说明: '风险过高，银行可能拒贷' }
  } else if (难度 === '困难') {
    贷款 = { 结论: '⚠️', 说明: '贷款成数可能较低' }
  }
  
  return {
    法拍难度: 难度,
    难度说明,
    风险评分: score,
    过户,
    腾退,
    贷款,
    风险点: risks
  }
}
