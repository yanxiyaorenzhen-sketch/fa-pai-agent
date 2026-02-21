export default function AnalysisReport({ data, onClose }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case '简单': return 'bg-green-100 text-green-700'
      case '中等': return 'bg-yellow-100 text-yellow-700'
      case '困难': return 'bg-orange-100 text-orange-700'
      case '极难': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-bold">🏠 研判报告</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
            <h3 className="text-lg font-bold mb-3">📊 研判总结</h3>
            <p className="text-sm opacity-90">{data.address}</p>
            <div className="flex items-center gap-4 mt-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(data.difficulty)}`}>
                法拍难度：{data.difficulty}
              </span>
              <span className="text-sm">预计成交价：{data.priceRange}</span>
            </div>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">建议心理价位</p>
              <p className="text-xl font-bold text-blue-600">{data.suggestedPrice}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">银行可贷空间</p>
              <p className="text-xl font-bold text-green-600">{data.loanSpace}</p>
            </div>
          </div>

          {/* Feasibility */}
          <div>
            <h4 className="font-bold mb-3">✅ 交易可行性</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>，过户</span>
                <span className="font-medium">{data.transfer.result} {data.transfer.desc}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>腾退</span>
                <span className="font-medium">{data.vacate.result} {data.vacate.desc}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>贷款</span>
                <span className="font-medium">{data.loan.result} {data.loan.desc}</span>
              </div>
            </div>
          </div>

          {/* Risks */}
          <div>
            <h4 className="font-bold mb-3 text-red-600">⚠️ 风险提示</h4>
            {data.risks.length > 0 ? (
              <div className="space-y-2">
                {data.risks.map((risk, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
                    <span>•</span>
                    <span>{risk.type}：{risk.amount}，{risk.desc}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">未发现重大风险</p>
            )}
          </div>

          {/* Disclaimer */}
          <div className="text-xs text-gray-400 p-3 bg-gray-50 rounded">
            ⚠️ 本报告仅供参考，具体以法院及银行实际规定为准
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4">
          <button 
            onClick={onClose}
            className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  )
}
