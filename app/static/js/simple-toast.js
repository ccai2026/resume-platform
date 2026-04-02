/**
 * 简单的Toast通知系统
 * 作为animations.js的降级方案
 */

class SimpleToast {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // 创建容器
        this.container = document.createElement('div');
        this.container.id = 'simple-toast-container';
        this.container.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 99999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            pointer-events: none;
            max-width: 400px;
            min-width: 300px;
        `;
        document.body.appendChild(this.container);
        console.log('✅ Toast容器已创建，位置：右上角');
        console.log('容器元素:', this.container);
    }

    show(message, type = 'info', duration = 3000) {
        console.log(`📢 显示Toast: ${type} - ${message}`);
        
        const toast = document.createElement('div');
        toast.style.cssText = `
            background: ${this.getColor(type)};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.25);
            font-size: 15px;
            font-weight: 500;
            min-width: 280px;
            max-width: 400px;
            width: auto;
            word-wrap: break-word;
            pointer-events: auto;
            animation: slideIn 0.3s ease-out forwards;
            cursor: pointer;
            border-left: 4px solid rgba(255,255,255,0.5);
            display: block;
            visibility: visible;
            opacity: 1;
            position: relative;
        `;
        
        const icon = this.getIcon(type);
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px; min-height: 24px;">
                <span style="font-size: 20px; flex-shrink: 0; display: inline-block;">${icon}</span>
                <span style="line-height: 1.5; flex: 1; display: inline-block;">${message}</span>
            </div>
        `;
        
        // 点击关闭
        toast.addEventListener('click', () => {
            console.log('🔘 用户点击关闭Toast');
            this.remove(toast);
        });
        
        this.container.appendChild(toast);
        console.log('✅ Toast已添加到容器');
        console.log('Toast尺寸:', toast.getBoundingClientRect());
        
        // 强制重绘
        toast.offsetHeight;
        
        // 自动关闭
        if (duration > 0) {
            setTimeout(() => {
                console.log('⏰ Toast自动关闭');
                this.remove(toast);
            }, duration);
        }
        
        return toast;
    }

    remove(toast) {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }

    error(message, duration = 5000) {
        return this.show(message, 'error', duration);
    }

    info(message, duration = 5000) {
        return this.show(message, 'info', duration);
    }

    warning(message, duration = 4000) {
        return this.show(message, 'warning', duration);
    }

    getColor(type) {
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        };
        return colors[type] || colors.info;
    }

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            info: 'ℹ',
            warning: '⚠'
        };
        return icons[type] || icons.info;
    }
}

class SimpleLoading {
    constructor() {
        this.overlay = null;
        this.init();
    }

    init() {
        this.overlay = document.createElement('div');
        this.overlay.id = 'simple-loading-overlay';
        this.overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;
        
        this.overlay.innerHTML = `
            <div style="background: white; padding: 30px 40px; border-radius: 12px; text-align: center; box-shadow: 0 8px 24px rgba(0,0,0,0.2);">
                <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 15px;"></div>
                <div id="loading-message" style="color: #333; font-size: 14px;">加载中...</div>
            </div>
        `;
        
        document.body.appendChild(this.overlay);
    }

    show(message = '加载中...') {
        const messageEl = this.overlay.querySelector('#loading-message');
        if (messageEl) {
            messageEl.textContent = message;
        }
        this.overlay.style.display = 'flex';
    }

    hide() {
        this.overlay.style.display = 'none';
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        0% {
            transform: translateX(400px);
            opacity: 0;
        }
        100% {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        0% {
            transform: translateX(0);
            opacity: 1;
        }
        100% {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// 初始化并导出到全局
if (typeof window.toast === 'undefined') {
    window.toast = new SimpleToast();
    console.log('✅ SimpleToast 已初始化');
}

if (typeof window.loading === 'undefined') {
    window.loading = new SimpleLoading();
    console.log('✅ SimpleLoading 已初始化');
}
