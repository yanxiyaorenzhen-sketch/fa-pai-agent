import { useState } from 'react'
import * as api from '../services/api'

export default function UserCenter({ onClose }) {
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
      // 先发送验证码
      await api.sendCode(phone)
      
      // 登录
      const result = await api.login(phone, code)
      if (result.success) {
        setUser(result.data)
        setActiveTab('home')
      } else {
        setError(result.error || '登录失败')
      }
    } catch (err) {
      setError('登录失败，请重试')
    }
    setLoading(false)
  }

  // 获取用户数据
  const loadUserData = async () => {
    if (!user) return
    
    try {
      const [ordersRes, reportsRes, pointsRes] = await Promise.all([
        api.getOrders(user.id),
        api.getReports(user.id),
        api.getPoints(user.id)
      ])
      
      setUser(prev => ({
        ...prev,
        orders: ordersRes.success ? ordersRes.data : [],
        reports: reportsRes.success ? reportsRes.data : [],
        pointsHistory: pointsRes.success ? pointsRes.data : [],
        totalPoints: pointsRes.success ? pointsRes.total : 0
      }))
    } catch (err) {
      console.error('加载用户数据失败', err)
    }
  }

  // 充值
  const handleRecharge = async (amount) => {
    if (!user) return
    setLoading(true)
    
    try {
      const result = await api.recharge(user.id, amount, '微信支付')
      if (result.success) {
        setUser(prev => ({
          ...prev,
          balance: result.data.balance,
          points: result.data.points
        }))
        alert(`充值成功！赠送${result.data.bonusPoints}积分`)
      }
    } catch (err) {
      alert('充值失败')
    }
    setLoading(false)
  }

  // 购买VIP
  const handleBuyVip = async (pkg) => {
    if (!user) return
    setLoading(true)
    
    try {
      const result = await api.buyVip(user.id, pkg)
      if (result.success) {
        setUser(prev => ({
          ...prev,
          vipLevel: result.data.vipLevel,
          vipExpire: result.data.vipExpire
        }))
        alert('VIP购买成功！')
      }
    } catch (err) {
      alert('购买失败')
    }
    setLoading(false)
  }

  // 未登录显示登录界面
  if (!user && activeTab === 'login') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.7)' }}>
        <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{ background: '#0f1318', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {/* 头部 */}
          <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">登录 / 注册</h2>
              <button onClick={onClose} className="text-white/50 hover:text-white">✕</button>
            </div>
          </div>
          
          {/* 登录表单 */}
          <div className="p-6">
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
                    placeholder="请输入验证码"
                    className="flex-1 px-4 py-3 rounded-lg"
                    style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                  />
                  <button
                    onClick={async () => {
                      if (!phone) return alert('请先输入手机号')
                      await api.sendCode(phone)
                      alert('验证码已发送（模拟：123456）')
                    }}
                    className="px-4 py-2 rounded-lg text-sm"
                    style={{ background: 'rgba(43, 140, 238, 0.2)', color: '#2b8cee', border: '1px solid rgba(43, 140, 238, 0.3)' }}
                  >
                    获取验证码
                  </button>
                </div>
              </div>
              
              {error && <p className="text-red-400 text-sm">{error}</p>}
              
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 rounded-lg font-medium"
                style={{ background: '#2b8cee', color: 'white' }}
              >
                {loading ? '登录中...' : '登录 / 注册'}
              </button>
              
              <p className="text-center text-xs text-white/40">
                登录即表示同意《服务协议》和《隐私政策》
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 已登录显示用户中心
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0, 0, 0, 0.7)' }}>
      <div className="w-full max-w-4xl h-[80vh] rounded-2xl overflow-hidden flex" style={{ background: '#0f1318', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
        {/* 左边 */}
        <div className="w-56 border-r p-4" style={{ borderColor: 'rgba(255, 255, 255, 0.06)' }}>
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl font-bold mb-2" style={{ background: 'linear-gradient(135deg, #2b8cee, #764ba2)', color: 'white' }}>
              {user?.nickname?.[0] || '用户'}
            </div>
            <h3 className="text-white font-medium">{user?.nickname}</h3>
            <p className="text-xs text-white/50">{user?.phone}</p>
            {user?.vipLevel !== '免费' && (
              <span className="inline-block mt-2 px-2 py-1 rounded text-xs" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white' }}>
                {user?.vipLevel} 至 {user?.vipExpire}
              </span>
            )}
          </div>
          
          <nav className="space-y-1">
            {[
              { id: 'home', label: '👤 个人主页', icon: '👤' },
              { id: 'orders', label: '📋 我的订单', icon: '📋' },
              { id: 'reports', label: '📄 我的报告', icon: '📄' },
              { id: 'points', label: '⭐ 积分商城', icon: '⭐' },
              { id: 'vip', label: '💎 VIP会员', icon: '💎' },
              { id: 'recharge', label: '💰 充值中心', icon: '💰' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all"
                style={{
                  background: activeTab === item.id ? 'rgba(43, 140, 238, 0.15)' : 'transparent',
                  color: activeTab === item.id ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)'
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
          
          <button
            onClick={() => { setUser(null); setActiveTab('login') }}
            className="w-full mt-4 py-2 rounded-lg text-sm"
            style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'rgba(255, 255, 255, 0.6)' }}
          >
            退出登录
          </button>
        </div>
        
        {/* 右边内容 */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'home' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">个人主页</h2>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <p className="text-sm text-white/60 mb-1">积分</p>
                  <p className="text-2xl font-bold text-white">{user?.points || 0}</p>
                </div>
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <p className="text-sm text-white/60 mb-1">余额</p>
                  <p className="text-2xl font-bold text-white">¥{user?.balance || 0}</p>
                </div>
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <p className="text-sm text-white/60 mb-1">VIP等级</p>
                  <p className="text-2xl font-bold" style={{ color: '#f59e0b' }}>{user?.vipLevel || '免费'}</p>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">我的订单</h2>
              <div className="space-y-3">
                {(user?.orders || []).length === 0 ? (
                  <p className="text-white/40 text-center py-8">暂无订单</p>
                ) : (
                  (user?.orders || []).map(order => (
                    <div key={order.id} className="p-4 rounded-xl flex items-center gap-4" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                      <div className="flex-1">
                        <p className="text-white font-medium">{order.type}</p>
                        <p className="text-xs text-white/50">{order.date}</p>
                      </div>
                      <span className="text-white font-medium">¥{order.amount}</span>
                      <span className="px-2 py-1 rounded text-xs" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>{order.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'reports' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">我的报告</h2>
              <div className="space-y-3">
                {(user?.reports || []).length === 0 ? (
                  <p className="text-white/40 text-center py-8">暂无报告</p>
                ) : (
                  (user?.reports || []).map(report => (
                    <div key={report.id} className="p-4 rounded-xl flex items-center gap-4" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                      <div className="flex-1">
                        <p className="text-white font-medium">{report.title}</p>
                        <p className="text-xs text-white/50">{report.date}</p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>{report.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          
          {activeTab === 'points' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">积分商城</h2>
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <p className="text-sm text-white/60 mb-1">当前积分</p>
                <p className="text-3xl font-bold text-white">{user?.points || 0}</p>
              </div>
              
              <h3 className="text-white font-medium mb-3">积分兑换</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleBuyVip('monthly')}
                  disabled={loading}
                  className="p-4 rounded-xl text-left"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}
                >
                  <p className="text-white font-medium">VIP月卡</p>
                  <p className="text-xs text-white/50">2000积分</p>
                </button>
                <button
                  className="p-4 rounded-xl text-left opacity-50"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}
                >
                  <p className="text-white font-medium">更多商品</p>
                  <p className="text-xs text-white/50">即将上线</p>
                </button>
              </div>
            </div>
          )}
          
          {activeTab === 'vip' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">VIP会员</h2>
              
              <div className="p-6 rounded-xl mb-6 text-center" style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.2))', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                <p className="text-white/60 mb-2">当前等级</p>
                <p className="text-3xl font-bold" style={{ color: '#f59e0b' }}>{user?.vipLevel || '免费'}</p>
                {user?.vipExpire && <p className="text-sm text-white/50 mt-1">有效期至 {user.vipExpire}</p>}
              </div>
              
              <h3 className="text-white font-medium mb-3">开通VIP</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'monthly', name: '月卡', price: 29, desc: '30天' },
                  { id: 'quarterly', name: '季卡', price: 79, desc: '90天' },
                  { id: 'yearly', name: '年卡', price: 299, desc: '365天' }
                ].map(pkg => (
                  <button
                    key={pkg.id}
                    onClick={() => handleBuyVip(pkg.id)}
                    disabled={loading}
                    className="p-4 rounded-xl text-center transition-all hover:scale-105"
                    style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(245, 158, 11, 0.3)' }}
                  >
                    <p className="text-white font-medium">{pkg.name}</p>
                    <p className="text-2xl font-bold text-white">¥{pkg.price}</p>
                    <p className="text-xs text-white/50">{pkg.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'recharge' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">充值中心</h2>
              
              <div className="p-4 rounded-xl mb-6" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <p className="text-sm text-white/60 mb-1">当前余额</p>
                <p className="text-3xl font-bold text-white">¥{user?.balance || 0}</p>
              </div>
              
              <h3 className="text-white font-medium mb-3">选择金额</h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[10, 30, 50, 100, 200, 500].map(amount => (
                  <button
                    key={amount}
                    onClick={() => handleRecharge(amount)}
                    disabled={loading}
                    className="p-4 rounded-xl"
                    style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                  >
                    <p className="text-2xl font-bold text-white">¥{amount}</p>
                    {amount >= 100 && <p className="text-xs text-green-400">赠送{Math.floor(amount/10)}积分</p>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
