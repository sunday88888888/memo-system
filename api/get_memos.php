<?php
/**
 * 备忘录列表接口
 * 支持：分页、按标题模糊搜索、按分类筛选
 * 请求方式：GET
 * 参数：
 *   page     int     页码（默认1）
 *   limit    int     每页条数（默认10）
 *   keyword  string  搜索关键词（标题模糊匹配）
 *   category string  分类筛选
 * 返回：标准JSON {code, message, data}
 */

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');

// 获取请求参数
$page     = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
$limit    = isset($_GET['limit']) ? max(1, intval($_GET['limit'])) : 10;
$keyword  = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';
$category = isset($_GET['category']) ? trim($_GET['category']) : '';

$offset = ($page - 1) * $limit;

try {
    $pdo = Database::getConnection();

    // 构建动态SQL条件
    $where  = [];
    $params = [];

    if ($keyword !== '') {
        $where[] = 'title LIKE :keyword';
        $params[':keyword'] = '%' . $keyword . '%';
    }
    if ($category !== '') {
        $where[] = 'category = :category';
        $params[':category'] = $category;
    }

    $whereSql = '';
    if (!empty($where)) {
        $whereSql = 'WHERE ' . implode(' AND ', $where);
    }

    // 查询总数
    $countSql  = "SELECT COUNT(*) AS total FROM memos {$whereSql}";
    $countStmt = $pdo->prepare($countSql);
    $countStmt->execute($params);
    $total = (int) $countStmt->fetch()['total'];

    // 查询列表（按创建时间倒序）
    $listSql = "SELECT id, title, content, category, remind_time, status, created_at
                FROM memos
                {$whereSql}
                ORDER BY created_at DESC
                LIMIT :offset, :limit";
    $listStmt = $pdo->prepare($listSql);
    foreach ($params as $key => $val) {
        $listStmt->bindValue($key, $val);
    }
    $listStmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $listStmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $listStmt->execute();
    $list = $listStmt->fetchAll();

    // 查询所有分类（供前端筛选下拉框）
    $catSql  = "SELECT DISTINCT category FROM memos ORDER BY category";
    $catStmt = $pdo->query($catSql);
    $categories = $catStmt->fetchAll(PDO::FETCH_COLUMN);

    // 返回标准JSON
    echo json_encode([
        'code'    => 200,
        'message' => 'success',
        'data'    => [
            'list'       => $list,
            'total'      => $total,
            'page'       => $page,
            'limit'      => $limit,
            'categories' => $categories
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    echo json_encode([
        'code'    => 500,
        'message' => '查询失败：' . $e->getMessage(),
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
}
