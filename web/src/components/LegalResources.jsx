import { useState } from 'react'

export default function LegalResources() {
  const [activeCategory, setActiveCategory] = useState('all')

  const categories = [
    { id: 'all', label: '全部' },
    { id: 'law', label: '法律法规' },
    { id: 'procedure', label: '拍卖流程' },
    { id: 'guide', label: '操作指南' },
    { id: 'faq', label: '常见问题' }
  ]

  const articles = [
    {
      id: 1,
      category: 'law',
      title: '《最高人民法院关于人民法院网络司法拍卖若干问题的规定》',
      summary: '规范网络司法拍卖行为，保障当事人合法权益...',
      date: '2025-01-15',
      views: 1256
    },
    {
      id: 2,
      category: 'law',
      title: '《中华人民共和国拍卖法》',
      summary: '规范拍卖活动，维护拍卖秩序...',
      date: '2025-01-10',
      views: 2341
    },
    {
      id: 3,
      category: 'procedure',
      title: '法拍房购买全流程指南',
      summary: '从选房到过户，一文详解法拍房购买完整流程...',
      date: '2025-01-08',
      views: 5678
    },
    {
      id: 4,
      category: 'procedure',
      title: '法拍房贷款申请攻略',
      summary: '法拍房能否贷款？贷款条件、流程、注意事项...',
      date: '2025-01-05',
      views: 3421
    },
    {
      id: 5,
      category: 'guide',
      title: '如何查看法拍房调查报告',
      summary: '调查报告包含哪些内容？如何解读关键信息...',
      date: '2025-01-03',
      views: 1890
    },
    {
      id: 6,
      category: 'faq',
      title: '法拍房常见问题汇总',
      summary: '税费、过户、腾房等常见问题解答...',
      date: '2025-01-01',
      views: 4521
    },
    {
      id: 7,
      category: 'law',
      title: '《不动产登记暂行条例》',
      summary: '不动产登记相关规定...',
      date: '2024-12-28',
      views: 987
    },
    {
      id: 8,
      category: 'procedure',
      title: '法拍房尽调要点',
      summary: '尽职调查应该关注哪些重点...',
      date: '2024-12-25',
      views: 3210
    }
  ]

  const filteredArticles = activeCategory === 'all' 
    ? articles 
    : articles.filter(a => a.category === activeCategory)

  return (
    <div className="min-h-screen" style={{ background: '#0A0E14' }}>
      {/* 顶部 */}
      <div className="py-12" style={{ background: 'linear-gradient(180deg, rgba(43, 140, 238, 0.1) 0%, transparent 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white mb-2">法律资源</h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)' }}>法拍房相关法律法规、流程指南和常见问题</p>
        </div>
      </div>

      {/* 分类 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all"
              style={{
                background: activeCategory === cat.id ? '#2b8cee' : 'rgba(255, 255, 255, 0.05)',
                color: activeCategory === cat.id ? 'white' : 'rgba(255, 255, 255, 0.7)',
                border: activeCategory === cat.id ? 'none' : '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 文章列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredArticles.map(article => (
            <div 
              key={article.id}
              className="p-5 rounded-xl cursor-pointer transition-all hover:scale-[1.01]"
              style={{ 
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 rounded text-xs" style={{ 
                  background: 'rgba(43, 140, 238, 0.2)', 
                  color: '#2b8cee' 
                }}>
                  {categories.find(c => c.id === article.category)?.label}
                </span>
                <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                  {article.date}
                </span>
              </div>
              <h3 className="text-white font-medium mb-2">{article.title}</h3>
              <p className="text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{article.summary}</p>
              <div className="flex items-center gap-4 text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                <span>👁 {article.views}</span>
                <span>💬 0</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
