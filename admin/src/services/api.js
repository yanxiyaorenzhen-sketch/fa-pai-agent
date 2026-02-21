const API_BASE = 'http://localhost:3001/api'

// ============ 管理员相关 ============
export async function adminLogin(username, password) {
  const res = await fetch(`${API_BASE}/admin-manage/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  return res.json()
}

export async function getAdminList() {
  const res = await fetch(`${API_BASE}/admin-manage/list`)
  return res.json()
}

export async function getAdminLevels() {
  const res = await fetch(`${API_BASE}/admin-manage/levels`)
  return res.json()
}

export async function addAdmin(data) {
  const res = await fetch(`${API_BASE}/admin-manage/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function updateAdmin(id, data) {
  const res = await fetch(`${API_BASE}/admin-manage/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function deleteAdmin(id) {
  const res = await fetch(`${API_BASE}/admin-manage/delete/${id}`, { method: 'DELETE' })
  return res.json()
}

// ============ AI智能体 ============
export async function getAIAgents() {
  const res = await fetch(`${API_BASE}/ai-agent/list`)
  return res.json()
}

export async function getAIAgent(id) {
  const res = await fetch(`${API_BASE}/ai-agent/${id}`)
  return res.json()
}

export async function addAIAgent(data) {
  const res = await fetch(`${API_BASE}/ai-agent/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function updateAIAgent(id, data) {
  const res = await fetch(`${API_BASE}/ai-agent/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function deleteAIAgent(id) {
  const res = await fetch(`${API_BASE}/ai-agent/delete/${id}`, { method: 'DELETE' })
  return res.json()
}

export async function trainAIAgent(id) {
  const res = await fetch(`${API_BASE}/ai-agent/train/${id}`, { method: 'POST' })
  return res.json()
}

export async function getTrainingData() {
  const res = await fetch(`${API_BASE}/ai-agent/training/list`)
  return res.json()
}

export async function addTrainingData(data) {
  const res = await fetch(`${API_BASE}/ai-agent/training/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function runTraining(id) {
  const res = await fetch(`${API_BASE}/ai-agent/training/run/${id}`, { method: 'POST' })
  return res.json()
}

// ============ API大模型 ============
export async function getAIModels() {
  const res = await fetch(`${API_BASE}/ai-model/list`)
  return res.json()
}

export async function getAIModel(id) {
  const res = await fetch(`${API_BASE}/ai-model/${id}`)
  return res.json()
}

export async function addAIModel(data) {
  const res = await fetch(`${API_BASE}/ai-model/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function updateAIModel(id, data) {
  const res = await fetch(`${API_BASE}/ai-model/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function deleteAIModel(id) {
  const res = await fetch(`${API_BASE}/ai-model/delete/${id}`, { method: 'DELETE' })
  return res.json()
}

export async function toggleAIModel(id) {
  const res = await fetch(`${API_BASE}/ai-model/toggle/${id}`, { method: 'POST' })
  return res.json()
}

export async function testAIModel(id) {
  const res = await fetch(`${API_BASE}/ai-model/test/${id}`, { method: 'POST' })
  return res.json()
}

export async function getAIModelStats() {
  const res = await fetch(`${API_BASE}/ai-model/stats`)
  return res.json()
}

export async function getAIModelLogs() {
  const res = await fetch(`${API_BASE}/ai-model/logs`)
  return res.json()
}

export async function getAIProviders() {
  const res = await fetch(`${API_BASE}/ai-model/providers`)
  return res.json()
}

// ============ 数据来源 ============
export async function getDataSources() {
  const res = await fetch(`${API_BASE}/data-source/list`)
  return res.json()
}

export async function getDataSource(id) {
  const res = await fetch(`${API_BASE}/data-source/${id}`)
  return res.json()
}

export async function addDataSource(data) {
  const res = await fetch(`${API_BASE}/data-source/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function updateDataSource(id, data) {
  const res = await fetch(`${API_BASE}/data-source/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

export async function deleteDataSource(id) {
  const res = await fetch(`${API_BASE}/data-source/delete/${id}`, { method: 'DELETE' })
  return res.json()
}

export async function toggleDataSource(id) {
  const res = await fetch(`${API_BASE}/data-source/toggle/${id}`, { method: 'POST' })
  return res.json()
}

export async function syncDataSource(id) {
  const res = await fetch(`${API_BASE}/data-source/sync/${id}`, { method: 'POST' })
  return res.json()
}

export async function getDataSourceStats() {
  const res = await fetch(`${API_BASE}/data-source/stats`)
  return res.json()
}

export async function getDataSourceLogs() {
  const res = await fetch(`${API_BASE}/data-source/sync/logs`)
  return res.json()
}

// ============ 用户管理 ============
export async function getUsers() {
  const res = await fetch(`${API_BASE}/admin/users`)
  return res.json()
}

export async function getOrders() {
  const res = await fetch(`${API_BASE}/admin/orders`)
  return res.json()
}

export async function getStats() {
  const res = await fetch(`${API_BASE}/admin/stats`)
  return res.json()
}
