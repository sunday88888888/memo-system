# 个人备忘录管理系统

基于 PHP + MySQL + 原生 JavaScript 的备忘录 Web 应用，采用标准 MVC 架构。

## 功能

- ✅ 新增 / 编辑 / 删除备忘录
- ✅ 状态切换（待办 ↔ 已完成）
- ✅ 分类筛选 + 关键字搜索
- ✅ 分页展示
- ✅ 提醒时间设置
- ✅ 响应式布局（桌面 / 平板 / 手机）

## 技术栈

| 层次 | 技术 |
|---|---|
| 前端 | HTML5 + CSS3 + 原生 JavaScript（ES6）+ Axios |
| 后端 | PHP 7.3（内置开发服务器） |
| 数据库 | MySQL 5.7+（phpStudy Pro） |
| 驱动 | PDO（参数化查询，防 SQL 注入） |

## 快速开始

### 1. 环境要求

- PHP 7.3+
- MySQL 5.7+
- 浏览器

### 2. 初始化数据库

在 phpStudy / Navicat 中执行：

```sql
CREATE DATABASE memo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE memo_db;
SOURCE memo.sql;   -- 或直接导入 memo.sql 文件
```

默认连接信息：`host=localhost, port=3306, user=root, password=root`

> ⚠️ 如密码不同，请修改 `config/database.php` 中的 `$password`。

### 3. 启动 PHP 开发服务器

```bash
cd D:\php+js
php -S localhost:8000
```

然后浏览器访问 **http://localhost:8000**

> 注意：关闭终端即停止服务器，请保持终端窗口开启。

## 项目结构

```
D:\php+js\
├── index.html              # 单页应用入口
├── memo.sql                # 数据库建表脚本
│
├── api\                    # 后端 API 层
│   ├── get_memos.php       # 获取备忘录列表
│   ├── save_memo.php       # 新增 / 更新
│   └── delete_memo.php     # 删除
│
├── config\
│   └── database.php        # PDO 数据库连接
│
├── js\
│   ├── main.js             # 入口文件
│   ├── models\MemoModel.js    # Model：HTTP 请求
│   ├── views\MemoView.js      # View：DOM 渲染
│   └── controllers\MemoController.js  # Controller：业务逻辑
│
└── css\
    └── style.css           # 样式（含响应式）
```

## API 接口

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/get_memos.php` | GET | 获取列表，支持 `page` `limit` `keyword` `category` 参数 |
| `/api/save_memo.php` | POST | 新增（无 id）或更新（有 id）备忘录 |
| `/api/delete_memo.php` | POST | 删除，参数 `id` |

响应格式统一为：

```json
{ "code": 200, "message": "成功", "data": {...} }
```

## 端口说明

- **8000** — PHP 开发服务器
- **3306** — MySQL（phpStudy 默认）
