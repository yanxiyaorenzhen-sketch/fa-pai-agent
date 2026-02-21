import { useState } from 'react'
import * as api from '../services/api'

export default function AgentCenter({ onClose }) {
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('login')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 登录
  const handleLogin = async () => {
    if (!phone || !code) {
      setError('请输入手机号和验证码')
      return
    }
    setLoading(true)
    setError('')
    
    try {
      await api.sendCode(phone)
      const result = await api.login(phone, code)
      if (result.success) {
        setUser(result.data)
        setActiveTab('dashboard')
      } else {
        setError(result.error || '登录失败')
      }
    } catch (err) {
      setError('登录失败，请重试')
    }
    setLoading(false)
  }

  // 未登录显示登录界面
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0A0E14' }}>
        <div className="w-full max-w-md p-8 rounded-2xl" style={{ background: '#0f1318', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl mb-4" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white' }}>
              💼
            </div>
            <h2 className="text-2xl font-bold text-white">中介中心</h2>
            <p className="text-white/50">团队管理后台</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-white/60 mb-2 block">手机号</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入手机号"
                className="w-full px-4 py-3 rounded-lg"
                style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
              />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">验证码</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="验证码"
                  className="flex-1 px-4 py-3 rounded-lg"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                />
                <button
                  onClick={async () => {
                    if (!phone) return alert('请先输入手机号')
                    await api.sendCode(phone)
                    alert('验证码已发送')
                  }}
                  className="px-4 py-2 rounded-lg"
                  style={{ background: 'rgba(43, 140, 238, 0.2)', color: '#2b8cee' }}
                >
                  获取
                </button>
              </div>
            </div>
            
            {error && <p className="text-red-400 text-sm">{error}</p>}
            
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 rounded-lg font-medium"
              style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white' }}
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 已登录显示中介中心
  return (
    <div className="min-h-screen" style={{ background: '#0A0E14' }}>
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-50" style={{ 
        background: 'rgba(15, 19, 24, 0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button onClick={onClose} className="text-white/60 hover:text-white">← 返回</button>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)' }}>
                <span className="text-white text-sm">💼</span>
              </div>
              <span className="text-xl font-bold text-white">中介中心</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-white/60">{user.nickname}</span>
              <button onClick={() => { setUser(null); setActiveTab('login') }} className="text-sm" style={{ color: '#2b8cee' }}>退出</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* 左边导航 */}
          <div className="w-56">
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: '📊 数据概览', icon: '📊' },
                { id: 'clients', label: '👥 客户管理', icon: '👥' },
                { id: 'team', label: '👨‍💼 团队管理', icon: '👨‍💼' },
                { id: 'commission', label: '💰 佣金管理', icon: '💰' },
                { id: 'orders', label: '📋 订单管理', icon: '📋' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                  style={{
                    background: activeTab === item.id ? 'rgba(43, 140, 238, 0.15)' : 'transparent',
                    color: activeTab === item.id ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)'
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* 右边内容 */}
          <div className="flex-1">
            {activeTab === 'dashboard' && <DashboardTab />}
            {activeTab === 'clients' && <ClientsTab />}
            {activeTab === 'team' && <TeamTab />}
            {activeTab === 'commission' && <CommissionTab />}
            {activeTab === 'orders' && <OrdersTab />}
          </div>
        </div>
      </div>
    </div>
  )
}

// 数据仪表盘
function DashboardTab() {
  const stats = [
    { label: '本月订单', value: '28', icon: '📋', color: '#667eea' },
    { label: '活跃客户', value: '156', icon: '👥', color: '#f093fb' },
    { label: '团队成员', value: '8', icon: '👨‍💼', color: '#22c55e' },
    { label: '本月佣金', value: '¥12,680', icon: '💰', color: '#f59e0b' }
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">📊 数据概览</h2>
      
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="p-5 rounded-xl" style={{ 
            background: 'rgba(255, 255, 255, 0.03)', 
            border: '1px solid rgba(255, 255, 255, 0.06)' 
          }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{stat.label}</span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="p-6 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <h4 className="text-white font-medium mb-4">📈 订单趋势</h4>
          <div className="h-40 flex items-end gap-2">
            {[65, 45, 80, 55, 90, 70, 85].map((h, i) => (
              <div key={i} className="flex-1 rounded-t" style={{ 
                height: `${h}%`, 
                background: 'linear-gradient(to top, #667eea, #764ba2)' 
              }}></div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
            <span>周一</span><span>周二</span><span>周三</span><span>周四</span><span>周五</span><span>周六</span><span>周日</span>
          </div>
        </div>

        <div className="p-6 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <h4 className="text-white font-medium mb-4">🏆 业绩排行</h4>
          <div className="space-y-3">
            {[
              { name: '张经理', orders: 12, amount: '¥8,560' },
              { name: '李顾问', orders: 9, amount: '¥6,320' },
              { name: '王经纪人', orders: 7, amount: '¥4,280' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: i === 0 ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)', color: 'white' }}>
                  {i + 1}
                </span>
                <span className="flex-1 text-white">{item.name}</span>
                <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{item.orders}单</span>
                <span className="text-sm font-medium text-green-400">{item.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 客户管理
function ClientsTab() {
  const clients = [
    { id: 1, name: '王先生', phone: '138****8888', interest: '星河湾小区', budget: '200-300万', status: '跟进中' },
    { id: 2, name: '李女士', phone: '139****9999', interest: '保利花园', budget: '150-200万', status: '已成交' },
    { id: 3, name: '张先生', phone: '137****7777', interest: '万科城', budget: '300-400万', status: '待跟进' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">👥 客户管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ 
          background: 'linear-gradient(135deg, #f093fb, #f5576c)', 
          color: 'white' 
        }}>
          + 添加客户
        </button>
      </div>

      <div className="space-y-3">
        {clients.map(client => (
          <div key={client.id} className="p-4 rounded-xl flex items-center gap-4" style={{ 
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
              style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
              {client.name[0]}
            </div>
            <div className="flex-1">
              <div className="text-white font-medium">{client.name}</div>
              <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{client.phone}</div>
            </div>
            <div className="text-right">
              <div className="text-white text-sm">{client.interest}</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{client.budget}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs ${
              client.status === '已成交' ? 'bg-green-500/20 text-green-400' :
              client.status === '跟进中' ? 'bg-blue-500/20 text-blue-400' :
              'bg-yellow-500/20 text-yellow-400'
            }`}>
              {client.status}
            </span>
            <button className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>编辑</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// 团队管理
function TeamTab() {
  const members = [
    { name: '张经理', role: '店长', phone: '138****8888', performance: '¥28,560', status: '在职' },
    { name: '李顾问', role: '资深顾问', phone: '139****9999', performance: '¥18,320', status: '在职' },
    { name: '王经纪人', role: '经纪人', phone: '137****7777', performance: '¥12,280', status: '在职' },
    { name: '赵经纪人', role: '经纪人', phone: '136****6666', performance: '¥8,560', status: '试用期' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">👨‍💼 团队管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ 
          background: 'linear-gradient(135deg, #f093fb, #f5576c)', 
          color: 'white' 
        }}>
          + 邀请成员
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {members.map((member, i) => (
          <div key={i} className="p-4 rounded-xl" style={{ 
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                {member.name[0]}
              </div>
              <div>
                <div className="text-white font-medium">{member.name}</div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{member.role}</div>
              </div>
              <span className={`ml-auto px-2 py-1 rounded text-xs ${
                member.status === '在职' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {member.status}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{member.phone}</span>
              <span className="text-green-400 font-medium">{member.performance}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// 佣金管理
function CommissionTab() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">💰 佣金管理</h2>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <div className="text-sm mb-2" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>本月佣金</div>
          <div className="text-2xl font-bold text-white">¥12,680</div>
        </div>
        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <div className="text-sm mb-2" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>待结算</div>
          <div className="text-2xl font-bold text-yellow-400">¥3,200</div>
        </div>
        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <div className="text-sm mb-2" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>已提现</div>
          <div className="text-2xl font-bold text-green-400">¥9,480</div>
        </div>
      </div>

      <div className="p-5 rounded-xl" style={{ 
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <h4 className="text-white font-medium mb-4">佣金规则</h4>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>个人成交</span>
            <span className="text-white">佣金抽成 15%</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>团队成交</span>
            <span className="text-white">佣金抽成 8%</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>客户续费</span>
            <span className="text-white">佣金抽成 5%</span>
          </div>
        </div>
        <button className="w-full mt-4 py-2 rounded-lg text-sm" style={{ 
          background: 'linear-gradient(135deg, #f093fb, #f5576c)', 
          color: 'white' 
        }}>
          申请提现
        </button>
      </div>
    </div>
  )
}

// 订单管理
function OrdersTab() {
  const orders = [
    { id: 'ORDER001', client: '王先生', property: '星河湾小区', amount: '¥2,680', status: '已完成', date: '2025-01-15' },
    { id: 'ORDER002', client: '李女士', property: '保利花园', amount: '¥1,980', status: '进行中', date: '2025-01-18' },
    { id: 'ORDER003', client: '张先生', property: '万科城', amount: '¥2,500', status: '待支付', date: '2025-01-20' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">📋 订单管理</h2>
      </div>

      <div className="space-y-3">
        {orders.map(order => (
          <div key={order.id} className="p-4 rounded-xl flex items-center gap-4" style={{ 
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div className="flex-1">
              <div className="text-white font-medium">{order.id}</div>
              <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{order.client} | {order.property}</div>
            </div>
            <div className="text-right">
              <div className="text-white font-medium">{order.amount}</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{order.date}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs ${
              order.status === '已完成' ? 'bg-green-500/20 text-green-400' :
              order.status === '进行中' ? 'bg-blue-500/20 text-blue-400' :
              'bg-yellow-500/20 text-yellow-400'
            }`}>
              {order.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
