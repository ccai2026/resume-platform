/**
 * 简历自动保存功能
 */

class ResumeAutoSave {
    constructor(resumeId, quillEditor) {
        this.resumeId = resumeId;
        this.quillEditor = quillEditor;
        this.autoSaveManager = null;
        this.hasUnsavedChanges = false;
        this.init();
    }

    init() {
        // 创建自动保存管理器
        this.autoSaveManager = new AutoSaveManager(
            () => this.save(),
            { delay: 2000 } // 2秒延迟
        );

        // 监听编辑器内容变化
        if (this.quillEditor) {
            this.quillEditor.on('text-change', () => {
                this.hasUnsavedChanges = true;
                this.autoSaveManager.trigger();
            });
        }

        // 监听标题输入框变化
        const titleInput = document.querySelector('input[name="title"]');
        if (titleInput) {
            titleInput.addEventListener('input', debounce(() => {
                this.hasUnsavedChanges = true;
                this.autoSaveManager.trigger();
            }, 500));
        }

        // 监听公开状态变化
        const isPublicCheckbox = document.querySelector('input[name="is_public"]');
        if (isPublicCheckbox) {
            isPublicCheckbox.addEventListener('change', () => {
                this.hasUnsavedChanges = true;
                this.autoSaveManager.trigger();
            });
        }

        // 页面离开前提示
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = '您有未保存的更改，确定要离开吗？';
                return e.returnValue;
            }
        });

        // 快捷键保存 (Ctrl+S / Cmd+S)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.manualSave();
            }
        });
    }

    async save() {
        const titleInput = document.querySelector('input[name="title"]');
        const isPublicCheckbox = document.querySelector('input[name="is_public"]');
        
        const data = {
            title: titleInput ? titleInput.value : '',
            content: this.quillEditor ? this.quillEditor.root.innerHTML : '',
            is_public: isPublicCheckbox ? isPublicCheckbox.checked : false
        };

        // 验证数据
        if (!data.title.trim()) {
            throw new Error('标题不能为空');
        }

        if (!data.content.trim() || data.content === '<p><br></p>') {
            throw new Error('内容不能为空');
        }

        // 发送保存请求
        const response = await fetch(`/resumes/${this.resumeId}/autosave`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error('保存失败');
        }

        const result = await response.json();
        
        if (result.success) {
            this.hasUnsavedChanges = false;
            return result;
        } else {
            throw new Error(result.message || '保存失败');
        }
    }

    async manualSave() {
        try {
            loading.show('正在保存...');
            await this.save();
            loading.hide();
            toast.success('保存成功！');
            this.hasUnsavedChanges = false;
        } catch (error) {
            loading.hide();
            toast.error('保存失败: ' + error.message);
        }
    }

    destroy() {
        if (this.autoSaveManager) {
            this.autoSaveManager.destroy();
        }
    }
}

// 导出到全局
window.ResumeAutoSave = ResumeAutoSave;
