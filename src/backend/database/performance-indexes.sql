-- 法拍房AI平台 - 数据库索引优化脚本
-- 用于提升查询性能的索引

USE fa_pai_agent;

-- ==================== 性能优化索引 ====================

-- 用户表索引优化
-- 加速登录查询
CREATE INDEX idx_users_email_login ON users(email);
-- 加速邀请码查询
CREATE INDEX idx_users_invite_code ON users(invite_code);
-- 加速会员等级查询
CREATE INDEX idx_users_member_level ON users(member_level);
-- 加速日期范围查询
CREATE INDEX idx_users_created_at ON users(created_at);

-- 房产表索引优化
-- 加速用户房产列表查询
CREATE INDEX idx_properties_user_list ON properties(user_id, created_at DESC);
-- 加速地区筛选查询
CREATE INDEX idx_properties_location ON properties(province, city, district);
-- 加速状态筛选查询  
CREATE INDEX idx_properties_status_time ON properties(status, auction_start_time);
-- 加速价格范围查询
CREATE INDEX idx_properties_price ON properties(total_price);
-- 加速面积范围查询
CREATE INDEX idx_properties_area ON properties(area);
-- 加速全文搜索(标题+地址)
CREATE INDEX idx_properties_search ON properties(title, address);
-- 加速收藏列表查询
CREATE INDEX idx_properties_favorites ON properties(user_id, is_favorite);
-- 加速热门房产查询(按时间)
CREATE INDEX idx_properties_recent ON properties(created_at DESC);

-- 分析记录表索引优化
-- 加速用户分析列表
CREATE INDEX idx_analyses_user_list ON analyses(user_id, created_at DESC);
-- 加速状态查询(待处理优先)
CREATE INDEX idx_analyses_pending ON analyses(status, created_at);
-- 加速AI结果查询
CREATE INDEX idx_analyses_ai_results ON analyses(user_id, status);
-- 加速关联房产查询
CREATE INDEX idx_analyses_property ON analyses(property_id);

-- 订单表索引优化
-- 加速用户订单查询
CREATE INDEX idx_orders_user_list ON orders(user_id, created_at DESC);
-- 加速支付状态查询
CREATE INDEX idx_orders_payment ON orders(status, paid_at);
-- 加速对账查询
CREATE INDEX idx_orders_transaction ON orders(transaction_id);

-- 积分记录表索引优化
-- 加速用户积分查询
CREATE INDEX idx_point_records_user ON point_records(user_id, created_at DESC);
-- 加速积分统计
CREATE INDEX idx_point_records_type ON point_records(type, created_at);

-- ==================== AI模型性能监控表 ====================

-- 性能指标记录表
CREATE TABLE IF NOT EXISTS performance_metrics (
    id VARCHAR(36) PRIMARY KEY,
    endpoint VARCHAR(100) NOT NULL COMMENT '接口路径',
    method VARCHAR(10) NOT NULL COMMENT '请求方法',
    response_time INT NOT NULL COMMENT '响应时间(ms)',
    status_code INT NOT NULL COMMENT 'HTTP状态码',
    user_id VARCHAR(36) COMMENT '用户ID',
    session_id VARCHAR(36) COMMENT '会话ID',
    metadata JSON COMMENT '附加信息',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_endpoint_time (endpoint, created_at),
    INDEX idx_user_time (user_id, created_at),
    INDEX idx_response_time (response_time),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='性能指标记录表';

-- AI模型性能表
CREATE TABLE IF NOT EXISTS ai_model_metrics (
    id VARCHAR(36) PRIMARY KEY,
    model_type VARCHAR(50) NOT NULL COMMENT '模型类型',
    model_name VARCHAR(50) COMMENT '模型名称',
    response_time INT NOT NULL COMMENT '响应时间(ms)',
    success BOOLEAN NOT NULL COMMENT '是否成功',
    error_message TEXT COMMENT '错误信息',
    accuracy DECIMAL(5,4) COMMENT '准确率',
    prediction_error DECIMAL(5,4) COMMENT '预测误差',
    metadata JSON COMMENT '附加信息',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_model_type (model_type, created_at),
    INDEX idx_response_time (response_time),
    INDEX idx_success (success)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型性能表';

-- 错误日志表
CREATE TABLE IF NOT EXISTS error_logs (
    id VARCHAR(36) PRIMARY KEY,
    type ENUM('error', 'warning', 'info') NOT NULL COMMENT '类型',
    category VARCHAR(50) NOT NULL COMMENT '分类',
    message TEXT NOT NULL COMMENT '错误信息',
    stack TEXT COMMENT '堆栈信息',
    user_id VARCHAR(36) COMMENT '用户ID',
    session_id VARCHAR(36) COMMENT '会话ID',
    metadata JSON COMMENT '附加信息',
    resolved BOOLEAN DEFAULT FALSE COMMENT '是否已处理',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category (category, created_at),
    INDEX idx_type (type, created_at),
    INDEX idx_user (user_id, created_at),
    INDEX idx_resolved (resolved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='错误日志表';

-- ==================== 缓存策略表 ====================

-- 缓存配置表
CREATE TABLE IF NOT EXISTS cache_config (
    id VARCHAR(36) PRIMARY KEY,
    cache_key VARCHAR(100) NOT NULL COMMENT '缓存键',
    cache_type VARCHAR(50) NOT NULL COMMENT '缓存类型',
    ttl INT NOT NULL DEFAULT 300 COMMENT '过期时间(秒)',
    description VARCHAR(255) COMMENT '描述',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_cache_key (cache_key),
    INDEX idx_cache_type (cache_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='缓存配置表';

-- 插入默认缓存配置
INSERT INTO cache_config (id, cache_key, cache_type, ttl, description) VALUES
(UUID(), 'properties:list', 'redis', 300, '房产列表缓存'),
(UUID(), 'properties:detail', 'redis', 600, '房产详情缓存'),
(UUID(), 'analysis:result', 'redis', 1800, '分析结果缓存'),
(UUID(), 'user:profile', 'redis', 3600, '用户信息缓存'),
(UUID(), 'package:list', 'redis', 86400, '套餐列表缓存'),
(UUID(), 'knowledge:search', 'redis', 1800, '知识库搜索缓存');

-- ==================== 常用查询视图 ====================

-- 用户分析统计视图
CREATE OR REPLACE VIEW v_user_analysis_stats AS
SELECT 
    u.id AS user_id,
    u.username,
    COUNT(a.id) AS total_analyses,
    SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_analyses,
    SUM(CASE WHEN a.status = 'failed' THEN 1 ELSE 0 END) AS failed_analyses,
    AVG(a.execution_time) AS avg_execution_time,
    SUM(a.points_cost) AS total_points_used
FROM users u
LEFT JOIN analyses a ON u.id = a.user_id
GROUP BY u.id, u.username;

-- 房产分析统计视图
CREATE OR REPLACE VIEW v_property_analysis_stats AS
SELECT 
    p.id AS property_id,
    p.title,
    p.province,
    p.city,
    COUNT(a.id) AS analysis_count,
    MAX(a.created_at) AS last_analyzed_at,
    SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_count
FROM properties p
LEFT JOIN analyses a ON p.id = a.property_id
GROUP BY p.id, p.title, p.province, p.city;

-- ==================== 性能优化提示 ====================

-- 建议:
-- 1. 定期分析慢查询: SHOW FULL PROCESSLIST; 
-- 2. 使用 EXPLAIN 分析查询计划
-- 3. 考虑使用读写分离
-- 4. 对大表进行分区
-- 5. 定期清理过期数据
-- 6. 使用连接池减少连接开销
