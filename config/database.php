<?php
/**
 * 数据库连接配置文件
 * 封装PDO连接，统一返回PDO实例
 */

class Database
{
    /**
     * 获取PDO数据库连接实例
     * @return PDO
     */
    public static function getConnection()
    {
        // 数据库配置（请根据实际环境修改密码）
        $host     = 'localhost';
        $dbname   = 'memo_db';
        $username = 'root';
        $password = 'root';      // ← MySQL 密码是 root
        $charset  = 'utf8mb4';

        $dsn = "mysql:host={$host};dbname={$dbname};charset={$charset}";

        try {
            $pdo = new PDO($dsn, $username, $password);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            return $pdo;
        } catch (PDOException $e) {
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode([
                'code'    => 500,
                'message' => '数据库连接失败：' . $e->getMessage(),
                'data'    => null
            ]);
            exit;
        }
    }
}
