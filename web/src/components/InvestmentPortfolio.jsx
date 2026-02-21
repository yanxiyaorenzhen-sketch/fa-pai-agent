import { useState } from 'react'

export default function InvestmentPortfolio({ onClose }) {
  const [activeTab, setActiveTab] = useState('favorites')

  // 模拟收藏房源数据
  const favorites = [
    {
      id: 1,
      title: '陆家嘴金融中心 2201室',
      price: '¥12.4M',
      location: '上海市 静安区',
      risk: '低风险',
      return: '+32.4%',
      addedDate: '2025-01-18',
      status: '关注中'
    },
    {
      id: 2,
      title: '滨江花园别墅 12号',
      price: '¥8.1M',
      location: '上海市 浦东新区',
      risk: '中风险',
      return: '+18.2%',
      addedDate: '2025-01-15',
      status: '已报名'
    },
    {
      id: 3,
      title: '世纪公园景观 14C单元',
      price: '¥5.2M',
      location: '上海市 黄浦区',
      risk: '低风险',
      return: '+24.5%',
      addedDate: '2025-01-10',
      status: '已出价'
    }
  ]

  // 模拟已购房源
  const purchased = [
    {
      id: 1,
      title: '徐汇公馆 1801室',
      price: '¥6.8M',
      location: '上海市 徐汇区',
      purchasePrice: '¥6.2M',
      date: '2024-12-15',
      status: '已完成'
    }
  ]

  // 模拟出价记录
  const bids = [
    {
      id: 1,
      title: '世纪公园景观 14C单元',
      myBid: '¥5.0M',
      currentPrice: '¥5.2M',
      status: '领先',
      time: '2025-01-20 14:30'
    },
    {
      id: 2,
      title: '保利花园 501室',
      myBid: '¥2.8M',
      currentPrice: '¥3.0M',
      status: '落后',
      time: '2025-01-19 10:15'
    }
  ]

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: '#0A0E14' }}>
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-50" style={{ 
        background: 'rgba(15, 19, 24, 0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              {onClose && (
                <button onClick={onClose} className="text-white/60 hover:text-white">← 返回</button>
              )}
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2b8cee' }}>
                <span className="text-white text-sm">📁</span>
              </div>
              <span className="text-xl font-bold text-white">投资组合</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>资产总值: <span className="text-white font-bold">¥25.4M</span></span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 标签切换 */}
        <div className="flex gap-4 mb-8">
          {[
            { id: 'favorites', label: '⭐ 关注的房源', count: 3 },
            { id: 'purchased', label: '🏠 已购房源', count: 1 },
            { id: 'bids', label: '🎯 出价记录', count: 2 }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 rounded-lg text-sm transition-all"
              style={{
                background: activeTab === tab.id ? '#2b8cee' : 'rgba(255, 255, 255, 0.05)',
                color: activeTab === tab.id ? 'white' : 'rgba(255, 255, 255, 0.6)'
              }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* 关注房源 */}
        {activeTab === 'favorites' && (
          <div className="space-y-4">
            {favorites.map(item => (
              <div key={item.id} className="p-5 rounded-xl" style={{ 
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}>
                <div className="flex items-start gap-4">
                  <div className="w-24 h-16 rounded-lg bg-gray-700 flex items-center justify-center">🏠</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-white font-medium">{item.title}</h3>
                        <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{item.location}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        item.status === '已出价' ? 'bg-blue-500/20 text-blue-400' :
                        item.status === '已报名' ? 'bg-green-500/20 text-green-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>起拍价</p>
                        <p className="text-white font-bold">{item.price}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>预估收益</p>
                        <p className="text-green-400 font-bold">{item.return}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>风险</p>
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          item.risk === '低风险' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {item.risk}
                        </span>
                      </div>
                      <div className="ml-auto">
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>关注于</p>
                        <p className="text-white/60 text-sm">{item.addedDate}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 已购房源 */}
        {activeTab === 'purchased' && (
          <div className="space-y-4">
            {purchased.map(item => (
              <div key={item.id} className="p-5 rounded-xl" style={{ 
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}>
                <div className="flex items-start gap-4">
                  <div className="w-24 h-16 rounded-lg bg-gray-700 flex items-center justify-center">🏠</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-white font-medium">{item.title}</h3>
                        <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{item.location}</p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400">
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>购入价格</p>
                        <p className="text-white font-bold">{item.purchasePrice}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>评估价</p>
                        <p className="text-white">{item.price}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>成交日期</p>
                        <p className="text-white">{item.date}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 出价记录 */}
        {activeTab === 'bids' && (
          <div className="space-y-4">
            {bids.map(item => (
              <div key={item.id} className="p-5 rounded-xl" style={{ 
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-white font-medium">{item.title}</h3>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>{item.time}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    item.status === '领先' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>我的出价</p>
                    <p className="text-white font-bold">{item.myBid}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>当前价</p>
                    <p className="text-white">{item.currentPrice}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
