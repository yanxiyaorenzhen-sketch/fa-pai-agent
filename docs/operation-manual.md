# 法拍房AI平台运维手册

## 1. 日常操作

### 1.1 服务启停

使用 docker-compose 管理所有服务：

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 重启所有服务
docker-compose restart

# 重启指定服务
docker-compose restart backend
docker-compose restart ai-service
```

### 1.2 单服务管理

```bash
# 查看服务状态
docker-compose ps

# 查看特定容器日志
docker-compose logs -f backend
docker-compose logs -f ai-service
docker-compose logs -f frontend
docker-compose logs -f db

# 进入容器内部（调试用）
docker exec -it fapai-backend sh
docker exec -it fapai-ai-service sh
docker exec -it fapai-mysql mysql -u fapai -p
```

## 2. 日志查看

### 2.1 实时日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看最近100行日志
docker-compose logs --tail=100

# 查看指定服务的日志
docker-compose logs --tail=100 -f backend
```

### 2.2 日志文件位置

| 服务 | 日志路径 |
|------|----------|
| Frontend (Nginx) | `/var/log/nginx/` (容器内) |
| Backend | `docker-compose logs` |
| AI Service | `docker-compose logs` |
| MySQL | `docker-compose logs` |
| Redis | `docker-compose logs` |

### 2.3 日志级别配置

在 `.env` 文件中设置：
```
LOG_LEVEL=debug  # 开发环境
LOG_LEVEL=info   # 生产环境
```

## 3. 监控指标

### 3.1 接口响应时间

| 接口 | 预期响应时间 | 告警阈值 |
|------|-------------|----------|
| 健康检查 `/health` | < 100ms | > 500ms |
| 房产列表查询 | < 500ms | > 2s |
| AI分析接口 | < 5s | > 30s |
| 用户认证 | < 200ms | > 1s |

### 3.2 AI模型准确率

- **房产评估准确率**: 目标 > 85%
- **风险识别准确率**: 目标 > 90%
- **建议采纳率**: 目标 > 70%

监控方式：定期抽样人工校验分析结果

### 3.3 服务器资源

| 资源 | 警告阈值 | 严重阈值 |
|------|---------|----------|
| CPU 使用率 | > 70% | > 90% |
| 内存使用率 | > 75% | > 90% |
| 磁盘使用率 | > 80% | > 95% |
| MySQL 连接数 | > 80% max | > 95% max |

```bash
# 查看容器资源使用
docker stats

# 查看特定容器资源
docker stats fapai-backend fapai-ai-service
```

### 3.4 业务指标

- 日活跃用户 (DAU)
- API 调用量
- 成功分析任务数
- 失败任务数及原因分布

## 4. 应急方案

### 4.1 AI服务宕机

**症状**: AI服务无响应或返回500错误

**处理步骤**:
1. 检查AI服务健康状态
   ```bash
   curl http://localhost:8000/health
   ```

2. 重启AI服务
   ```bash
   docker-compose restart ai-service
   ```

3. 如重启失败，查看日志
   ```bash
   docker-compose logs ai-service --tail=50
   ```

4. 确认API Key配置正确
   ```bash
   docker exec fapai-ai-service env | grep GEMINI
   ```

5. 如需紧急恢复，可临时切换到降级模式（返回预设分析结果）

### 4.2 数据库故障

**症状**: 接口返回数据库连接错误

**处理步骤**:
1. 检查MySQL容器状态
   ```bash
   docker ps | grep mysql
   docker exec fapai-mysql mysqladmin ping -h localhost -u root -p
   ```

2. 检查数据库连接数
   ```bash
   docker exec fapai-mysql mysql -u root -p -e "SHOW STATUS LIKE 'Threads_connected';"
   ```

3. 重启MySQL服务
   ```bash
   docker-compose restart db
   ```

4. 如数据损坏，执行备份恢复
   ```bash
   docker exec fapai-mysql mysql -u root -p fapai_db < backup.sql
   ```

5. 定期备份脚本（建议每日执行）:
   ```bash
   docker exec fapai-mysql mysqldump -u root -p fapai_db > /backup/fapai_$(date +%Y%m%d).sql
   ```

### 4.3 高并发峰值

**症状**: 接口响应变慢或超时

**处理步骤**:
1. 查看当前并发连接
   ```bash
   docker stats
   ```

2. 启用Redis缓存（减轻数据库压力）
   - 确认Redis服务正常运行
   - 检查后端缓存配置

3. 扩展服务实例（需要负载均衡配置）
   ```bash
   docker-compose up -d --scale backend=3
   ```

4. 开启限流策略
   - 在Nginx层配置rate limiting
   - 在后端启用请求排队

5. 应急预案：暂时关闭非核心功能（如AI批量分析）

## 5. 版本更新流程

### 5.1 更新前准备

1. 通知相关人员
2. 备份数据库
   ```bash
   docker exec fapai-mysql mysqldump -u root -p fapai_db > backup_$(date +%Y%m%d_%H%M%S).sql
   ```

3. 记录当前版本
   ```bash
   docker-compose ps
   ```

### 5.2 更新步骤

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 重新构建镜像
docker-compose build

# 3. 停止旧服务
docker-compose down

# 4. 启动新服务
docker-compose up -d

# 5. 验证服务状态
docker-compose ps
curl http://localhost:3000/health
curl http://localhost:8000/health
```

### 5.3 回滚

```bash
# 回滚到上一个版本
git checkout HEAD~1

# 重新构建并部署
docker-compose build
docker-compose up -d
```

或者使用Docker镜像标签回滚：
```bash
# 列出镜像
docker images | grep fapai

# 拉取指定版本镜像
docker pull fapai-backend:previous-tag

# 修改docker-compose.yml使用指定镜像后重新部署
```

## 6. 健康检查

```bash
# 检查所有服务健康状态
curl http://localhost:3000/health    # Backend
curl http://localhost:8000/health    # AI Service
curl http://localhost/                # Frontend

# 检查数据库连接
docker exec fapai-backend node -e "require('./healthcheck.js')"
```

## 7. 常用运维命令

```bash
# 查看服务状态
docker-compose ps

# 查看资源使用
docker stats --no-stream

# 查看网络
docker network ls

# 查看卷
docker volume ls

# 清理未使用的镜像
docker image prune -a

# 清理日志文件
docker-compose logs --tail=0 > /dev/null
```
