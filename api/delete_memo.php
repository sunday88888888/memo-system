<?php
/**
 * 备忘录删除接口
 * 请求方式：POST
 * 参数：
 *   id  int  备忘ID
 * 返回：标准JSON {code, message, data}
 */

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'code'    => 405,
        'message' => '仅支持POST请求',
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;

if ($id <= 0) {
    echo json_encode([
        'code'    => 400,
        'message' => '无效的备忘ID',
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = Database::getConnection();

    // 先检查记录是否存在
    $checkSql  = "SELECT id FROM memos WHERE id = :id";
    $checkStmt = $pdo->prepare($checkSql);
    $checkStmt->execute([':id' => $id]);

    if (!$checkStmt->fetch()) {
        echo json_encode([
            'code'    => 404,
            'message' => '该备忘不存在',
            'data'    => null
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 执行删除
    $sql  = "DELETE FROM memos WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $id]);

    echo json_encode([
        'code'    => 200,
        'message' => '删除成功',
        'data'    => ['id' => $id]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    echo json_encode([
        'code'    => 500,
        'message' => '删除失败：' . $e->getMessage(),
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
}
