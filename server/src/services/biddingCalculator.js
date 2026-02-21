// 竞拍策略服务
export async function calculateBidding(valueResult, riskResult) {
  // 从估值结果提取价格
  const 价格Match = valueResult.建议心理价位.match(/(\d+)/)
  const 建议价格 = 价格Match ? parseInt(价格Match[1]) : 250
  
  const 价格区间Match = valueResult.预计成交价区间.最高.match(/(\d+)/)
  const 最高价 = 价格区间Match ? parseInt(价格区间Match[1]) : 280
  
  // 风险预留金
  let 风险预留金
  switch (riskResult.法拍难度) {
    case '简单':
      风险预留金 = 5
      break
    case '中等':
      风险预留金 = 10
      break
    case '困难':
      风险预留金 = 20
      break
    case '极难':
      风险预留金 = 30
      break
    default:
      风险预留金 = 10
  }
  
  // 首次出价建议（评估价的70-80%）
  const 评估价Match = valueResult.银行估值.match(/(\d+)/)
  const 评估价 = 评估价Match ? parseInt(评估价Match[1]) : 300
  const 首次出价 = Math.round(评估价 * 0.75)
  
  return {
    建议心理价位: `${建议价格}万`,
    出价策略: {
      首次出价: `建议在${首次出价}万开始（评估价${评估价}万的75%）`,
      加价幅度: '每次加价1-5万，根据竞拍激烈程度调整',
      截止前策略: '最后5分钟是关键，观察对手出价规律决定是否加价',
      止损提示: `最高不超过${最高价 + 风险预留金}万`
    },
    风险预留金: `${风险预留金}万`,
    注意事项: [
      '法拍房溢价通常低于市场价，但热门房源可能溢价较高',
      '预留资金处理未知费用（物业费、水电费、税费等）',
      '注意拍卖规则，了解是否有优先购买权',
      '设置心理价位，理性竞拍，避免冲动加价'
    ]
  }
}
