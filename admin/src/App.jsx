import { useState } from 'react'

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')

  const tabs = [
    { id: 'overview', label: '📊 数据概览', icon: '📊' },
    { id: 'users', label: '👥 用户管理', icon: '👥' },
    { id: 'orders', label: '📋 订单管理', icon: '📋' },
    { id: 'reports', label: '📄 报告管理', icon: '📄' },
    { id: 'agents', label: '🏢 中介管理', icon: '🏢' },
    { id: 'ai-agents', label: '🤖 AI智能体', icon: '🤖' },
    { id: 'admin-level', label: '🔑 管理员分级', icon: '🔑' },
    { id: 'ai-model', label: '🔌 API大模型', icon: '🔌' },
    { id: 'data-source', label: '📁 数据来源', icon: '📁' },
    { id: 'system', label: '⚙️ 系统设置', icon: '⚙️' }
  ]

  return (
    <div className="flex h-screen" style={{
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      minHeight: '100vh'
    }}>
      {/* 左边导航 */}
      <div className="w-56 flex flex-col" style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div className="p-5 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <h1 className="text-lg font-bold text-white">⚙️ 管理后台</h1>
          <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>法拍房AI运营中心</p>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all hover:scale-[1.02]"
              style={{
                background: activeTab === tab.id 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                  : 'rgba(255, 255, 255, 0.05)',
                color: 'white'
              }}
            >
              <span>{tab.icon}</span>
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white' }}>
              A
            </div>
            <div>
              <div className="text-white text-sm">管理员</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>超级管理员</div>
            </div>
          </div>
        </div>
      </div>

      {/* 右边内容 */}
      <div className="flex-1 overflow-y-auto p-8">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'orders' && <OrdersTab />}
        {activeTab === 'reports' && <ReportsTab />}
        {activeTab === 'agents' && <AgentsTab />}
        {activeTab === 'ai-agents' && <AIAgentsTab />}
        {activeTab === 'admin-level' && <AdminLevelTab />}
        {activeTab === 'ai-model' && <AIModelTab />}
        {activeTab === 'data-source' && <DataSourceTab />}
        {activeTab === 'system' && <SystemTab />}
      </div>
    </div>
  )
}

// 数据概览
function OverviewTab() {
  const stats = [
    { label: '总用户数', value: '1,286', change: '+12%', icon: '👥', color: '#667eea' },
    { label: '今日新增', value: '28', change: '+5%', icon: '🆕', color: '#22c55e' },
    { label: '总订单数', value: '3,856', change: '+8%', icon: '📋', color: '#f093fb' },
    { label: '总收入', value: '¥128,680', change: '+15%', icon: '💰', color: '#f59e0b' }
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">📊 数据概览</h2>
      
      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="p-5 rounded-xl" style={{ 
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-xs px-2 py-1 rounded-full" style={{ background: `${stat.color}20`, color: stat.color }}>
                {stat.change}
              </span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
            <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-2 gap-6">
        <div className="p-6 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-lg font-bold text-white mb-4">📈 用户增长趋势</h3>
          <div className="h-48 flex items-end gap-3">
            {[40, 65, 45, 80, 55, 90, 70, 85, 75, 95, 88, 100].map((h, i) => (
              <div key={i} className="flex-1 rounded-t" style={{ 
                height: `${h}%`, 
                background: 'linear-gradient(to top, #667eea, #764ba2)' 
              }}></div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
            <span>1月</span><span>2月</span><span>3月</span><span>4月</span><span>5月</span><span>6月</span>
            <span>7月</span><span>8月</span><span>9月</span><span>10月</span><span>11月</span><span>12月</span>
          </div>
        </div>

        <div className="p-6 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-lg font-bold text-white mb-4">💰 收入分布</h3>
          <div className="space-y-4">
            {[
              { label: 'AI分析付费', value: '45%', amount: '¥57,906', color: '#667eea' },
              { label: 'VIP会员', value: '30%', amount: '¥38,604', color: '#f093fb' },
              { label: '人工服务', value: '15%', amount: '¥19,302', color: '#22c55e' },
              { label: '其他', value: '10%', amount: '¥12,868', color: '#f59e0b' }
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>{item.label}</span>
                  <span className="text-white">{item.amount}</span>
                </div>
                <div className="h-2 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.1)' }}>
                  <div className="h-full rounded-full" style={{ width: item.value, background: item.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 用户管理
function UsersTab() {
  const users = [
    { id: 1, nickname: '王先生', phone: '138****8888', points: 8500, vip: 'VIP', status: '正常', registerTime: '2024-06-15' },
    { id: 2, nickname: '李女士', phone: '139****9999', points: 3200, vip: '会员', status: '正常', registerTime: '2024-08-20' },
    { id: 3, nickname: '张先生', phone: '137****7777', points: 500, vip: '-', status: '冻结', registerTime: '2024-10-05' },
    { id: 4, nickname: '赵女士', phone: '136****6666', points: 15000, vip: 'SVIP', status: '正常', registerTime: '2024-05-10' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">👥 用户管理</h2>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="搜索用户..." 
            className="px-4 py-2 rounded-lg text-sm"
            style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
          />
          <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#667eea', color: 'white' }}>
            + 添加用户
          </button>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>用户</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>手机号</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>积分</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>会员等级</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>状态</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>注册时间</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                      {user.nickname[0]}
                    </div>
                    <span className="text-white">{user.nickname}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-white">{user.phone}</td>
                <td className="px-4 py-3 text-white">{user.points}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded text-xs" style={{ 
                    background: user.vip === 'SVIP' ? '#f59e0b20' : user.vip === 'VIP' ? '#667eea20' : 'rgba(255, 255, 255, 0.1)',
                    color: user.vip === 'SVIP' ? '#f59e0b' : user.vip === 'VIP' ? '#667eea' : 'rgba(255, 255, 255, 0.6)'
                  }}>
                    {user.vip}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${user.status === '正常' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-white">{user.registerTime}</td>
                <td className="px-4 py-3">
                  <button className="text-sm mr-3" style={{ color: '#667eea' }}>编辑</button>
                  <button className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>详情</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// 订单管理
function OrdersTab() {
  const orders = [
    { id: 'ORD001', user: '王先生', type: 'AI分析', amount: '¥99', status: '已完成', payment: '微信', date: '2025-01-20 14:30' },
    { id: 'ORD002', user: '李女士', type: 'VIP月卡', amount: '¥29', status: '已完成', payment: '支付宝', date: '2025-01-20 13:15' },
    { id: 'ORD003', user: '张先生', type: '人工咨询', amount: '¥299', status: '进行中', payment: '微信', date: '2025-01-20 11:20' },
    { id: 'ORD004', user: '赵女士', type: '批量分析', amount: '¥499', status: '待支付', payment: '-', date: '2025-01-20 10:00' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">📋 订单管理</h2>
        <div className="flex gap-3">
          <select className="px-4 py-2 rounded-lg text-sm" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <option>全部订单</option>
            <option>已完成</option>
            <option>进行中</option>
            <option>待支付</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>订单号</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>用户</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>类型</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>金额</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>支付方式</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>状态</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>时间</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                <td className="px-4 py-3 text-white">{order.id}</td>
                <td className="px-4 py-3 text-white">{order.user}</td>
                <td className="px-4 py-3 text-white">{order.type}</td>
                <td className="px-4 py-3 text-white">{order.amount}</td>
                <td className="px-4 py-3 text-white">{order.payment}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    order.status === '已完成' ? 'bg-green-500/20 text-green-400' :
                    order.status === '进行中' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-white">{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// 报告管理
function ReportsTab() {
  const reports = [
    { id: 1, title: '星河湾小区法拍房分析', user: '王先生', status: '已完成', date: '2025-01-20 14:30' },
    { id: 2, title: '保利花园尽调报告', user: '李女士', status: '进行中', date: '2025-01-20 13:15' },
    { id: 3, title: '万科城风险评估', user: '张先生', status: '已完成', date: '2025-01-20 11:20' }
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">📄 报告管理</h2>
      
      <div className="space-y-3">
        {reports.map(report => (
          <div key={report.id} className="p-4 rounded-xl flex items-center gap-4" style={{ 
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
              style={{ background: 'rgba(102, 126, 234, 0.2)', color: '#667eea' }}>
              📄
            </div>
            <div className="flex-1">
              <div className="text-white font-medium">{report.title}</div>
              <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{report.user} | {report.date}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs ${
              report.status === '已完成' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
            }`}>
              {report.status}
            </span>
            <button className="px-3 py-1 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>
              查看
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// 中介管理
function AgentsTab() {
  const agents = [
    { id: 1, name: '张经理', company: 'XX房产', teamSize: 8, performance: '¥128,560', status: '正常' },
    { id: 2, name: '李总监', company: 'YY中介', teamSize: 5, performance: '¥86,320', status: '正常' },
    { id: 3, name: '王店长', company: 'ZZ置业', teamSize: 12, performance: '¥156,780', status: '待审核' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">🏢 中介/团队管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#f093fb', color: 'white' }}>
          + 开通中介账号
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {agents.map(agent => (
          <div key={agent.id} className="p-5 rounded-xl" style={{ 
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white' }}>
                {agent.name[0]}
              </div>
              <div>
                <div className="text-white font-medium">{agent.name}</div>
                <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{agent.company}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>团队人数</div>
                <div className="text-white">{agent.teamSize}人</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>业绩</div>
                <div className="text-green-400">{agent.performance}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>
                管理
              </button>
              <span className={`px-3 py-2 rounded-lg text-xs ${agent.status === '正常' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                {agent.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// 系统设置
function SystemTab() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">⚙️ 系统设置</h2>
      
      <div className="space-y-4 max-w-2xl">
        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-white font-medium mb-4">基础设置</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>系统名称</span>
              <input 
                type="text" 
                defaultValue="法拍房AI智能体" 
                className="px-3 py-2 rounded-lg text-sm w-48"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>客服电话</span>
              <input 
                type="text" 
                defaultValue="400-888-8888" 
                className="px-3 py-2 rounded-lg text-sm w-48"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-white font-medium mb-4">支付设置</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>微信支付</span>
              <button className="px-4 py-2 rounded-lg text-sm bg-green-500 text-white">已开启</button>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>支付宝</span>
              <button className="px-4 py-2 rounded-lg text-sm bg-green-500 text-white">已开启</button>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl" style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-white font-medium mb-4">价格设置</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>AI分析价格</span>
              <input 
                type="text" 
                defaultValue="¥99/次" 
                className="px-3 py-2 rounded-lg text-sm w-32"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>VIP月卡</span>
              <input 
                type="text" 
                defaultValue="¥29/月" 
                className="px-3 py-2 rounded-lg text-sm w-32"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
              />
            </div>
          </div>
        </div>

        <button className="px-6 py-3 rounded-lg font-medium" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
          保存设置
        </button>
      </div>
    </div>
  )
}

// AI智能体管理
function AIAgentsTab() {
  const agents = [
    { id: 1, name: '主智能体', role: 'main-agent', model: 'gpt-4', status: 'active', calls: 8560, success: 98.5 },
    { id: 2, name: 'PDF解析助手', role: 'pdf-parser', model: 'gpt-4o', status: 'active', calls: 5230, success: 99.2 },
    { id: 3, name: '链接解析助手', role: 'link-parser', model: 'gpt-4o', status: 'active', calls: 4890, success: 97.8 },
    { id: 4, name: '风险评估专家', role: 'risk-evaluator', model: 'gpt-4', status: 'active', calls: 4120, success: 96.5 },
    { id: 5, name: '估值分析师', role: 'value-estimator', model: 'gpt-4', status: 'active', calls: 3980, success: 97.2 },
    { id: 6, name: '竞拍策略师', role: 'bidding-assistant', model: 'gpt-4', status: 'active', calls: 3650, success: 98.1 },
    { id: 7, name: '税费计算师', role: 'tax-calculator', model: 'gpt-4o', status: 'active', calls: 2890, success: 99.5 }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">🤖 AI智能体管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#667eea', color: 'white' }}>
          + 添加智能体
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {agents.map(agent => (
          <div key={agent.id} className="p-5 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-white font-bold">{agent.name}</h3>
                <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{agent.role}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs ${agent.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                {agent.status === 'active' ? '运行中' : '已停止'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm mb-4">
              <div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>模型</div>
                <div className="text-white">{agent.model}</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>调用次数</div>
                <div className="text-white">{agent.calls.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>成功率</div>
                <div className="text-green-400">{agent.success}%</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>配置</button>
              <button className="flex-1 py-2 rounded-lg text-xs" style={{ background: 'rgba(102, 126, 234, 0.2)', color: '#667eea' }}>训练</button>
              <button className="flex-1 py-2 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>日志</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// 管理员分级
function AdminLevelTab() {
  const admins = [
    { id: 1, name: 'superadmin', nickname: '超级管理员', level: 'super', levelName: '超级管理员', perms: '全部权限', status: '正常', lastLogin: '2025-01-20 10:30' },
    { id: 2, name: 'admin01', nickname: '运营经理', level: 'ops', levelName: '运营管理员', perms: '用户/订单/报告/中介', status: '正常', lastLogin: '2025-01-19 16:45' },
    { id: 3, name: 'finance01', nickname: '财务主管', level: 'finance', levelName: '财务管理员', perms: '订单/财务', status: '正常', lastLogin: '2025-01-18 09:20' },
    { id: 4, name: 'support01', nickname: '客服专员', level: 'support', levelName: '客服管理员', perms: '用户/报告', status: '正常', lastLogin: '2025-01-20 11:00' }
  ]

  const levels = [
    { level: 'super', name: '超级管理员', desc: '拥有所有权限' },
    { level: 'ops', name: '运营管理员', desc: '运营相关管理' },
    { level: 'finance', name: '财务管理员', desc: '财务和订单管理' },
    { level: 'support', name: '客服管理员', desc: '用户和报告管理' }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">🔑 管理员分级管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#667eea', color: 'white' }}>
          + 添加管理员
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {levels.map(l => (
          <div key={l.level} className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="text-lg font-bold text-white mb-1">{l.name}</div>
            <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{l.desc}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>用户名</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>昵称</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>等级</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>权限</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>状态</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>最后登录</th>
              <th className="px-4 py-3 text-left text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {admins.map(admin => (
              <tr key={admin.id} className="border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                <td className="px-4 py-3 text-white">{admin.name}</td>
                <td className="px-4 py-3 text-white">{admin.nickname}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded text-xs" style={{ background: '#667eea20', color: '#667eea' }}>{admin.levelName}</span>
                </td>
                <td className="px-4 py-3 text-white">{admin.perms}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400">{admin.status}</span>
                </td>
                <td className="px-4 py-3 text-white">{admin.lastLogin}</td>
                <td className="px-4 py-3">
                  <button className="text-sm mr-3" style={{ color: '#667eea' }}>编辑</button>
                  <button className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// API大模型
function AIModelTab() {
  const models = [
    { id: 1, name: 'OpenAI GPT-4', provider: 'OpenAI', model: 'gpt-4', status: 'active', usage: 45600, limit: 100000, priority: 1 },
    { id: 2, name: 'OpenAI GPT-4o', provider: 'OpenAI', model: 'gpt-4o', status: 'active', usage: 32100, limit: 100000, priority: 2 },
    { id: 3, name: 'Claude 3.5 Sonnet', provider: 'Anthropic', model: 'claude-3-5-sonnet', status: 'active', usage: 12500, limit: 50000, priority: 3 },
    { id: 4, name: 'MiniMax M2.5', provider: 'MiniMax', model: 'MiniMax-M2.5', status: 'inactive', usage: 0, limit: 100000, priority: 4 },
    { id: 5, name: 'DeepSeek Chat', provider: 'DeepSeek', model: 'deepseek-chat', status: 'inactive', usage: 0, limit: 100000, priority: 5 }
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">🔌 API大模型配置</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#667eea', color: 'white' }}>
          + 添加API
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">92,100</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>本月调用量</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">3</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>活跃API</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">98.2%</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>成功率</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">¥1,256</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>本月费用</div>
        </div>
      </div>

      <div className="space-y-3">
        {models.map(m => (
          <div key={m.id} className="p-4 rounded-xl flex items-center gap-4" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl" style={{ background: '#667eea20' }}>🤖</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-white font-bold">{m.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: '#667eea20', color: '#667eea' }}>优先级 {m.priority}</span>
              </div>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{m.provider} | {m.model}</p>
            </div>
            <div className="w-48">
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>使用量</span>
                <span className="text-white">{m.usage.toLocaleString()} / {m.limit.toLocaleString()}</span>
              </div>
              <div className="h-2 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.1)' }}>
                <div className="h-full rounded-full" style={{ width: `${(m.usage / m.limit) * 100}%`, background: '#667eea' }}></div>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs ${m.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
              {m.status === 'active' ? '启用' : '停用'}
            </span>
            <button className="px-3 py-1 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>配置</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// 数据来源
function DataSourceTab() {
  const sources = [
    { id: 1, name: '阿里拍卖', type: 'auction', provider: '阿里巴巴', records: 125680, today: 156, status: 'active', reliability: 98.5 },
    { id: 2, name: '京东拍卖', type: 'auction', provider: '京东', records: 89650, today: 89, status: 'active', reliability: 97.8 },
    { id: 3, name: '人民法院诉讼资产网', type: 'court', provider: '最高人民法院', records: 456780, today: 234, status: 'active', reliability: 99.5 },
    { id: 4, name: '链家数据库', type: 'market', provider: '链家', records: 892340, today: 1234, status: 'active', reliability: 96.2 },
    { id: 5, name: '贝壳找房', type: 'market', provider: '贝壳', records: 678900, today: 856, status: 'active', reliability: 95.8 },
    { id: 6, name: '自然资源部', type: 'government', provider: '自然资源部', records: 567890, today: 0, status: 'active', reliability: 99.8 },
    { id: 7, name: '房天下', type: 'market', provider: '房天下', records: 456780, today: 0, status: 'inactive', reliability: 90.5 }
  ]

  const typeColors = { auction: '#667eea', court: '#22c55e', market: '#f093fb', government: '#f59e0b' }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">📁 数据来源管理</h2>
        <button className="px-4 py-2 rounded-lg text-sm" style={{ background: '#667eea', color: 'white' }}>
          + 添加数据源
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">4,097,547</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>总数据量</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">2,914</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>今日新增</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">7</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>活跃数据源</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          <div className="text-2xl font-bold text-white">96.8%</div>
          <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>平均可信度</div>
        </div>
      </div>

      <div className="space-y-3">
        {sources.map(s => (
          <div key={s.id} className="p-4 rounded-xl flex items-center gap-4" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl" style={{ background: `${typeColors[s.type]}20` }}>
              {s.type === 'auction' ? '🏛️' : s.type === 'court' ? '⚖️' : s.type === 'market' ? '🏠' : '📋'}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-white font-bold">{s.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: `${typeColors[s.type]}20`, color: typeColors[s.type] }}>
                  {s.type === 'auction' ? '拍卖' : s.type === 'court' ? '法院' : s.type === 'market' ? '市场' : '政府'}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{s.provider}</p>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">{s.records.toLocaleString()}</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>总记录</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">+{s.today}</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>今日新增</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">{s.reliability}%</div>
              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>可信度</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs ${s.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
              {s.status === 'active' ? '启用' : '停用'}
            </span>
            <button className="px-3 py-1 rounded-lg text-xs" style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white' }}>同步</button>
          </div>
        ))}
      </div>
    </div>
  )
}
