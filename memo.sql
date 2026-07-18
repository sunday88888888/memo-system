-- 个人备忘录管理系统 - 建表SQL
CREATE DATABASE IF NOT EXISTS memo_db DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE memo_db;

DROP TABLE IF EXISTS memos;
CREATE TABLE memos (
    id          INT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    title       VARCHAR(100) NOT NULL COMMENT '标题',
    content     TEXT NOT NULL COMMENT '内容',
    category    VARCHAR(50) DEFAULT '默认' COMMENT '分类',
    remind_time DATETIME COMMENT '提醒时间',
    status      TINYINT(1) DEFAULT 0 COMMENT '状态：0待办，1已完成',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='备忘录表';
