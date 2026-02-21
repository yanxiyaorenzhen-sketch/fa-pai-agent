import { useState } from 'react'

// 模拟报告数据
const mockReports = [
  { id: '1', address: '北京市朝阳区XX小区3室2厅', difficulty: '中等', priceRange: '260-280万', userId: '1', createdAt: '2026-02-19 15:30:00' },
  { id: '2', address: '上海市浦东新区XX花园2室1厅', difficulty: '简单', priceRange: '180-200万', userId: '2', createdAt: '2026-02-19 14:20:00' },
  { id: '3', address: '广州市天河区XX公馆4室2厅', difficulty: '困难', priceRange: '450-500万', userId: '1', createdAt: '2026-02-19 13:15:00' },
  { id: '4', address: '深圳市南山区XX小区3室2厅', difficulty: '中等', priceRange: '320-350万', userId: '4', createdAt: '2026-02-19 11:00:00' },
  { id: '5', address: '杭州市西湖区XX公寓2室1厅', difficulty: '简单', priceRange: '150-170万', userId: '5', createdAt: '2026-02-18 16:45:00' }
]

export default function Reports() {
  const [reports] = useState(mockReports)
  const [search, setSearch] = useState('')
  const [selectedReport, setSelectedReport] = useState(null)

  const filteredReports = reports.filter(r => 
    r.address.includes(search)
  )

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
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">📄 报告管理</h2>
        <input
          type="text"
          placeholder="搜索房源地址..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg w-64"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">报告ID</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">房源地址</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">法拍难度</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">预估价格</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">用户ID</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">生成时间</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredReports.map(report => (
              <tr key={report.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm">{report.id}</td>
                <td className="px-6 py-4 text-sm">{report.address}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(report.difficulty)}`}>
                    {report.difficulty}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">{report.priceRange}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{report.userId}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{report.createdAt}</td>
                <td className="px-6 py-4 text-sm">
                  <button 
                    onClick={() => setSelectedReport(report)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    查看
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-gray-500 text-sm">
        共 {filteredReports.length} 条报告
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold">报告详情</h3>
              <button onClick={() => setSelectedReport(null)} className="text-gray-500">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-gray-500 text-sm">房源地址</label>
                <p className="font-medium">{selectedReport.address}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-500 text-sm">法拍难度</label>
                  <p className={`inline-block px-2 py-1 rounded text-sm ${getDifficultyColor(selectedReport.difficulty)}`}>
                    {selectedReport.difficulty}
                  </p>
                </div>
                <div>
                  <label className="text-gray-500 text-sm">预估价格</label>
                  <p className="font-medium">{selectedReport.priceRange}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-500 text-sm">用户ID</label>
                  <p className="font-medium">{selectedReport.userId}</p>
                </div>
                <div>
                  <label className="text-gray-500 text-sm">生成时间</label>
                  <p className="font-medium">{selectedReport.createdAt}</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex justify-end gap-3">
              <button 
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 border rounded-lg"
              >
                关闭
              </button>
              <button className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                删除报告
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
