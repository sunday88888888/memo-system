/**
 * MemoModel.js
 * Model层：封装所有axios请求，仅负责数据通信和格式化
 * 禁止操作DOM！所有方法均为纯数据操作
 */

class MemoModel
{
    /**
     * 获取备忘录列表（支持分页、搜索、筛选）
     * @param {number} page     页码
     * @param {number} limit   每页条数
     * @param {string} keyword 搜索关键词
     * @param {string} category 分类筛选
     * @return {Promise<object>} 标准响应 {code, message, data}
     */
    static async getList(page = 1, limit = 10, keyword = '', category = '')
    {
        const params = new URLSearchParams({
            page,
            limit,
            keyword,
            category
        });

        const response = await axios.get(`/api/get_memos.php?${params.toString()}`);
        return response.data;
    }

    /**
     * 新增备忘录
     * @param {object} memoData { title, content, category, remindTime, status }
     * @return {Promise<object>} 标准响应
     */
    static async add(memoData)
    {
        const formData = new URLSearchParams();
        formData.append('title',       memoData.title);
        formData.append('content',     memoData.content);
        formData.append('category',    memoData.category || '默认');
        formData.append('remind_time',  memoData.remindTime || '');
        formData.append('status',      memoData.status !== undefined ? memoData.status : 0);

        const response = await axios.post('/api/save_memo.php', formData);
        return response.data;
    }

    /**
     * 更新备忘录
     * @param {object} memoData { id, title, content, category, remindTime, status }
     * @return {Promise<object>} 标准响应
     */
    static async update(memoData)
    {
        const formData = new URLSearchParams();
        formData.append('id',          memoData.id);
        formData.append('title',       memoData.title);
        formData.append('content',     memoData.content);
        formData.append('category',    memoData.category || '默认');
        formData.append('remind_time',  memoData.remindTime || '');
        formData.append('status',      memoData.status !== undefined ? memoData.status : 0);

        const response = await axios.post('/api/save_memo.php', formData);
        return response.data;
    }

    /**
     * 删除备忘录
     * @param {number} id 备忘ID
     * @return {Promise<object>} 标准响应
     */
    static async delete(id)
    {
        const formData = new URLSearchParams();
        formData.append('id', id);

        const response = await axios.post('/api/delete_memo.php', formData);
        return response.data;
    }
}
