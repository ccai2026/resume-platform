/**
 * 实用性增强功能
 * - 简历完整度分析
 * - 拖拽排序
 * - 分屏编辑预览
 * - 快速跳转菜单
 */

// ============================================
// 简历完整度分析器
// ============================================

class ResumeCompleteness {
    constructor(quillEditor, titleInput) {
        this.quillEditor = quillEditor;
        this.titleInput = titleInput;
        this.indicator = null;
        this.init();
    }

    init() {
        // 创建完整度指示器
        this.indicator = document.createElement('div');
        this.indicator.className = 'completeness-indicator';
        this.indicator.innerHTML = `
            <div class="completeness-header">
                <span class="completeness-label">简历完整度</span>
                <span class="completeness-percentage">0%</span>
            </div>
            <div class="completeness-bar">
                <div class="completeness-fill"></div>
            </div>
            <div class="completeness-tips">
                <div class="tip-item">
                    <i class="bi bi-circle"></i>
                    <span>添加标题</span>
                </div>
                <div class="tip-item">
                    <i class="bi bi-circle"></i>
                    <span>填写基本信息</span>
                </div>
                <div class="tip-item">
                    <i class="bi bi-circle"></i>
                    <span>添加工作经历</span>
                </div>
                <div class="tip-item">
                    <i class="bi bi-circle"></i>
                    <span>添加教育背景</span>
                </div>
                <div class="tip-item">
                    <i class="bi bi-circle"></i>
                    <span>添加技能描述</span>
                </div>
            </div>
        `;

        // 插入到页面
        const form = document.querySelector('form');
        if (form) {
            form.insertBefore(this.indicator, form.firstChild);
        }

        // 监听内容变化
        if (this.quillEditor) {
            this.quillEditor.on('text-change', () => this.update());
        }
        if (this.titleInput) {
            this.titleInput.addEventListener('input', () => this.update());
        }

        // 初始更新
        this.update();
    }

    update() {
        const analysis = this.analyze();
        const percentage = analysis.percentage;

        // 更新进度条
        const fill = this.indicator.querySelector('.completeness-fill');
        const percentageText = this.indicator.querySelector('.completeness-percentage');
        
        fill.style.width = percentage + '%';
        percentageText.textContent = Math.round(percentage) + '%';

        // 更新颜色
        if (percentage < 40) {
            fill.style.background = 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)';
        } else if (percentage < 70) {
            fill.style.background = 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)';
        } else {
            fill.style.background = 'linear-gradient(90deg, #10b981 0%, #059669 100%)';
        }

        // 更新提示项
        const tips = this.indicator.querySelectorAll('.tip-item');
        analysis.items.forEach((item, index) => {
            if (tips[index]) {
                const icon = tips[index].querySelector('i');
                if (item.completed) {
                    icon.className = 'bi bi-check-circle-fill';
                    icon.style.color = '#10b981';
                    tips[index].style.opacity = '0.6';
                } else {
                    icon.className = 'bi bi-circle';
                    icon.style.color = '#94a3b8';
                    tips[index].style.opacity = '1';
                }
            }
        });
    }

    analyze() {
        const title = this.titleInput ? this.titleInput.value : '';
        const content = this.quillEditor ? this.quillEditor.getText() : '';
        
        const items = [
            {
                name: '标题',
                completed: title.length >= 5,
                weight: 20
            },
            {
                name: '基本信息',
                completed: this.hasSection(content, ['姓名', '电话', '邮箱', '联系']),
                weight: 20
            },
            {
                name: '工作经历',
                completed: this.hasSection(content, ['工作', '经历', '公司', '职位']),
                weight: 25
            },
            {
                name: '教育背景',
                completed: this.hasSection(content, ['教育', '学历', '大学', '学校']),
                weight: 20
            },
            {
                name: '技能',
                completed: this.hasSection(content, ['技能', '专业', '掌握', '熟悉']),
                weight: 15
            }
        ];

        const completedWeight = items
            .filter(item => item.completed)
            .reduce((sum, item) => sum + item.weight, 0);

        return {
            items,
            percentage: completedWeight,
            score: completedWeight
        };
    }

    hasSection(content, keywords) {
        const lowerContent = content.toLowerCase();
        return keywords.some(keyword => lowerContent.includes(keyword));
    }
}

// ============================================
// 拖拽排序功能
// ============================================

class DragSort {
    constructor(selector = '.modern-table tbody') {
        this.container = document.querySelector(selector);
        this.draggedElement = null;
        this.init();
    }

    init() {
        if (!this.container) return;

        const rows = this.container.querySelectorAll('tr');
        rows.forEach(row => {
            row.draggable = true;
            row.style.cursor = 'move';

            row.addEventListener('dragstart', (e) => this.handleDragStart(e));
            row.addEventListener('dragover', (e) => this.handleDragOver(e));
            row.addEventListener('drop', (e) => this.handleDrop(e));
            row.addEventListener('dragend', (e) => this.handleDragEnd(e));
        });
    }

    handleDragStart(e) {
        this.draggedElement = e.target;
        e.target.style.opacity = '0.5';
        e.dataTransfer.effectAllowed = 'move';
    }

    handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';

        const target = e.target.closest('tr');
        if (target && target !== this.draggedElement) {
            const rect = target.getBoundingClientRect();
            const midpoint = rect.top + rect.height / 2;
            
            if (e.clientY < midpoint) {
                target.parentNode.insertBefore(this.draggedElement, target);
            } else {
                target.parentNode.insertBefore(this.draggedElement, target.nextSibling);
            }
        }

        return false;
    }

    handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }
        return false;
    }

    handleDragEnd(e) {
        e.target.style.opacity = '1';
        
        // 保存新顺序
        this.saveOrder();
        
        toast.success('排序已更新');
    }

    saveOrder() {
        const rows = this.container.querySelectorAll('tr');
        const order = Array.from(rows).map((row, index) => ({
            id: row.dataset.id,
            position: index
        }));
        
        // 保存到 localStorage
        localStorage.setItem('resume_order', JSON.stringify(order));
    }

    loadOrder() {
        const savedOrder = localStorage.getItem('resume_order');
        if (!savedOrder) return;

        try {
            const order = JSON.parse(savedOrder);
            const rows = Array.from(this.container.querySelectorAll('tr'));
            
            order.forEach(item => {
                const row = rows.find(r => r.dataset.id === item.id);
                if (row) {
                    this.container.appendChild(row);
                }
            });
        } catch (e) {
            console.error('加载排序失败:', e);
        }
    }
}

// ============================================
// 分屏编辑预览
// ============================================

class SplitView {
    constructor() {
        this.isActive = false;
        this.previewPane = null;
        this.init();
    }

    init() {
        // 检查是否在编辑页面
        const editorContainer = document.querySelector('#editor');
        if (!editorContainer) return;

        // 创建切换按钮
        const toggleButton = document.createElement('button');
        toggleButton.type = 'button';
        toggleButton.className = 'btn btn-outline-light btn-sm split-view-toggle';
        toggleButton.innerHTML = '<i class="bi bi-layout-split"></i> 分屏预览';
        toggleButton.style.cssText = 'position: fixed; top: 100px; right: 24px; z-index: 1000;';
        
        toggleButton.addEventListener('click', () => this.toggle());
        document.body.appendChild(toggleButton);
    }

    toggle() {
        if (this.isActive) {
            this.disable();
        } else {
            this.enable();
        }
    }

    enable() {
        const editorContainer = document.querySelector('#editor').closest('.glass-card');
        if (!editorContainer) return;

        // 创建预览面板
        this.previewPane = document.createElement('div');
        this.previewPane.className = 'glass-card split-preview-pane';
        this.previewPane.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="mb-0">实时预览</h6>
                <button class="btn btn-sm btn-outline-light" onclick="splitView.disable()">
                    <i class="bi bi-x"></i>
                </button>
            </div>
            <div class="preview-content resume-content-display"></div>
        `;

        // 调整布局
        const container = editorContainer.parentElement;
        container.style.display = 'grid';
        container.style.gridTemplateColumns = '1fr 1fr';
        container.style.gap = '1.5rem';
        
        container.appendChild(this.previewPane);

        // 实时更新预览
        const quill = window.quill || document.querySelector('#editor').__quill;
        if (quill) {
            const updatePreview = () => {
                const content = quill.root.innerHTML;
                this.previewPane.querySelector('.preview-content').innerHTML = content;
            };

            quill.on('text-change', updatePreview);
            updatePreview();
        }

        this.isActive = true;
        
        // 更新按钮
        const toggleButton = document.querySelector('.split-view-toggle');
        toggleButton.innerHTML = '<i class="bi bi-x-lg"></i> 关闭分屏';
        
        toast.success('分屏预览已启用');
    }

    disable() {
        if (this.previewPane) {
            const container = this.previewPane.parentElement;
            container.style.display = '';
            container.style.gridTemplateColumns = '';
            container.style.gap = '';
            this.previewPane.remove();
            this.previewPane = null;
        }

        this.isActive = false;

        // 更新按钮
        const toggleButton = document.querySelector('.split-view-toggle');
        if (toggleButton) {
            toggleButton.innerHTML = '<i class="bi bi-layout-split"></i> 分屏预览';
        }

        toast.info('分屏预览已关闭');
    }
}

// ============================================
// 快速跳转菜单
// ============================================

class QuickMenu {
    constructor() {
        this.menu = null;
        this.isOpen = false;
        this.init();
    }

    init() {
        // 创建快速菜单
        this.menu = document.createElement('div');
        this.menu.className = 'quick-menu';
        this.menu.innerHTML = `
            <div class="quick-menu-trigger" title="快速菜单 (Q)">
                <i class="bi bi-lightning-charge-fill"></i>
            </div>
            <div class="quick-menu-items">
                <a href="/resumes/create" class="quick-menu-item" title="创建简历 (N)">
                    <i class="bi bi-plus-circle"></i>
                    <span>新建</span>
                </a>
                <a href="/resumes" class="quick-menu-item" title="简历列表 (L)">
                    <i class="bi bi-list-ul"></i>
                    <span>列表</span>
                </a>
                <button class="quick-menu-item" onclick="window.scrollTo({top: 0, behavior: 'smooth'})" title="返回顶部 (T)">
                    <i class="bi bi-arrow-up"></i>
                    <span>顶部</span>
                </button>
                <button class="quick-menu-item" onclick="quickMenu.toggleTheme()" title="切换主题 (D)">
                    <i class="bi bi-moon-stars"></i>
                    <span>主题</span>
                </button>
                <button class="quick-menu-item" onclick="quickMenu.showHelp()" title="帮助 (H)">
                    <i class="bi bi-question-circle"></i>
                    <span>帮助</span>
                </button>
            </div>
        `;
        document.body.appendChild(this.menu);

        // 绑定事件
        const trigger = this.menu.querySelector('.quick-menu-trigger');
        trigger.addEventListener('click', () => this.toggle());

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            // Q 键打开菜单
            if (e.key === 'q' && !e.ctrlKey && !e.metaKey && !this.isTyping()) {
                e.preventDefault();
                this.toggle();
            }
            // ESC 关闭菜单
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });

        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.menu.contains(e.target)) {
                this.close();
            }
        });
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        this.menu.classList.add('active');
        this.isOpen = true;
    }

    close() {
        this.menu.classList.remove('active');
        this.isOpen = false;
    }

    isTyping() {
        const activeElement = document.activeElement;
        return activeElement.tagName === 'INPUT' || 
               activeElement.tagName === 'TEXTAREA' ||
               activeElement.contentEditable === 'true';
    }

    toggleTheme() {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        toast.success(isLight ? '已切换到浅色主题' : '已切换到深色主题');
        this.close();
    }

    showHelp() {
        const helpContent = `
            <div class="help-modal-content">
                <h5 class="mb-3">快捷键帮助</h5>
                <div class="shortcut-list">
                    <div class="shortcut-item">
                        <kbd>Q</kbd>
                        <span>打开快速菜单</span>
                    </div>
                    <div class="shortcut-item">
                        <kbd>Ctrl</kbd> + <kbd>S</kbd>
                        <span>保存简历</span>
                    </div>
                    <div class="shortcut-item">
                        <kbd>Ctrl</kbd> + <kbd>N</kbd>
                        <span>新建简历</span>
                    </div>
                    <div class="shortcut-item">
                        <kbd>ESC</kbd>
                        <span>关闭菜单/对话框</span>
                    </div>
                    <div class="shortcut-item">
                        <kbd>D</kbd>
                        <span>切换深色/浅色主题</span>
                    </div>
                </div>
            </div>
        `;

        const overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="glass-card" style="max-width: 500px; padding: 2rem;">
                ${helpContent}
                <button class="btn btn-gradient w-100 mt-3" onclick="this.closest('.loading-overlay').remove()">
                    关闭
                </button>
            </div>
        `;
        document.body.appendChild(overlay);
        this.close();
    }
}

// ============================================
// 全局键盘快捷键
// ============================================

class KeyboardShortcuts {
    constructor() {
        this.init();
    }

    init() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + N: 新建简历
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                if (!this.isTyping()) {
                    e.preventDefault();
                    window.location.href = '/resumes/create';
                }
            }

            // D: 切换主题
            if (e.key === 'd' && !e.ctrlKey && !e.metaKey && !this.isTyping()) {
                e.preventDefault();
                document.body.classList.toggle('light-theme');
                const isLight = document.body.classList.contains('light-theme');
                localStorage.setItem('theme', isLight ? 'light' : 'dark');
                toast.success(isLight ? '已切换到浅色主题' : '已切换到深色主题');
            }

            // T: 返回顶部
            if (e.key === 't' && !e.ctrlKey && !e.metaKey && !this.isTyping()) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    isTyping() {
        const activeElement = document.activeElement;
        return activeElement.tagName === 'INPUT' || 
               activeElement.tagName === 'TEXTAREA' ||
               activeElement.contentEditable === 'true';
    }
}

// ============================================
// 初始化所有实用功能
// ============================================

let resumeCompleteness, dragSort, splitView, quickMenu, keyboardShortcuts;

function initPracticalEnhancements() {
    // 快速菜单
    quickMenu = new QuickMenu();
    console.log('✨ 快速菜单已启用');

    // 键盘快捷键
    keyboardShortcuts = new KeyboardShortcuts();
    console.log('✨ 键盘快捷键已启用');

    // 分屏预览（仅编辑页面）
    if (document.querySelector('#editor')) {
        splitView = new SplitView();
        console.log('✨ 分屏预览已启用');
    }

    // 拖拽排序（仅列表页面）
    if (document.querySelector('.modern-table tbody')) {
        dragSort = new DragSort();
        dragSort.loadOrder();
        console.log('✨ 拖拽排序已启用');
    }

    // 简历完整度（仅编辑/创建页面）
    const quillEditor = window.quill;
    const titleInput = document.querySelector('input[name="title"]');
    if (quillEditor && titleInput) {
        resumeCompleteness = new ResumeCompleteness(quillEditor, titleInput);
        console.log('✨ 完整度分析已启用');
    }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPracticalEnhancements);
} else {
    initPracticalEnhancements();
}

// 导出到全局
window.resumeCompleteness = resumeCompleteness;
window.dragSort = dragSort;
window.splitView = splitView;
window.quickMenu = quickMenu;
