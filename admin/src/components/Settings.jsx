import { useState } from 'react'

export default function Settings() {
  const [settings, setSettings] = useState({
    // 积分设置
    freeReportPoints: 500,
    freeTrialEnabled: true,
    
    // 充值套餐
    packages: [
      { id: 1, price: 99, points: 5000, bonusReports: 3 },
      { id: 2, price: 199, points: 12000, bonusReports: 8 },
      { id: 3, price: 399, points: 28000, bonusReports: 20 }
    ],
    
    // 系统设置
    maxFileSize: 20,
    analysisTimeout: 10,
    enableRegistration: true,
    
    // 风险评估
    riskThresholds: {
      easy: 80,
      medium: 60,
      hard: 40
    }
  })

  const handleSave = () => {
    alert('设置已保存！')
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6">⚙️ 系统设置</h2>

      <div className="space-y-6">
        {/* 积分设置 */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4">💰 积分设置</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-gray-700">查看报告消耗积分</label>
              <input
                type="number"
                value={settings.freeReportPoints}
                onChange={(e) => setSettings({...settings, freeReportPoints: parseInt(e.target.value)})}
                className="px-3 py-2 border rounded-lg w-32"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-gray-700">新用户免费机会</label>
              <button
                onClick={() => setSettings({...settings, freeTrialEnabled: !settings.freeTrialEnabled})}
                className={`px-4 py-2 rounded-lg ${settings.freeTrialEnabled ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
              >
                {settings.freeTrialEnabled ? '启用' : '禁用'}
              </button>
            </div>
          </div>
        </div>

        {/* 充值套餐 */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4">🎁 充值套餐</h3>
          <div className="space-y-4">
            {settings.packages.map((pkg, idx) => (
              <div key={pkg.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex-1">
                  <span className="font-medium">套餐 {pkg.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-gray-500">价格:</label>
                  <input
                    type="number"
                    value={pkg.price}
                    onChange={(e) => {
                      const newPackages = [...settings.packages]
                      newPackages[idx].price = parseInt(e.target.value)
                      setSettings({...settings, packages: newPackages})
                    }}
                    className="px-2 py-1 border rounded w-20"
                  />
                  <span>元</span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-gray-500">积分:</label>
                  <input
                    type="number"
                    value={pkg.points}
                    onChange={(e) => {
                      const newPackages = [...settings.packages]
                      newPackages[idx].points = parseInt(e.target.value)
                      setSettings({...settings, packages: newPackages})
                    }}
                    className="px-2 py-1 border rounded w-24"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-gray-500">赠送报告:</label>
                  <input
                    type="number"
                    value={pkg.bonusReports}
                    onChange={(e) => {
                      const newPackages = [...settings.packages]
                      newPackages[idx].bonusReports = parseInt(e.target.value)
                      setSettings({...settings, packages: newPackages})
                    }}
                    className="px-2 py-1 border rounded w-16"
                  />
                  <span>份</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 系统设置 */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-4">🔧 系统设置</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-gray-700">最大上传文件大小 (MB)</label>
              <input
                type="number"
                value={settings.maxFileSize}
                onChange={(e) => setSettings({...settings, maxFileSize: parseInt(e.target.value)})}
                className="px-3 py-2 border rounded-lg w-32"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-gray-700">分析超时时间 (秒)</label>
              <input
                type="number"
                value={settings.analysisTimeout}
                onChange={(e) => setSettings({...settings, analysisTimeout: parseInt(e.target.value)})}
                className="px-3 py-2 border rounded-lg w-32"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-gray-700">允许新用户注册</label>
              <button
                onClick={() => setSettings({...settings, enableRegistration: !settings.enableRegistration})}
                className={`px-4 py-2 rounded-lg ${settings.enableRegistration ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
              >
                {settings.enableRegistration ? '启用' : '禁用'}
              </button>
            </div>
          </div>
        </div>

        {/* 保存按钮 */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  )
}
