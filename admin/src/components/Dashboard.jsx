import { useState, useEffect } from 'react'
import axios from 'axios'

const API = '/api'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalReports: 0,
    todayUsers: 0,
    todayReports: 0,
    pointsBalance: 0,
    rechargeTotal: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 模拟统计数据
    setStats({
      totalUsers: 156,
      totalReports: 423,
      todayUsers: 12,
      todayReports: 38,
      pointsBalance: 28500,
      rechargeTotal: 15680
    })
    setLoading(false)
  }, [])

  const statCards = [
    { label: '总用户数', value: stats.totalUsers, icon: '👥', color: 'blue' },
    { label: '总报告数', value: stats.totalReports, icon: '📄', color: 'green' },
    { label: '今日新增用户', value: stats.todayUsers, icon: '📈', color: 'purple' },
    { label: '今日生成报告', value: stats.todayReports, icon: '📊', color: 'orange' },
    { label: '积分总余额', value: stats.pointsBalance, icon: '💰', color: 'yellow' },
    { label: '充值总收入', value: `¥${stats.rechargeTotal}`, icon: '💵', color: 'red' }
  ]

  const colorMap = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  }

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6">📊 数据概览</h2>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${colorMap[stat.color]} w-14 h-14 rounded-full flex items-center justify-center text-2xl`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold mb-4">📈 最近7天趋势</h3>
        <div className="h-48 flex items-end justify-around gap-2">
          {[65, 78, 52, 89, 72, 95, 88].map((value, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div 
                className="w-12 bg-blue-500 rounded-t-lg transition-all hover:bg-blue-600"
                style={{ height: `${value}%` }}
              ></div>
              <span className="text-xs text-gray-500 mt-2">
                {['周一', '周二', '周三', '周四', '周五', '周六', '周日'][idx]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
