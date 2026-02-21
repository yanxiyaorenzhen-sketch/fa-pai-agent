import { useState } from 'react'
import ChatInterface from './components/ChatInterface'
import UserCenter from './components/UserCenter'
import AgentCenter from './components/AgentCenter'
import AnalysisReport from './components/AnalysisReport'
import V2Features from './components/V2Features'
import B2BFeatures from './components/B2BFeatures'
import LegalResources from './components/LegalResources'
import InvestmentPortfolio from './components/InvestmentPortfolio'

function App() {
  const [currentPage, setCurrentPage] = useState('home') // home, chat, v2, b2b, legal, portfolio
  const [showUserCenter, setShowUserCenter] = useState(false)
  const [showAgentCenter, setShowAgentCenter] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [reportData, setReportData] = useState(null)

  // 首页数据
  const marketData = [
    { label: '平均折价率', value: '22.4%', change: '+3.1%', up: true, icon: '📉' },
    { label: '拍卖成交率', value: '68.2%', change: '-0.5%', up: false, icon: '✅' },
    { label: '当前在拍房源', value: '1,248', change: '+12%', up: true, icon: '🏠' },
    { label: '平均风险评分', value: '低风险', status: 'stable', icon: '🛡️' }
  ]

  const recommendations = [
    {
      id: 1,
      title: '陆家嘴金融中心 2201室',
      price: '¥12.4M',
      location: '上海市 静安区',
      risk: '低风险',
      return: '+32.4%',
      tags: ['产权清晰', '目前空置', '二次拍卖'],
      type: '商业办公',
      area: '89㎡',
      floor: '22/30层',
      auction: '即将开始',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400'
    },
    {
      id: 2,
      title: '滨江花园别墅 12号',
      price: '¥8.1M',
      location: '上海市 浦东新区',
      risk: '中风险',
      return: '+18.2%',
      tags: ['宜居地段', '高潜力区'],
      type: '住宅房产',
      area: '156㎡',
      floor: '独栋',
      auction: '进行中',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400'
    },
    {
      id: 3,
      title: '世纪公园景观 14C单元',
      price: '¥5.2M',
      location: '上海市 黄浦区',
      risk: '低风险',
      return: '+24.5%',
      tags: ['极速成交', '地铁沿线'],
      type: '住宅房产',
      area: '78㎡',
      floor: '14/26层',
      auction: '明日结拍',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400'
    },
    {
      id: 4,
      title: '科技园写字楼 8层',
      price: '¥15.6M',
      location: '深圳市 南山区',
      risk: '低风险',
      return: '+28.6%',
      tags: ['核心地段', '租金回报高'],
      type: '商业办公',
      area: '320㎡',
      floor: '8/20层',
      auction: '3天后开始',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400'
    },
    {
      id: 5,
      title: '西湖公馆 2501室',
      price: '¥6.8M',
      location: '杭州市 西湖区',
      risk: '低风险',
      return: '+21.3%',
      tags: ['学区房', '地铁直达'],
      type: '住宅房产',
      area: '142㎡',
      floor: '25/32层',
      auction: '即将开始',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400'
    },
    {
      id: 6,
      title: '望京SOHO 商铺',
      price: '¥9.2M',
      location: '北京市 朝阳区',
      risk: '中风险',
      return: '+15.8%',
      tags: ['核心商圈', '人流密集'],
      type: '商业办公',
      area: '65㎡',
      floor: '1/3层',
      auction: '进行中',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400'
    }
  ]

  return (
    <div style={{ background: '#0A0E14', minHeight: '100vh' }}>
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-50" style={{ 
        background: 'rgba(10, 14, 20, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2b8cee' }}>
                <span className="text-white text-sm">📊</span>
              </div>
              <span className="text-xl font-bold text-white">AI<span style={{ color: '#2b8cee' }}>法拍助手</span></span>
            </div>

            {/* 导航菜单 */}
            <div className="hidden md:flex items-center gap-8">
              <button 
                onClick={() => setCurrentPage('home')}
                className="text-sm font-medium transition-colors"
                style={{ color: currentPage === 'home' ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)' }}
              >
                市场数据
              </button>
              <button 
                onClick={() => setCurrentPage('chat')}
                className="text-sm font-medium transition-colors"
                style={{ color: currentPage === 'chat' ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)' }}
              >
                AI对话
              </button>
              <button 
                onClick={() => setCurrentPage('legal')}
                className="text-sm font-medium transition-colors"
                style={{ color: currentPage === 'legal' ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)' }}
              >
                法律资源
              </button>
              <button 
                onClick={() => setCurrentPage('portfolio')}
                className="text-sm font-medium transition-colors"
                style={{ color: currentPage === 'portfolio' ? '#2b8cee' : 'rgba(255, 255, 255, 0.7)' }}
              >
                投资组合
              </button>
            </div>

            {/* 右侧按钮 */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowUserCenter(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer"
                style={{ 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  color: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                👤 个人中心
              </button>
              <button 
                onClick={() => setCurrentPage('chat')}
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{ background: '#2b8cee', color: 'white' }}
              >
                立即体验
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 根据当前页面显示不同内容 */}
      {currentPage === 'home' ? (
        <>
          {/* 首屏搜索区 */}
          <header className="relative overflow-hidden pt-16 pb-20" style={{
            background: 'linear-gradient(180deg, rgba(43, 140, 238, 0.1) 0%, transparent 100%)'
          }}>
            {/* 背景光效 */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none" style={{ opacity: 0.3 }}>
              <div className="absolute top-[-10%] left-[20%] w-[400px] h-[400px] rounded-full" style={{ background: '#2b8cee', filter: 'blur(120px)' }}></div>
              <div className="absolute bottom-[-10%] right-[20%] w-[300px] h-[300px] rounded-full" style={{ background: '#2b8cee', filter: 'blur(100px)', opacity: 0.4 }}></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
              <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                精准AI助力，发掘您的<span style={{ color: '#2b8cee' }}>下一笔法拍投资</span>
              </h1>
              <p className="max-w-2xl mx-auto text-lg mb-10" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                秒级分析数千场司法拍卖，AI深度评估法律风险、获利空间与市场趋势。
              </p>
              
              {/* 搜索框 */}
              <div className="max-w-3xl mx-auto relative">
                <div className="absolute -inset-0.5 rounded-xl" style={{ background: 'rgba(43, 140, 238, 0.2)', filter: 'blur(20px)' }}></div>
                <div className="relative flex items-center rounded-xl p-2" style={{ background: '#0f1318', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <span className="ml-4 text-xl">✨</span>
                  <input 
                    className="flex-1 py-3 px-4 bg-transparent border-none focus:ring-0 text-white text-lg"
                    placeholder="试着输入：上海静安区低风险三居室..."
                    style={{ color: 'white' }}
                  />
                  <button 
                    onClick={() => setCurrentPage('chat')}
                    className="px-6 py-3 rounded-lg font-semibold text-white"
                    style={{ background: '#2b8cee' }}
                  >
                    搜索
                  </button>
                </div>
              </div>

              {/* 快捷标签 */}
              <div className="mt-6 flex justify-center gap-3">
                {['商业资产', '住宅捡漏', '低风险等级'].map((tag, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs font-medium" style={{ 
                    background: 'rgba(255, 255, 255, 0.05)', 
                    color: 'rgba(255, 255, 255, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </header>

          {/* AI市场洞察 */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📊</span>
                <h2 className="text-2xl font-bold text-white">AI 市场洞察</h2>
              </div>
              <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>更新时间：实时对接司法拍卖网</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {marketData.map((item, idx) => (
                <div key={idx} className="p-6 rounded-xl" style={{ 
                  background: 'rgba(255, 255, 255, 0.03)', 
                  border: '1px solid rgba(255, 255, 255, 0.06)' 
                }}>
                  <p className="text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{item.label}</p>
                  <div className="flex items-end justify-between">
                    <span className="text-3xl font-bold text-white">{item.value}</span>
                    {item.change && (
                      <span className="text-xs font-bold flex items-center" style={{ color: item.up ? '#22c55e' : '#f43f5e' }}>
                        <span className="mr-1">{item.up ? '↑' : '↓'}</span>
                        {item.change}
                      </span>
                    )}
                    {item.status && (
                      <span className="text-xs font-bold" style={{ color: '#22c55e' }}>稳定</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI智能推荐 */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">AI 智能推荐</h2>
                <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>基于您的投资偏好，为您精选的优质法拍机会。</p>
              </div>
              <div className="flex gap-3">
                <select 
                  className="px-4 py-2 rounded-lg text-sm"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                >
                  <option style={{ color: 'black' }}>全部类型</option>
                  <option style={{ color: 'black' }}>住宅房产</option>
                  <option style={{ color: 'black' }}>商业办公</option>
                  <option style={{ color: 'black' }}>工业厂房</option>
                </select>
                <select 
                  className="px-4 py-2 rounded-lg text-sm"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                >
                  <option style={{ color: 'black' }}>综合推荐</option>
                  <option style={{ color: 'black' }}>价格从低到高</option>
                  <option style={{ color: 'black' }}>价格从高到低</option>
                  <option style={{ color: 'black' }}>收益率最高</option>
                  <option style={{ color: 'black' }}>风险最低</option>
                </select>
                <select 
                  className="px-4 py-2 rounded-lg text-sm"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.1)' }}
                >
                  <option style={{ color: 'black' }}>全部区域</option>
                  <option style={{ color: 'black' }}>上海</option>
                  <option style={{ color: 'black' }}>北京</option>
                  <option style={{ color: 'black' }}>深圳</option>
                  <option style={{ color: 'black' }}>杭州</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendations.map((item) => (
                <div 
                  key={item.id}
                  className="group rounded-xl overflow-hidden transition-all duration-300 cursor-pointer"
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.03)', 
                    border: '1px solid rgba(255, 255, 255, 0.06)'
                  }}
                  onClick={() => setCurrentPage('chat')}
                >
                  {/* 图片区域 */}
                  <div className="relative h-56 overflow-hidden">
                    <img 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      src={item.image}
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="px-2 py-1 rounded text-xs font-bold" 
                        style={{ background: item.risk === '低风险' ? '#22c55e' : '#f59e0b', color: 'white' }}>
                        {item.risk}
                      </span>
                      <span className="px-2 py-1 rounded text-xs font-bold" style={{ background: 'rgba(0,0,0,0.5)', color: 'white' }}>
                        {item.type}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)' }}>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>预估收益</p>
                        <p className="text-lg font-bold" style={{ color: '#22c55e' }}>{item.return}</p>
                      </div>
                    </div>
                  </div>

                  {/* 内容区域 */}
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-white line-clamp-1">{item.title}</h3>
                      <span className="text-lg font-bold" style={{ color: '#2b8cee' }}>{item.price}</span>
                    </div>
                    <div className="flex items-center text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                      <span className="mr-3">📍 {item.location}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs mb-3" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                      <span>📐 {item.area}</span>
                      <span>🏢 {item.floor}</span>
                      <span className={`ml-auto px-2 py-0.5 rounded ${
                        item.auction === '进行中' ? 'bg-green-500/20 text-green-400' :
                        item.auction === '即将开始' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {item.auction}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {item.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-1 rounded text-xs" style={{ 
                          background: 'rgba(43, 140, 238, 0.1)', 
                          color: '#2b8cee' 
                        }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button className="w-full py-3 rounded-lg font-bold transition-all"
                      style={{ 
                        background: 'rgba(255, 255, 255, 0.05)', 
                        color: 'white',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.background = '#2b8cee'}
                      onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                    >
                      分析机会
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <button 
                onClick={() => setCurrentPage('chat')}
                className="px-8 py-3 rounded-xl font-bold"
                style={{ 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                查看更多
              </button>
            </div>
          </section>

          {/* 用户评价 */}
          <section className="py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold text-white text-center mb-12">用户评价</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { name: '王先生', role: '职业投资人', avatar: '👨', content: 'AI分析非常精准，帮我在法拍市场找到了不少优质房源，收益率超过30%！', rating: 5 },
                  { name: '李女士', role: '房产中介', avatar: '👩', content: '作为中介，这工具大大提升了工作效率，客户也非常满意分析报告的专业度。', rating: 5 },
                  { name: '张先生', role: '企业主', avatar: '👨‍💼', content: '通过AI分析避开了多个风险房源，省了不少钱。强烈推荐！', rating: 4 }
                ].map((item, idx) => (
                  <div key={idx} className="p-6 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                    <div className="flex gap-1 mb-4">
                      {[...Array(item.rating)].map((_, i) => <span key={i} className="text-yellow-400">⭐</span>)}
                    </div>
                    <p className="text-white/80 mb-4">"{item.content}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#2b8cee' }}>{item.avatar}</div>
                      <div><p className="text-white font-medium">{item.name}</p><p className="text-xs text-white/50">{item.role}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 合作伙伴 */}
          <section className="py-12" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="text-center text-white/40 text-sm mb-8">合作品牌</p>
              <div className="flex flex-wrap justify-center gap-12 opacity-50">
                {['阿里巴巴', '京东拍卖', '工商银行', '建设银行', '链家', '贝壳找房'].map((brand, idx) => <span key={idx} className="text-xl font-bold text-white/60">{brand}</span>)}
              </div>
            </div>
          </section>

          {/* 热力图分析 */}
          <section className="py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row items-center gap-16">
                <div className="lg:w-1/2">
                  <div className="inline-block px-3 py-1 rounded-lg text-xs font-bold mb-4" style={{ background: 'rgba(43, 140, 238, 0.2)', color: '#2b8cee' }}>空间智能分析</div>
                  <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">热力图分析市场</h2>
                  <p className="text-lg mb-8" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>我们的AI结合GIS地理信息数据，为您呈现高增长潜力区域。监控城市各板块的司法拍卖活跃度，精准识别价值洼地。</p>
                  <ul className="space-y-4 mb-8">{['实时对比法拍估值与二级市场价格', '基于历史成交数据的风险分区预警', '智能推荐低估房源'].map((item, i) => <li key={i} className="flex items-center gap-3" style={{ color: 'rgba(255, 255, 255, 0.8)' }}><span className="w-6 h-6 rounded-full flex items-center justify-center text-sm" style={{ background: 'rgba(43, 140, 238, 0.2)', color: '#2b8cee' }}>✓</span>{item}</li>)}</ul>
                  <button className="px-8 py-4 rounded-xl font-bold" style={{ background: '#2b8cee', color: 'white' }}>开启市场地图</button>
                </div>
                <div className="lg:w-1/2 w-full">
                  <div className="relative aspect-video rounded-2xl overflow-hidden" style={{ background: '#1a1f2e', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative w-full h-full">
                        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, rgba(43, 140, 238, 0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
                        <div className="absolute top-1/4 left-1/4 w-20 h-20 rounded-full" style={{ background: 'rgba(34, 197, 94, 0.6)', filter: 'blur(20px)' }}></div>
                        <div className="absolute top-1/3 left-2/3 w-16 h-16 rounded-full" style={{ background: 'rgba(43, 140, 238, 0.5)', filter: 'blur(15px)' }}></div>
                        <div className="absolute top-2/3 left-1/3 w-24 h-24 rounded-full" style={{ background: 'rgba(245, 158, 11, 0.4)', filter: 'blur(25px)' }}></div>
                        <div className="absolute bottom-1/4 right-1/4 w-14 h-14 rounded-full" style={{ background: 'rgba(239, 68, 68, 0.3)', filter: 'blur(12px)' }}></div>
                        <div className="absolute top-4 left-4 px-3 py-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.7)' }}><div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500"></span><span className="text-xs text-white">热门区域</span></div><p className="text-sm font-bold text-white">+14% 增长趋势</p></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 页脚 */}
          <footer className="py-8" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: '#2b8cee' }}>
                    <span className="text-white text-xs">📊</span>
                  </div>
                  <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>AI法拍助手 © 2024</span>
                </div>
                <div className="flex gap-8 text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  <a href="#" className="hover:text-white transition-colors">数据透明度</a>
                  <a href="#" className="hover:text-white transition-colors">隐私政策</a>
                  <a href="#" className="hover:text-white transition-colors">服务条款</a>
                </div>
              </div>
            </div>
          </footer>
        </>
      ) : currentPage === 'chat' ? (
        <ChatInterface 
          onShowReport={(data) => { setReportData(data); setShowReport(true) }} 
          onBack={() => setCurrentPage('home')}
        />
      ) : currentPage === 'v2' ? (
        <V2Features />
      ) : currentPage === 'legal' ? (
        <LegalResources />
      ) : currentPage === 'portfolio' ? (
        <InvestmentPortfolio onClose={() => setCurrentPage('home')} />
      ) : (
        <B2BFeatures />
      )}

      {/* Modals */}
      {showUserCenter && (
        <UserCenter onClose={() => setShowUserCenter(false)} />
      )}

      {showAgentCenter && (
        <AgentCenter onClose={() => setShowAgentCenter(false)} />
      )}

      {showReport && reportData && (
        <AnalysisReport 
          data={reportData} 
          onClose={() => setShowReport(false)} 
        />
      )}
    </div>
  )
}

export default App
