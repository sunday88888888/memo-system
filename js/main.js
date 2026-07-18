/**
 * main.js
 * 入口文件：初始化Controller，启动应用
 */

document.addEventListener('DOMContentLoaded', () => {
    // 创建Model（纯类）和View实例
    const model = MemoModel;
    const view  = new MemoView(null);  // 回调在Controller中注入

    // 创建Controller（自动完成回调绑定）
    const controller = new MemoController(model, view);

    // 启动应用
    controller.init();
});
