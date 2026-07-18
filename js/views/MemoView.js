/**
 * MemoView.js
 * View层：封装渲染方法和事件绑定（使用事件委托）
 * 禁止发送HTTP请求！仅负责DOM操作和用户事件通知
 */

class MemoView
{
    /**
     * 构造函数：绑定View层所需的DOM容器引用
     * @param {object} callbacks { onEdit, onDelete, onToggleStatus, onPageChange, onSearch, onSubmitForm, onCancelEdit }
     */
    constructor(callbacks)
    {
        // DOM元素引用
        this.memoListEl       = document.getElementById('memoList');
        this.paginationEl     = document.getElementById('pagination');
        this.formEl           = document.getElementById('memoForm');
        this.searchInputEl    = document.getElementById('searchInput');
        this.categoryFilterEl = document.getElementById('categoryFilter');
        this.formTitleEl      = document.getElementById('formTitle');
        this.memoIdInputEl    = document.getElementById('memoId');
        this.titleInputEl     = document.getElementById('titleInput');
        this.contentInputEl   = document.getElementById('contentInput');
        this.categoryInputEl  = document.getElementById('categoryInput');
        this.remindTimeInputEl= document.getElementById('remindTimeInput');
        this.statusInputEl    = document.getElementById('statusInput');
        this.submitBtnEl      = document.getElementById('submitBtn');
        this.cancelBtnEl      = document.getElementById('cancelBtn');

        // 回调函数（由Controller注入）
        this.callbacks = callbacks;

        // 绑定事件委托
        this._bindEvents();
    }

    /**
     * 绑定所有用户事件（使用事件委托，减少监听器数量）
     */
    _bindEvents()
    {
        // 列表区域：编辑 / 删除 / 切换状态按钮（事件委托）
        this.memoListEl.addEventListener('click', (e) => {
            const editBtn   = e.target.closest('.btn-edit');
            const deleteBtn = e.target.closest('.btn-delete');
            const statusBtn = e.target.closest('.btn-toggle-status');

            if (editBtn) {
                this.callbacks.onEdit(parseInt(editBtn.dataset.id, 10));
            }
            if (deleteBtn) {
                this.callbacks.onDelete(parseInt(deleteBtn.dataset.id, 10));
            }
            if (statusBtn) {
                const id     = parseInt(statusBtn.dataset.id, 10);
                const status = statusBtn.dataset.status === '0' ? 1 : 0;
                this.callbacks.onToggleStatus(id, status);
            }
        });

        // 分页按钮（事件委托）
        this.paginationEl.addEventListener('click', (e) => {
            const pageBtn = e.target.closest('.page-btn');
            if (pageBtn && !pageBtn.classList.contains('disabled')) {
                this.callbacks.onPageChange(parseInt(pageBtn.dataset.page, 10));
            }
        });

        // 搜索按钮
        document.getElementById('searchBtn').addEventListener('click', () => {
            const keyword  = this.searchInputEl.value.trim();
            const category = this.categoryFilterEl.value;
            this.callbacks.onSearch(keyword, category);
        });

        // 搜索框回车触发搜索
        this.searchInputEl.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('searchBtn').click();
            }
        });

        // 表单提交（新增/更新）
        this.formEl.addEventListener('submit', (e) => {
            e.preventDefault();
            this.callbacks.onSubmitForm();
        });

        // 取消编辑按钮
        this.cancelBtnEl.addEventListener('click', () => {
            this.callbacks.onCancelEdit();
        });
    }

    /**
     * 渲染备忘录列表
     * @param {Array} list 备忘录数组
     */
    renderList(list)
    {
        if (!list || list.length === 0) {
            this.memoListEl.innerHTML = '<div class="empty-tip">暂无备忘录，快来添加一条吧！</div>';
            return;
        }

        const html = list.map(memo => {
            const statusText  = memo.status == 1 ? '已完成' : '待办';
            const statusClass = memo.status == 1 ? 'status-done' : 'status-pending';
            const toggleText  = memo.status == 1 ? '标记待办' : '标记完成';
            const remindTime  = memo.remind_time || '未设置';

            return `
                <div class="memo-card ${statusClass}" data-id="${memo.id}">
                    <div class="memo-header">
                        <span class="memo-title">${this._escapeHtml(memo.title)}</span>
                        <span class="memo-category">${this._escapeHtml(memo.category)}</span>
                    </div>
                    <div class="memo-body">${this._escapeHtml(memo.content)}</div>
                    <div class="memo-meta">
                        <span>提醒时间：${remindTime}</span>
                        <span class="${statusClass}">${statusText}</span>
                        <span>创建：${memo.created_at}</span>
                    </div>
                    <div class="memo-actions">
                        <button class="btn-edit" data-id="${memo.id}">编辑</button>
                        <button class="btn-toggle-status" data-id="${memo.id}" data-status="${memo.status}">${toggleText}</button>
                        <button class="btn-delete" data-id="${memo.id}">删除</button>
                    </div>
                </div>
            `;
        }).join('');

        this.memoListEl.innerHTML = html;
    }

    /**
     * 渲染分页组件
     * @param {number} currentPage 当前页码
     * @param {number} total        总条数
     * @param {number} limit        每页条数
     */
    renderPagination(currentPage, total, limit)
    {
        const totalPages = Math.ceil(total / limit);

        if (totalPages <= 1) {
            this.paginationEl.innerHTML = '';
            return;
        }

        let html = '';

        // 上一页
        html += `<button class="page-btn ${currentPage <= 1 ? 'disabled' : ''}" data-page="${currentPage - 1}">上一页</button>`;

        // 页码（最多显示5个）
        const startPage = Math.max(1, currentPage - 2);
        const endPage   = Math.min(totalPages, currentPage + 2);

        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                html += `<span class="page-ellipsis">...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += `<span class="page-ellipsis">...</span>`;
            }
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        // 下一页
        html += `<button class="page-btn ${currentPage >= totalPages ? 'disabled' : ''}" data-page="${currentPage + 1}">下一页</button>`;

        this.paginationEl.innerHTML = html;
    }

    /**
     * 渲染分类筛选下拉框
     * @param {Array}  categories      分类列表
     * @param {string} currentCategory 当前选中的分类
     */
    renderCategoryFilter(categories, currentCategory = '')
    {
        let html = '<option value="">全部分类</option>';
        categories.forEach(cat => {
            const selected = cat === currentCategory ? 'selected' : '';
            html += `<option value="${this._escapeHtml(cat)}" ${selected}>${this._escapeHtml(cat)}</option>`;
        });
        this.categoryFilterEl.innerHTML = html;
    }

    /**
     * 渲染表单（编辑时回填数据，新增时清空）
     * @param {object|null} memo 备忘对象（null表示新增模式）
     */
    renderForm(memo = null)
    {
        if (memo) {
            // 编辑模式：回填数据
            this.formTitleEl.textContent   = '编辑备忘录';
            this.memoIdInputEl.value      = memo.id;
            this.titleInputEl.value       = memo.title;
            this.contentInputEl.value      = memo.content;
            this.categoryInputEl.value    = memo.category;
            // datetime-local 格式：Y-m-dTH:i
            this.remindTimeInputEl.value  = memo.remind_time
                ? memo.remind_time.replace(' ', 'T').substring(0, 16)
                : '';
            this.statusInputEl.value       = memo.status;
            this.submitBtnEl.textContent   = '更新';
            this.cancelBtnEl.style.display = 'inline-block';
        } else {
            // 新增模式：清空表单
            this.formTitleEl.textContent   = '添加新备忘录';
            this.formEl.reset();
            this.memoIdInputEl.value      = '';
            this.statusInputEl.value      = 0;
            this.submitBtnEl.textContent   = '添加';
            this.cancelBtnEl.style.display = 'none';
        }
    }

    /**
     * 获取表单数据
     * @return {object} { id, title, content, category, remindTime, status }
     */
    getFormData()
    {
        const idVal = this.memoIdInputEl.value;
        return {
            id         : idVal !== '' ? parseInt(idVal, 10) : null,
            title      : this.titleInputEl.value.trim(),
            content    : this.contentInputEl.value.trim(),
            category   : this.categoryInputEl.value.trim() || '默认',
            remindTime : this.remindTimeInputEl.value
                ? this.remindTimeInputEl.value.replace('T', ' ') + ':00'
                : '',
            status     : parseInt(this.statusInputEl.value, 10)
        };
    }

    /**
     * HTML转义（防止XSS注入）
     * @param {string} str 原始字符串
     * @return {string} 转义后的字符串
     */
    _escapeHtml(str)
    {
        if (str === null || str === undefined) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}
