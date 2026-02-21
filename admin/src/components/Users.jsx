import { useState, useEffect } from 'react'

// 模拟用户数据
const mockUsers = [
  { id: '1', phone: '138****8888', points: 1500, freeTrialUsed: true, createdAt: '2026-02-15 10:30:00' },
  { id: '2', phone: '139****9999', points: 5000, freeTrialUsed: true, createdAt: '2026-02-16 14:20:00' },
  { id: '3', phone: '137****7777', points: 0, freeTrialUsed: false, createdAt: '2026-02-17 09:15:00' },
  { id: '4', phone: '136****6666', points: 12000, freeTrialUsed: true, createdAt: '2026-02-18 16:45:00' },
  { id: '5', phone: '135****5555', points: 28000, freeTrialUsed: true, createdAt: '2026-02-19 11:00:00' }
]

export default function Users() {
  const [users, setUsers] = useState(mockUsers)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const filteredUsers = users.filter(u => 
    u.phone.includes(search)
  )

  const handleAddPoints = (userId) => {
    const amount = prompt('请输入要充值的积分数量:')
    if (amount && !isNaN(amount)) {
      setUsers(users.map(u => 
        u.id === userId ? { ...u, points: u.points + parseInt(amount) } : u
      ))
      alert(`充值成功！`)
    }
  }

  const handleDisable = (userId) => {
    if (confirm('确定要禁用该用户吗？')) {
      alert('用户已禁用')
    }
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">👥 用户管理</h2>
        <input
          type="text"
          placeholder="搜索手机号..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg w-64"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">用户ID</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">手机号</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">积分余额</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">免费机会</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">注册时间</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredUsers.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm">{user.id}</td>
                <td className="px-6 py-4 text-sm">{user.phone}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="text-orange-500 font-medium">{user.points}</span>
                </td>
                <td className="px-6 py-4 text-sm">
                  {user.freeTrialUsed ? (
                    <span className="text-green-500">已使用</span>
                  ) : (
                    <span className="text-blue-500">未使用</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{user.createdAt}</td>
                <td className="px-6 py-4 text-sm">
                  <button 
                    onClick={() => handleAddPoints(user.id)}
                    className="text-blue-500 hover:text-blue-700 mr-3"
                  >
                    充值
                  </button>
                  <button 
                    onClick={() => handleDisable(user.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    禁用
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-gray-500 text-sm">
        共 {filteredUsers.length} 位用户
      </div>
    </div>
  )
}
