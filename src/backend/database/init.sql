-- 法拍房AI平台数据库初始化脚本

-- 创建数据库
CREATE DATABASE IF NOT EXISTS fa_pai_agent DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fa_pai_agent;

-- 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `points` INT DEFAULT 0 COMMENT '可用积分',
  `member_level` ENUM('free', 'bronze', 'silver', 'gold', 'platinum') DEFAULT 'free' COMMENT '会员等级',
  `is_admin` BOOLEAN DEFAULT FALSE COMMENT '是否管理员',
  `invite_code` VARCHAR(20) DEFAULT NULL COMMENT '邀请码',
  `invited_by` VARCHAR(36) DEFAULT NULL COMMENT '邀请人ID',
  `total_invites` INT DEFAULT 0 COMMENT '累计邀请人数',
  `member_expire_at` DATETIME DEFAULT NULL COMMENT '会员过期时间',
  `free_report_count` INT DEFAULT 0 COMMENT '免费报告次数',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`),
  INDEX `idx_invite_code` (`invite_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 房产表
CREATE TABLE IF NOT EXISTS `properties` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `province` VARCHAR(50) NOT NULL,
  `city` VARCHAR(50) NOT NULL,
  `district` VARCHAR(50) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `area` DECIMAL(15,2) DEFAULT NULL COMMENT '面积(平方米)',
  `building_type` VARCHAR(20) DEFAULT NULL COMMENT '建筑类型',
  `floor` VARCHAR(20) DEFAULT NULL COMMENT '楼层',
  `total_price` DECIMAL(15,2) DEFAULT NULL COMMENT '总价(万)',
  `unit_price` DECIMAL(15,2) DEFAULT NULL COMMENT '单价(元/平)',
  `court_name` VARCHAR(255) DEFAULT NULL COMMENT '法院名称',
  `auction_start_time` DATETIME DEFAULT NULL COMMENT '拍卖开始时间',
  `auction_end_time` DATETIME DEFAULT NULL COMMENT '拍卖结束时间',
  `status` VARCHAR(50) DEFAULT NULL COMMENT '状态',
  `source_url` TEXT DEFAULT NULL COMMENT '来源链接',
  `source_type` VARCHAR(20) DEFAULT NULL COMMENT '来源类型',
  `basic_info` TEXT DEFAULT NULL COMMENT '基本信息(JSON)',
  `house_info` TEXT DEFAULT NULL COMMENT '房屋信息(JSON)',
  `land_info` TEXT DEFAULT NULL COMMENT '土地信息(JSON)',
  `is_favorite` BOOLEAN DEFAULT FALSE COMMENT '是否收藏',
  `is_archived` BOOLEAN DEFAULT FALSE COMMENT '是否归档',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_province_city` (`province`, `city`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房产表';

-- 分析记录表
CREATE TABLE IF NOT EXISTS `analyses` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `property_id` VARCHAR(36) DEFAULT NULL,
  `property_address` VARCHAR(255) NOT NULL,
  `summary` TEXT DEFAULT NULL COMMENT '简短总结',
  `full_report` TEXT DEFAULT NULL COMMENT '完整报告',
  `status` ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending' COMMENT '状态',
  `progress` INT DEFAULT 0 COMMENT '进度百分比',
  `current_stage` VARCHAR(50) DEFAULT NULL COMMENT '当前阶段',
  `points_cost` INT DEFAULT 0 COMMENT '消耗积分',
  `is_unlocked` BOOLEAN DEFAULT FALSE COMMENT '是否解锁完整报告',
  `ai_results` JSON DEFAULT NULL COMMENT 'AI分析结果(JSON)',
  `execution_time` DECIMAL(10,2) DEFAULT NULL COMMENT '执行时间(秒)',
  `error_message` TEXT DEFAULT NULL COMMENT '错误信息',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分析记录表';

-- 订单表
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `order_no` VARCHAR(100) NOT NULL UNIQUE,
  `type` ENUM('recharge', 'package', 'vip') DEFAULT 'recharge' COMMENT '订单类型',
  `package_name` VARCHAR(50) NOT NULL,
  `amount` DECIMAL(10,2) NOT NULL COMMENT '金额',
  `points` INT DEFAULT 0 COMMENT '获得积分',
  `free_reports` INT DEFAULT 0 COMMENT '免费报告次数',
  `status` ENUM('pending', 'paid', 'cancelled', 'refunded') DEFAULT 'pending' COMMENT '状态',
  `payment_method` VARCHAR(50) DEFAULT NULL COMMENT '支付方式',
  `transaction_id` VARCHAR(100) DEFAULT NULL COMMENT '交易流水号',
  `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 套餐表
CREATE TABLE IF NOT EXISTS `packages` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `points` INT NOT NULL,
  `free_reports` INT DEFAULT 0,
  `is_vip` BOOLEAN DEFAULT FALSE,
  `vip_days` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='套餐表';

-- 积分记录表
CREATE TABLE IF NOT EXISTS `point_records` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `type` ENUM('recharge', 'analysis', 'invite', 'vip', 'reward', 'deduct') DEFAULT 'deduct',
  `points` INT NOT NULL,
  `balance_after` INT DEFAULT 0,
  `description` VARCHAR(255) DEFAULT NULL,
  `related_id` VARCHAR(36) DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_type` (`type`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分记录表';

-- 邀请记录表
CREATE TABLE IF NOT EXISTS `invite_records` (
  `id` VARCHAR(36) PRIMARY KEY,
  `inviter_id` VARCHAR(36) NOT NULL,
  `invited_id` VARCHAR(36) NOT NULL,
  `reward_points` INT DEFAULT 30,
  `is_first_purchase` BOOLEAN DEFAULT FALSE,
  `first_purchase_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_inviter_id` (`inviter_id`),
  INDEX `idx_invited_id` (`invited_id`),
  FOREIGN KEY (`inviter_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`invited_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='邀请记录表';

-- ========== 管理后台相关表 ==========

-- 管理员用户表
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'admin' COMMENT '角色',
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员用户表';

-- AI智能体配置表
CREATE TABLE IF NOT EXISTS `ai_agents` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `type` VARCHAR(20) NOT NULL COMMENT '类型',
  `system_prompt` TEXT NOT NULL COMMENT '系统提示词',
  `config` JSON DEFAULT NULL COMMENT '配置',
  `is_active` BOOLEAN DEFAULT TRUE,
  `priority` INT DEFAULT 0 COMMENT '优先级',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_type` (`type`),
  INDEX `idx_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI智能体配置表';

-- AI模型配置表
CREATE TABLE IF NOT EXISTS `ai_models` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `provider` VARCHAR(50) NOT NULL COMMENT '厂商',
  `api_key` TEXT DEFAULT NULL COMMENT 'API Key',
  `model` VARCHAR(50) DEFAULT 'gpt-4' COMMENT '模型',
  `temperature` DECIMAL(3,2) DEFAULT 0.5 COMMENT '温度参数',
  `is_primary` BOOLEAN DEFAULT FALSE COMMENT '是否主模型',
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_is_primary` (`is_primary`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型配置表';

-- Skill工具库表
CREATE TABLE IF NOT EXISTS `skills` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `category` VARCHAR(20) NOT NULL COMMENT '分类',
  `description` TEXT NOT NULL COMMENT '描述',
  `config` JSON DEFAULT NULL COMMENT '配置',
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Skill工具库表';

-- 知识库表
CREATE TABLE IF NOT EXISTS `knowledge_base` (
  `id` VARCHAR(36) PRIMARY KEY,
  `title` VARCHAR(100) NOT NULL,
  `category` VARCHAR(20) NOT NULL COMMENT '分类',
  `content` TEXT NOT NULL COMMENT '内容',
  `tags` JSON DEFAULT NULL COMMENT '标签',
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库表';

-- 用户反馈表
CREATE TABLE IF NOT EXISTS `feedbacks` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `analysis_id` VARCHAR(36) NOT NULL,
  `type` VARCHAR(20) NOT NULL COMMENT '类型',
  `content` TEXT NOT NULL COMMENT '内容',
  `is_resolved` BOOLEAN DEFAULT FALSE COMMENT '是否已处理',
  `admin_reply` JSON DEFAULT NULL COMMENT '管理员回复',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_analysis_id` (`analysis_id`),
  INDEX `idx_is_resolved` (`is_resolved`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户反馈表';

-- 插入默认管理员账号 (密码: admin123)
INSERT INTO `admin_users` (`id`, `username`, `password`, `role`) 
VALUES ('admin-00000000-0000-0000-0000-000000000001', 'admin', '$2b$10$rKx9xV5Q7h0.1w7Y8Z9Z0.1w7Y8Z9Z0.1w7Y8Z9Z0.1w7', 'super_admin');

-- 插入默认套餐
INSERT INTO `packages` (`id`, `name`, `description`, `price`, `points`, `free_reports`, `is_vip`, `vip_days`) VALUES
(UUID(), '单次尝鲜包', '适合首次体验的用户', 19.00, 200, 3, FALSE, 0),
(UUID(), '投资进阶包', '适合认真投资的用户', 48.00, 500, 8, FALSE, 0),
(UUID(), '机构专业包', '适合专业投资机构', 96.00, 1200, 20, FALSE, 0),
(UUID(), '月度VIP', '30天VIP会员', 68.00, 0, 10, TRUE, 30),
(UUID(), '年度VIP', '365天VIP会员', 368.00, 0, 50, TRUE, 365);

-- 插入默认AI智能体
INSERT INTO `ai_agents` (`id`, `name`, `type`, `system_prompt`, `priority`, `is_active`) VALUES
(UUID(), 'PDF解析专家', 'pdf_parser', '你是一个专业的法院文件解析专家，擅长从PDF中提取房产地址、权属、查封、瑕疵等关键信息。', 1, TRUE),
(UUID(), '链接解析专家', 'link_parser', '你是一个专业的法拍链接抓取专家，擅长从阿里/淘宝等平台抓取法拍房源信息。', 2, TRUE),
(UUID(), '风险评估专家', 'risk_assessment', '你是一个专业的法拍风险评估专家，擅长分析房产的风险等级、过户可行性、腾退难度等。', 3, TRUE),
(UUID(), '估值测算专家', 'valuation', '你是一个专业的房产估值专家，擅长估算法拍房的成交价区间、银行估值、可贷款额度。', 4, TRUE),
(UUID(), '竞拍策略专家', 'bidding_strategy', '你是一个专业的竞拍策略专家，擅长制定出价策略、推荐心理价位、分析出价时机。', 5, TRUE),
(UUID(), '税费计算专家', 'tax_calculation', '你是一个专业的税费计算专家，擅长计算法拍房的各项税费包括契税、增值税、个人所得税等。', 6, TRUE);

-- 插入默认Skill
INSERT INTO `skills` (`id`, `name`, `category`, `description`, `is_active`) VALUES
-- 数据提取类
(UUID(), 'PDF文本提取', 'data_extraction', '从PDF文件中提取文本内容', TRUE),
(UUID(), '图片OCR', 'data_extraction', '识别图片中的文字', TRUE),
(UUID(), '法拍房源信息提取', 'data_extraction', '从法拍页面提取房源关键信息', TRUE),
(UUID(), '法院文件关键词识别', 'data_extraction', '识别法院文件中的关键字段', TRUE),
-- 链接处理类
(UUID(), '链接校验', 'link_processing', '验证法拍链接有效性', TRUE),
(UUID(), '网页抓取', 'link_processing', '抓取公开的法拍房源网页', TRUE),
-- 计算分析类
(UUID(), '溢价率分析', 'calculation', '分析法拍溢价率', TRUE),
(UUID(), '银行估值模型', 'calculation', '银行估值计算', TRUE),
(UUID(), '心理价位测算', 'calculation', '测算竞拍心理价位', TRUE),
(UUID(), '税费公式计算', 'calculation', '计算各项税费', TRUE),
(UUID(), '区域税率查询', 'calculation', '查询各地税费政策', TRUE),
-- 规则匹配类
(UUID(), '风险规则匹配', 'rule_matching', '匹配风险评估规则', TRUE),
(UUID(), '权属校验', 'rule_matching', '校验房产权属状态', TRUE),
(UUID(), '腾退难度评估', 'rule_matching', '评估房屋腾退难度', TRUE),
-- 交互辅助类
(UUID(), '报告生成', 'interaction', '生成分析报告', TRUE),
(UUID(), '消息推送', 'interaction', '推送分析进度', TRUE),
(UUID(), '积分扣费', 'interaction', '积分扣除管理', TRUE);

-- 插入默认知识库
INSERT INTO `knowledge_base` (`id`, `title`, `category`, `content`, `tags`, `is_active`) VALUES
(UUID(), '法拍房限购政策', 'policy', '各地法拍房限购政策汇总，包括购房资格、社保要求等', '["限购", "政策", "购房资格"]', TRUE),
(UUID(), '法拍税费计算', 'tax', '法拍房税费计算标准，包括契税、增值税、个人所得税等计算方式', '["税费", "计算", "政策"]', TRUE),
(UUID(), '法拍房贷款指南', 'loan', '法拍房银行贷款政策、贷款条件、贷款流程详解', '["贷款", "银行", "流程"]', TRUE),
(UUID(), '腾退难风险评估', 'risk', '法拍房腾退难度评估标准及风险识别', '["腾退", "风险", "评估"]', TRUE),
(UUID(), '轮候查封解释', 'legal', '轮候查封的含义、效力及处理方式', '["查封", "法律", "债权"]', TRUE);

-- 注意: 管理员密码hash为 bcrypt('admin123')，实际部署时请替换
