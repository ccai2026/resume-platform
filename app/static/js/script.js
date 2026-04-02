// 简历管理平台 - 前端脚本

// ==================== LocalStorage 安全封装 ====================
class SafeStorage {
    constructor(prefix = 'resume_') {
        this.prefix = prefix;
        this.isAvailable = this.checkAvailability();
    }

    checkAvailability() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('localStorage 不可用（可能是隐身模式）:', e);
            return false;
        }
    }

    getItem(key) {
        if (!this.isAvailable) return null;
        
        try {
            const item = localStorage.getItem(this.prefix + key);
            if (!item) return null;

            // 支持过期时间
            const data = JSON.parse(item);
            if (data.expires && Date.now() > data.expires) {
                this.removeItem(key);
                return null;
            }
            return data.value;
        } catch (e) {
            console.error('读取 localStorage 失败:', e);
            return null;
        }
    }

    setItem(key, value, expiresIn = null) {
        if (!this.isAvailable) return false;

        try {
            const data = {
                value: value,
                expires: expiresIn ? Date.now() + expiresIn : null
            };
            localStorage.setItem(this.prefix + key, JSON.stringify(data));
            return true;
        } catch (e) {
            // 处理容量溢出
            if (e.name === 'QuotaExceededError') {
                console.warn('localStorage 容量已满，尝试清理过期数据...');
                this.clearExpired();
                try {
                    localStorage.setItem(this.prefix + key, JSON.stringify({ value, expires: null }));
                    return true;
                } catch (e2) {
                    console.error('localStorage 容量不足，无法保存');
                    if (typeof toast !== 'undefined') {
                        toast.warning('存储空间不足，部分数据可能无法保存');
                    }
                }
            }
            return false;
        }
    }

    removeItem(key) {
        if (!this.isAvailable) return;
        try {
            localStorage.removeItem(this.prefix + key);
        } catch (e) {
            console.error('删除 localStorage 失败:', e);
        }
    }

    clearExpired() {
        if (!this.isAvailable) return;
        
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    try {
                        const item = JSON.parse(localStorage.getItem(key));
                        if (item.expires && Date.now() > item.expires) {
                            localStorage.removeItem(key);
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            });
        } catch (e) {
            console.error('清理过期数据失败:', e);
        }
    }

    clear() {
        if (!this.isAvailable) return;
        
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (e) {
            console.error('清空 localStorage 失败:', e);
        }
    }
}

// 全局存储实例
const storage = new SafeStorage('resume_');

// ==================== 主题切换功能 ====================
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const html = document.documentElement;
    
    // 从localStorage读取主题设置（使用安全封装）
    const savedTheme = storage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    // 主题切换事件
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            html.setAttribute('data-theme', newTheme);
            storage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            
            // 添加切换动画
            themeIcon.style.transform = 'rotate(360deg)';
            setTimeout(() => {
                themeIcon.style.transform = 'rotate(0deg)';
            }, 300);
        });
    }
    
    function updateThemeIcon(theme) {
        if (themeIcon) {
            if (theme === 'dark') {
                themeIcon.className = 'bi bi-sun-fill';
            } else {
                themeIcon.className = 'bi bi-moon-fill';
            }
        }
    }
});

// ==================== 自动隐藏提示消息 ====================
document.addEventListener('DOMContentLoaded', function() {
    // 5秒后自动隐藏alert消息
    const alerts = document.querySelectorAll('.alert:not(.alert-dismissible)');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 500);
        }, 5000);
    });
});

// 确认删除对话框
function confirmDelete(message) {
    return confirm(message || '确定要删除吗？此操作不可恢复。');
}

// 复制到剪贴板
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
    } else {
        // 降级方案
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return Promise.resolve();
        } catch (err) {
            document.body.removeChild(textarea);
            return Promise.reject(err);
        }
    }
}

// 显示加载状态
function showLoading(button) {
    const originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>加载中...';
    return originalText;
}

// 恢复按钮状态
function hideLoading(button, originalText) {
    button.disabled = false;
    button.innerHTML = originalText;
}

// 表单验证增强
document.addEventListener('DOMContentLoaded', function() {
    const forms = document.querySelectorAll('form[data-validate]');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
});

// 字符计数器
function setupCharCounter(textareaId, counterId, maxLength) {
    const textarea = document.getElementById(textareaId);
    const counter = document.getElementById(counterId);
    
    if (textarea && counter) {
        textarea.addEventListener('input', function() {
            const length = this.value.length;
            counter.textContent = `${length} / ${maxLength}`;
            
            if (length > maxLength * 0.9) {
                counter.classList.add('text-warning');
            } else {
                counter.classList.remove('text-warning');
            }
            
            if (length >= maxLength) {
                counter.classList.add('text-danger');
            } else {
                counter.classList.remove('text-danger');
            }
        });
    }
}

// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// 搜索框自动聚焦
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('input[name="search"]');
    if (searchInput && window.location.pathname.includes('/resumes')) {
        // 不自动聚焦，避免移动端键盘弹出
        // searchInput.focus();
    }
});

// 工具提示初始化（如果使用Bootstrap tooltips）
document.addEventListener('DOMContentLoaded', function() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// 导出功能增强
function exportResume(resumeId, format) {
    const url = `/resumes/${resumeId}/export/${format}`;
    window.location.href = url;
}

// 打印简历
function printResume() {
    window.print();
}

// 全屏预览
function toggleFullscreen(element) {
    if (!document.fullscreenElement) {
        element.requestFullscreen().catch(err => {
            console.error('无法进入全屏模式:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// 本地存储草稿（使用安全封装）
function saveDraft(formId, key) {
    const form = document.getElementById(formId);
    if (form) {
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });
        // 使用安全存储，7天过期
        storage.setItem(key, data, 7 * 24 * 60 * 60 * 1000);
    }
}

function loadDraft(formId, key) {
    const form = document.getElementById(formId);
    const savedData = storage.getItem(key);
    
    if (form && savedData) {
        try {
            Object.keys(savedData).forEach(key => {
                const input = form.querySelector(`[name="${key}"]`);
                if (input) {
                    input.value = savedData[key];
                }
            });
        } catch (e) {
            console.error('加载草稿失败:', e);
        }
    }
}

function clearDraft(key) {
    storage.removeItem(key);
}

// 响应式表格
document.addEventListener('DOMContentLoaded', function() {
    const tables = document.querySelectorAll('.table-responsive');
    tables.forEach(table => {
        if (table.scrollWidth > table.clientWidth) {
            table.classList.add('has-scroll');
        }
    });
});

console.log('简历管理平台脚本已加载');

// 导出到全局
window.storage = storage;
window.confirmDelete = confirmDelete;
window.copyToClipboard = copyToClipboard;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.setupCharCounter = setupCharCounter;
window.exportResume = exportResume;
window.printResume = printResume;
window.toggleFullscreen = toggleFullscreen;
window.saveDraft = saveDraft;
window.loadDraft = loadDraft;
window.clearDraft = clearDraft;
