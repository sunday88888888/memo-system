/**
 * MemoController.js
 * Controller层：作为Model和View之间的桥梁
 * 接收View的事件通知 → 调用Model获取数据 → 交给View渲染
 */

class MemoController
{
    /**
     * 构造函数：初始化Model和View，绑定回调
     * @param {object} model Model层类
     * @param {object} view  View层实例
     */
    constructor(model, view)
    {
        this.model = model;
        this.view  = view;

        // 当前分页/筛选状态
        this.currentPage     = 1;
        this.currentLimit   = 10;
        this.currentKeyword  = '';
        this.currentCategory = '';

        // 注入View的回调函数（View通知Controller）
        this.view.callbacks = {
            onEdit         : this.onEdit.bind(this),
            onDelete       : this.onDelete.bind(this),
            onToggleStatus : this.onToggleStatus.bind(this),
            onPageChange   : this.onPageChange.bind(this),
            onSearch       : this.onSearch.bind(this),
            onSubmitForm   : this.onSubmitForm.bind(this),
            onCancelEdit   : this.onCancelEdit.bind(this)
        };
    }

    /**
     * 初始化：加载第一页数据
     */
    async init()
    {
        await this._loadData();
    }

    /**
     * 内部方法：调用Model获取数据，再交给View渲染
     */
    async _loadData()
    {
        try {
            const result = await this.model.getList(
                this.currentPage,
                this.currentLimit,
                this.currentKeyword,
                this.currentCategory
            );

            if (result.code === 200) {
                const data = result.data;
                this.view.renderList(data.list);
                this.view.renderPagination(data.page, data.total, data.limit);
                this.view.renderCategoryFilter(data.categories, this.currentCategory);
            } else {
                alert('加载失败：' + result.message);
            }
        } catch (error) {
            console.error('加载数据失败：', error);
            alert('网络错误，请稍后重试');
        }
    }

    /**
     * View回调：编辑按钮点击 → 填充表单
     * @param {number} id 备忘ID
     */
    async onEdit(id)
    {
        try {
            // 从列表数据中查找该条（避免额外请求）
            const result = await this.model.getList(1, 1000, '', '');
            if (result.code === 200) {
                const memo = result.data.list.find(item => item.id === id);
                if (memo) {
                    this.view.renderForm(memo);
                    // 平滑滚动到表单区域
                    document.getElementById('memoForm').scrollIntoView({ behavior: 'smooth' });
                }
            }
        } catch (error) {
            console.error('获取备忘详情失败：', error);
        }
    }

    /**
     * View回调：删除按钮点击（弹窗确认）
     * @param {number} id 备忘ID
     */
    async onDelete(id)
    {
        if (!confirm('确定要删除这条备忘录吗？删除后不可恢复！')) {
            return;
        }

        try {
            const result = await this.model.delete(id);
            if (result.code === 200) {
                alert('删除成功！');
                await this._loadData();
            } else {
                alert('删除失败：' + result.message);
            }
        } catch (error) {
            console.error('删除失败：', error);
            alert('网络错误，请稍后重试');
        }
    }

    /**
     * View回调：切换状态（待办 ↔ 已完成）
     * @param {number} id     备忘ID
     * @param {number} status 新状态值
     */
    async onToggleStatus(id, status)
    {
        try {
            // 从列表中获取原数据
            const result = await this.model.getList(1, 1000, '', '');
            if (result.code === 200) {
                const memo = result.data.list.find(item => item.id === id);
                if (memo) {
                    memo.status = status;
                    const saveResult = await this.model.update(memo);
                    if (saveResult.code === 200) {
                        await this._loadData();
                    } else {
                        alert('更新状态失败：' + saveResult.message);
                    }
                }
            }
        } catch (error) {
            console.error('切换状态失败：', error);
        }
    }

    /**
     * View回调：分页按钮点击
     * @param {number} page 目标页码
     */
    async onPageChange(page)
    {
        this.currentPage = page;
        await this._loadData();
    }

    /**
     * View回调：搜索/筛选
     * @param {string} keyword  搜索关键词
     * @param {string} category 分类
     */
    async onSearch(keyword, category)
    {
        this.currentKeyword  = keyword;
        this.currentCategory = category;
        this.currentPage     = 1;  // 搜索后重置到第一页
        await this._loadData();
    }

    /**
     * View回调：表单提交（新增或更新）
     */
    async onSubmitForm()
    {
        const formData = this.view.getFormData();

        // 前端表单验证（双重校验）
        if (!formData.title) {
            alert('标题不能为空');
            return;
        }
        if (!formData.content) {
            alert('内容不能为空');
            return;
        }
        if (formData.remindTime) {
            const remindTs  = new Date(formData.remindTime.replace(/-/g, '/')).getTime();
            const currentTs = Date.now();
            if (remindTs < currentTs) {
                alert('提醒时间不能早于当前时间');
                return;
            }
        }

        try {
            let result;
            if (formData.id) {
                // 更新
                result = await this.model.update(formData);
            } else {
                // 新增
                result = await this.model.add(formData);
            }

            if (result.code === 200) {
                alert(formData.id ? '更新成功！' : '添加成功！');
                this.view.renderForm(null);  // 重置表单
                await this._loadData();      // 刷新列表
            } else {
                alert((formData.id ? '更新失败：' : '添加失败：') + result.message);
            }
        } catch (error) {
            console.error('提交失败：', error);
            alert('网络错误，请稍后重试');
        }
    }

    /**
     * View回调：取消编辑
     */
    onCancelEdit()
    {
        this.view.renderForm(null);
    }
}
