# 法拍房AI平台后端

基于NestJS + FastAPI微服务架构的法拍房AI智能分析平台后端服务。

## 技术架构

- **业务API层**: NestJS + TypeScript
- **AI服务层**: FastAPI + Python
- **数据库**: MySQL 8.0+
- **缓存**: Redis
- **认证**: JWT

## 核心功能

### 6大AI智能体
1. **PDF解析智能体** - 解析法院PDF文件，提取地址、权属、查封、瑕疵
2. **链接解析智能体** - 阿里/淘宝法拍链接抓取
3. **风险研判智能体** - 评级法拍难度、风险点识别
4. **估值测算智能体** - 成交价区间、贷款测算
5. **竞拍辅助智能体** - 心理价位、出价策略
6. **税费测算智能体** - 税费计算

### MCP调度架构
- 任务拆解 → 智能路由 → 执行监控 → 异常兜底 → 数据互通 → 结果合并
- 支持流式输出(Streaming)

### C端模块
- 智能体对话界面（流式输出）
- 会员中心（资产、历史、收藏、对比）
- 充值中心（19/48/96元套餐）
- 积分裂变系统

### 管理后台 (/admin)
- Agent编排、模型配置、Skill管理
- RAG知识库、标注训练
- 运营统计、订单管理

## 目录结构

```
src/backend/
├── nestjs/                    # NestJS 业务API服务
│   ├── src/
│   │   ├── modules/
│   │   │   ├── users/          # 用户管理
│   │   │   ├── properties/    # 房产管理
│   │   │   ├── analysis/      # AI分析
│   │   │   ├── payments/      # 支付订单
│   │   │   ├── member/        # 会员积分
│   │   │   └── admin/         # 管理后台
│   │   ├── common/             # 公共组件
│   │   └── config/             # 配置
│
├── fastapi/                   # FastAPI AI服务
│   ├── app/
│   │   ├── services/
│   │   │   ├── mcp_orchestrator.py   # MCP调度引擎
│   │   │   ├── pdf_parser.py         # PDF解析
│   │   │   ├── link_parser.py        # 链接解析
│   │   │   ├── risk_assessment.py   # 风险评估
│   │   │   ├── valuation.py         # 估值测算
│   │   │   ├── bidding_strategy.py  # 竞拍策略
│   │   │   └── tax_calculation.py   # 税费计算
│   │   └── main.py
│
├── database/
│   └── init.sql               # 数据库初始化
│
└── *.bat                      # 启动脚本
```

## 快速开始

### 1. 环境要求

- Node.js 18+
- Python 3.10+
- MySQL 8.0+
- Redis 6.0+

### 2. 配置数据库

```bash
# 执行数据库初始化脚本
mysql -u root -p < database/init.sql
```

### 3. 启动服务

#### 方式一：使用启动脚本

```bash
# 启动全部服务
start_all.bat

# 或分别启动
start_nestjs.bat   # 启动业务API (端口3000)
start_fastapi.bat  # 启动AI服务 (端口8000)
```

#### 方式二：手动启动

**NestJS服务:**
```bash
cd nestjs
npm install
cp .env.example .env
# 编辑 .env 配置数据库和Redis
npm run start:dev
```

**FastAPI服务:**
```bash
cd fastapi
python -m venv venv
venv\Scripts\pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### 4. 服务地址

| 服务 | 地址 |
|------|------|
| NestJS API | http://localhost:3000 |
| FastAPI AI | http://localhost:8000 |
| API文档 | http://localhost:8000/docs |
| 管理后台 | http://localhost:3000/api/admin |

## API接口

### 用户模块
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/users/register | 用户注册 |
| POST | /api/users/login | 用户登录 |
| GET | /api/users/profile | 获取用户信息 |
| PUT | /api/users/profile | 更新用户信息 |
| POST | /api/users/change-password | 修改密码 |
| GET | /api/users/stats | 用户统计 |

### 房产模块
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/properties | 添加房产 |
| GET | /api/properties | 获取房产列表 |
| GET | /api/properties/:id | 获取房产详情 |
| PUT | /api/properties/:id | 更新房产 |
| DELETE | /api/properties/:id | 删除房产 |
| PUT | /api/properties/:id/favorite | 收藏/取消收藏 |
| PUT | /api/properties/:id/archive | 归档 |
| GET | /api/properties/favorites | 获取收藏列表 |

### AI分析模块
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/analysis | 创建分析任务 |
| GET | /api/analysis | 获取分析列表 |
| GET | /api/analysis/:id | 获取分析详情 |
| POST | /api/analysis/:id/unlock | 解锁完整报告 |
| GET | /api/analysis/:id/result | 获取AI结果 |
| POST | /api/analysis/:id/retry | 重试失败分析 |

### 支付模块
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/payments/packages | 获取套餐列表 |
| POST | /api/payments/order | 创建订单 |
| GET | /api/payments/orders | 获取订单列表 |
| GET | /api/payments/order/:id | 获取订单详情 |
| POST | /api/payments/callback | 支付回调 |

### 会员模块
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/member/points | 获取积分记录 |
| GET | /api/member/invites | 获取邀请记录 |
| GET | /api/member/invite-stats | 获取邀请统计 |

### 管理后台
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/admin/login | 管理员登录 |
| GET | /api/admin/agents | AI智能体列表 |
| POST | /api/admin/agents | 创建智能体 |
| PUT | /api/admin/agents/:id | 更新智能体 |
| GET | /api/admin/models | AI模型列表 |
| POST | /api/admin/models | 创建模型 |
| GET | /api/admin/skills | Skill列表 |
| POST | /api/admin/skills | 创建Skill |
| GET | /api/admin/knowledge | 知识库列表 |
| POST | /api/admin/knowledge | 添加知识 |
| GET | /api/admin/feedback | 反馈列表 |
| GET | /api/admin/stats | 运营统计 |

## AI服务接口

### MCP综合分析
```bash
# 同步返回
POST /ai/comprehensive-analysis
{
  "sourceUrl": "https://...",
  "sourceType": "ali",
  "pdfContent": "..."
}

# 流式输出 (推荐)
POST /ai/comprehensive-analysis/stream
```

### 独立调用子智能体
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /ai/pdf-parse | PDF解析 |
| POST | /ai/link-parse | 链接解析 |
| POST | /ai/risk-assessment | 风险评估 |
| POST | /ai/valuation | 估值测算 |
| POST | /ai/bidding-strategy | 竞拍策略 |
| POST | /ai/tax-calculation | 税费计算 |

## 环境变量

### NestJS (.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=fa_pai_agent

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

AI_SERVICE_URL=http://localhost:8000

PORT=3000
NODE_ENV=development
```

## 管理后台

- 访问地址: `/admin`
- 默认账号: `admin`
- 默认密码: `admin123`

**首次登录后请及时修改密码！**

## 非功能性要求

- 响应时间: ≤10s
- 文本提取准确率: ≥95%
- 估值误差: ≤10%
- 支持流式输出实时展示分析进度

## 开发规范

- 使用TypeScript严格模式
- 遵循NestJS模块化设计
- 所有接口使用DTO验证
- 异常统一处理
- 日志记录

## 许可证

MIT
