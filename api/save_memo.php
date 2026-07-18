<?php
/**
 * 备忘录新增/更新接口
 * 请求方式：POST（x-www-form-urlencoded）
 * 参数：
 *   id          int     备忘ID（有则更新，无则新增）
 *   title       string  标题（必填）
 *   content     string  内容（必填）
 *   category    string  分类
 *   remind_time string  提醒时间（格式：Y-m-d H:i:s）
 *   status      int     状态（0待办/1已完成，更新时可用）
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

// 获取POST参数
$id         = isset($_POST['id']) && $_POST['id'] !== '' ? intval($_POST['id']) : null;
$title      = isset($_POST['title']) ? trim($_POST['title']) : '';
$content    = isset($_POST['content']) ? trim($_POST['content']) : '';
$category   = isset($_POST['category']) ? trim($_POST['category']) : '默认';
$remindTime = isset($_POST['remind_time']) && $_POST['remind_time'] !== ''
              ? $_POST['remind_time'] : null;
$status     = isset($_POST['status']) ? intval($_POST['status']) : 0;

// 表单验证
$errors = [];

if ($title === '') {
    $errors[] = '标题不能为空';
}
if ($content === '') {
    $errors[] = '内容不能为空';
}
// 提醒时间不能早于当前时间
if ($remindTime !== null) {
    $remindTs  = strtotime($remindTime);
    $currentTs = time();
    if ($remindTs !== false && $remindTs < $currentTs) {
        $errors[] = '提醒时间不能早于当前时间';
    }
}

if (!empty($errors)) {
    echo json_encode([
        'code'    => 400,
        'message' => implode('；', $errors),
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = Database::getConnection();

    if ($id === null) {
        // ---------- 新增 ----------
        $sql  = "INSERT INTO memos (title, content, category, remind_time, status)
                 VALUES (:title, :content, :category, :remind_time, :status)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':title'       => $title,
            ':content'     => $content,
            ':category'    => $category,
            ':remind_time' => $remindTime,
            ':status'      => $status
        ]);
        $newId = $pdo->lastInsertId();

        echo json_encode([
            'code'    => 200,
            'message' => '添加成功',
            'data'    => ['id' => $newId]
        ], JSON_UNESCAPED_UNICODE);

    } else {
        // ---------- 更新 ----------
        $sql  = "UPDATE memos
                 SET title       = :title,
                     content     = :content,
                     category    = :category,
                     remind_time = :remind_time,
                     status      = :status
                 WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':title'       => $title,
            ':content'     => $content,
            ':category'    => $category,
            ':remind_time' => $remindTime,
            ':status'      => $status,
            ':id'          => $id
        ]);

        echo json_encode([
            'code'    => 200,
            'message' => '更新成功',
            'data'    => ['id' => $id]
        ], JSON_UNESCAPED_UNICODE);
    }

} catch (PDOException $e) {
    echo json_encode([
        'code'    => 500,
        'message' => '保存失败：' . $e->getMessage(),
        'data'    => null
    ], JSON_UNESCAPED_UNICODE);
}
