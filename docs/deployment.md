# 法拍房AI平台部署手册

## 1. 环境要求

### 1.1 硬件要求

| 配置 | 最低要求 | 推荐配置 |
|------|----------|----------|
| CPU | 4核心 | 8核心及以上 |
| 内存 | 8GB | 16GB及以上 |
| 磁盘 | 50GB | 100GB及以上 |
| 系统 | Ubuntu 20.04+ / Windows Server 2019+ | Ubuntu 22.04+ |

### 1.2 软件要求

| 软件 | 版本要求 | 备注 |
|------|----------|------|
| Docker | 20.10+ | 容器运行时 |
| Docker Compose | 2.0+ | 服务编排 |
| MySQL | 8.0 | 关系型数据库 |
| Redis | 7.0+ | 缓存服务 |
| Node.js | 18+ | 后端运行环境 |
| Python | 3.10+ | AI服务运行环境 |

### 1.3 网络要求

- 开放端口：80 (HTTP), 443 (HTTPS), 3000 (Backend), 8000 (AI Service), 3306 (MySQL), 6379 (Redis)
- 互联网访问：需要访问Gemini API服务器

## 2. Docker部署步骤

### 2.1 基础部署

```bash
# 1. 克隆项目
git clone <repository-url>
cd fa-pai-agent

# 2. 复制环境变量文件
cp .env.example .env

# 3. 编辑环境变量（详见第3节）
vim .env

# 4. 拉取基础镜像
docker-compose pull

# 5. 构建并启动服务
docker-compose up -d

# 6. 查看服务状态
docker-compose ps
```

### 2.2 首次部署完整流程

```bash
# 1. 创建必要的目录
mkdir -p logs backup

# 2. 设置权限
chmod -R 755 logs backup

# 3. 验证Docker环境
docker --version
docker-compose --version

# 4. 启动数据库服务（先启动）
docker-compose up -d db redis

# 5. 等待数据库就绪（约30秒）
sleep 30

# 6. 初始化数据库（可选）
# docker exec -i fapai-mysql mysql -u root -p fapai_db < init.sql

# 7. 启动所有服务
docker-compose up -d

# 8. 检查服务健康状态
docker-compose ps
```

### 2.3 生产环境部署

```bash
# 1. 使用生产环境配置
export NODE_ENV=production

# 2. 启动服务（后台运行）
docker-compose -f docker-compose.yml up -d

# 3. 配置日志轮转（使用logging driver）
docker-compose up -d --log-driver json-file --log-opt max-size=10m --log-opt max-file=3

# 4. 配置健康检查
# 已在docker-compose.yml中配置
```

### 2.4 使用Nginx反向代理（可选）

```nginx
# /etc/nginx/conf.d/fapai.conf
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /ai {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 3. 环境变量配置

### 3.1 必需配置项

```bash
# ============ 数据库配置 ============
DB_HOST=db
DB_PORT=3306
DB_USER=fapai
DB_PASSWORD=your-secure-password
DB_NAME=fapai_db
DATABASE_URL=mysql://fapai:your-secure-password@db:3306/fapai_db

# ============ Redis配置 ============
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_URL=redis://redis:6379

# ============ JWT配置（生产环境必须修改）============
JWT_SECRET=your-very-long-random-secret-key-at-least-32-characters
JWT_EXPIRATION=7d

# ============ AI服务配置 ============
AI_SERVICE_URL=http://ai-service:8000
GEMINI_API_KEY=your-gemini-api-key

# ============ 服务端口 ============
PORT=3000
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost
```

### 3.2 可选配置项

```bash
# ============ 邮件配置 ============
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-email-password
EMAIL_FROM=noreply@example.com

# ============ 支付配置 ============
ALIPAY_APP_ID=your-alipay-app-id
ALIPAY_PRIVATE_KEY=your-private-key
ALIPAY_PUBLIC_KEY=alipay-public-key

# ============ 日志配置 ============
LOG_LEVEL=info
LOG_FILE_PATH=/app/logs

# ============ CORS配置 ============
CORS_ORIGIN=https://your-domain.com
```

### 3.3 配置示例

```bash
# .env 文件内容示例
NODE_ENV=production

# Database
DB_HOST=db
DB_PORT=3306
DB_USER=fapai
DB_PASSWORD=P@ssw0rd123!
DB_NAME=fapai_db
DATABASE_URL=mysql://fapai:P@ssw0rd123!@db:3306/fapai_db

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
JWT_EXPIRATION=7d

# Service
PORT=3000
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost

# AI
AI_SERVICE_URL=http://ai-service:8000
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Logging
LOG_LEVEL=info

# CORS
CORS_ORIGIN=http://localhost
```

## 4. 验证命令

### 4.1 服务健康检查

```bash
# 检查所有容器状态
docker-compose ps

# 检查前端服务
curl -f http://localhost/ || echo "Frontend check failed"

# 检查后端服务
curl -f http://localhost:3000/health || echo "Backend check failed"

# 检查AI服务
curl -f http://localhost:8000/health || echo "AI service check failed"

# 检查数据库连接
docker exec fapai-backend node -e "
const mysql = require('mysql2/promise');
mysql.createConnection({host:'db',user:'fapai',password:'fapai123',database:'fapai_db'})
  .then(()=>console.log('DB connection OK'))
  .catch(e=>console.error('DB connection failed:',e));
"

# 检查Redis连接
docker exec fapai-backend node -e "
const redis = require('redis');
const client = redis.createClient({url:'redis://redis:6379'});
client.connect().then(()=>{console.log('Redis OK');process.exit(0);})
.catch(e=>{console.error(e);process.exit(1);});
"
```

### 4.2 功能验证

```bash
# 1. 测试用户注册/登录
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'

# 2. 测试登录获取Token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' | jq -r '.token')

# 3. 测试获取房产列表
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/properties

# 4. 测试AI分析接口
curl -X POST http://localhost:3000/api/ai/analyze \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "property_id": "1",
    "property_type": "residential",
    "area": 100,
    "location": "北京市朝阳区",
    "built_year": 2015
  }'
```

### 4.3 性能验证

```bash
# 使用Apache Bench进行压力测试
# 安装: apt-get install apache2-utils

# 测试后端API性能
ab -n 1000 -c 10 http://localhost:3000/health

# 测试并发性能
ab -n 100 -c 50 http://localhost:3000/api/properties

# 使用hey工具（Go编写）
hey -n 1000 -c 10 http://localhost:3000/health

# 查看资源使用
docker stats --no-stream
```

### 4.4 日志验证

```bash
# 查看最近错误日志
docker-compose logs --tail=100 | grep -i error

# 实时查看后端日志
docker-compose logs -f backend

# 查看特定时间段日志
docker-compose logs --since "2024-01-01T00:00:00" --until "2024-01-01T23:59:59"
```

### 4.5 部署完成检查清单

- [ ] 所有容器运行中 (`docker-compose ps`)
- [ ] 前端可访问 (http://localhost/)
- [ ] 后端健康检查通过 (http://localhost:3000/health)
- [ ] AI服务健康检查通过 (http://localhost:8000/health)
- [ ] 数据库连接正常
- [ ] Redis连接正常
- [ ] 用户可以注册和登录
- [ ] 房产列表接口正常
- [ ] AI分析接口正常
- [ ] 日志正常记录

## 5. 常见问题排查

### 5.1 容器启动失败

```bash
# 查看详细错误信息
docker-compose logs <service-name>

# 检查端口占用
netstat -tlnp | grep <port>

# 检查磁盘空间
docker system df
```

### 5.2 数据库连接失败

```bash
# 检查数据库容器状态
docker ps | grep mysql

# 检查数据库日志
docker-compose logs db

# 手动测试连接
docker exec -it fapai-mysql mysql -u fapai -p
```

### 5.3 AI服务调用失败

```bash
# 检查AI服务状态
curl http://localhost:8000/health

# 检查API Key配置
docker exec fapai-ai-service env | grep GEMINI

# 检查API配额
# 登录Google Cloud Console查看
```

### 5.4 性能问题

```bash
# 查看资源使用情况
docker stats

# 查看容器内存限制
docker inspect fapai-backend | grep -i memory

# 增加资源限制（在docker-compose.yml中）
```
