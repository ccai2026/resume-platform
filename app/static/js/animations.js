/**
 * 微交互动画和加载状态管理系统
 */

// ============================================
// Toast 通知系统
// ============================================

class ToastManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // 创建 toast 容器
        if (!document.querySelector('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.querySelector('.toast-container');
        }
    }

    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '<i class="bi bi-check-circle-fill"></i>',
            error: '<i class="bi bi-x-circle-fill"></i>',
            warning: '<i class="bi bi-exclamation-triangle-fill"></i>',
            info: '<i class="bi bi-info-circle-fill"></i>'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <div class="toast-close">
                <i class="bi bi-x"></i>
            </div>
        `;

        this.container.appendChild(toast);

        // 点击关闭
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.remove(toast);
        });

        // 点击整个 toast 也可以关闭
        toast.addEventListener('click', () => {
            this.remove(toast);
        });

        // 自动关闭
        if (duration > 0) {
            setTimeout(() => {
                this.remove(toast);
            }, duration);
        }

        return toast;
    }

    remove(toast) {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }

    error(message, duration = 4000) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration = 3500) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }
}

// 全局 toast 实例
const toast = new ToastManager();

// ============================================
// 加载状态管理
// ============================================

class LoadingManager {
    constructor() {
        this.overlay = null;
    }

    show(message = '加载中...') {
        if (this.overlay) {
            return;
        }

        this.overlay = document.createElement('div');
        this.overlay.className = 'loading-overlay';
        this.overlay.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <div class="loading-text">${message}</div>
            </div>
        `;
        document.body.appendChild(this.overlay);
        document.body.style.overflow = 'hidden';
    }

    hide() {
        if (this.overlay) {
            this.overlay.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (this.overlay && this.overlay.parentNode) {
                    this.overlay.parentNode.removeChild(this.overlay);
                    this.overlay = null;
                    document.body.style.overflow = '';
                }
            }, 300);
        }
    }
}

// 全局加载管理器实例
const loading = new LoadingManager();

// ============================================
// 自动保存管理器
// ============================================

class AutoSaveManager {
    constructor(saveCallback, options = {}) {
        this.saveCallback = saveCallback;
        this.delay = options.delay || 2000; // 2秒延迟
        this.indicator = null;
        this.timer = null;
        this.lastSaveTime = null;
        this.init();
    }

    init() {
        // 创建自动保存指示器
        this.indicator = document.createElement('div');
        this.indicator.className = 'autosave-indicator';
        this.indicator.style.display = 'none';
        this.indicator.innerHTML = `
            <div class="autosave-icon">
                <i class="bi bi-cloud"></i>
            </div>
            <div class="autosave-text">已保存</div>
        `;
        document.body.appendChild(this.indicator);
    }

    trigger() {
        // 清除之前的定时器
        if (this.timer) {
            clearTimeout(this.timer);
        }

        // 显示"正在保存"状态
        this.showStatus('saving', '正在保存...');

        // 延迟保存
        this.timer = setTimeout(async () => {
            try {
                await this.saveCallback();
                this.lastSaveTime = new Date();
                this.showStatus('saved', '已保存');
                
                // 3秒后隐藏指示器
                setTimeout(() => {
                    this.hide();
                }, 3000);
            } catch (error) {
                console.error('自动保存失败:', error);
                this.showStatus('error', '保存失败');
                toast.error('自动保存失败，请手动保存');
            }
        }, this.delay);
    }

    showStatus(status, text) {
        this.indicator.style.display = 'flex';
        this.indicator.className = `autosave-indicator ${status}`;
        
        const icons = {
            saving: '<i class="bi bi-cloud-arrow-up icon-spin"></i>',
            saved: '<i class="bi bi-cloud-check"></i>',
            error: '<i class="bi bi-cloud-slash"></i>'
        };

        this.indicator.querySelector('.autosave-icon').innerHTML = icons[status];
        this.indicator.querySelector('.autosave-text').textContent = text;
    }

    hide() {
        this.indicator.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            this.indicator.style.display = 'none';
            this.indicator.style.animation = '';
        }, 300);
    }

    destroy() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
        if (this.indicator && this.indicator.parentNode) {
            this.indicator.parentNode.removeChild(this.indicator);
        }
    }
}

// ============================================
// 表单验证动画
// ============================================

function animateValidation(input, isValid) {
    if (isValid) {
        input.classList.remove('is-invalid', 'shake-animation');
        input.classList.add('is-valid');
    } else {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid', 'shake-animation');
        
        // 移除动画类以便可以重复触发
        setTimeout(() => {
            input.classList.remove('shake-animation');
        }, 500);
    }
}

// ============================================
// 骨架屏加载
// ============================================

function showSkeleton(container, type = 'card', count = 3) {
    const skeletons = [];
    
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        
        if (type === 'card') {
            skeleton.className = 'skeleton skeleton-card';
        } else if (type === 'text') {
            skeleton.className = 'skeleton skeleton-text';
        } else if (type === 'title') {
            skeleton.className = 'skeleton skeleton-title';
        }
        
        skeletons.push(skeleton);
        container.appendChild(skeleton);
    }
    
    return skeletons;
}

function hideSkeleton(skeletons) {
    skeletons.forEach(skeleton => {
        if (skeleton.parentNode) {
            skeleton.parentNode.removeChild(skeleton);
        }
    });
}

// ============================================
// 平滑滚动
// ============================================

function smoothScrollTo(element, duration = 500) {
    const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = ease(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function ease(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

// ============================================
// 防抖和节流
// ============================================

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================
// 页面加载完成后的初始化
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // 为所有按钮添加波纹效果
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // 为所有链接添加平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                smoothScrollTo(target);
            }
        });
    });

    // 监听表单提交，显示加载状态
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function(e) {
            // 检查表单是否有效
            if (this.checkValidity()) {
                loading.show('提交中...');
            }
        });
    });
});

// 导出到全局
window.toast = toast;
window.loading = loading;
window.AutoSaveManager = AutoSaveManager;
window.animateValidation = animateValidation;
window.showSkeleton = showSkeleton;
window.hideSkeleton = hideSkeleton;
window.smoothScrollTo = smoothScrollTo;
window.debounce = debounce;
window.throttle = throttle;


// ============================================
// 返回顶部按钮
// ============================================

function initBackToTop() {
    // 创建返回顶部按钮
    const backToTop = document.createElement('div');
    backToTop.className = 'back-to-top';
    backToTop.innerHTML = '<i class="bi bi-arrow-up"></i>';
    backToTop.setAttribute('title', '返回顶部');
    document.body.appendChild(backToTop);

    // 监听滚动
    window.addEventListener('scroll', throttle(() => {
        if (window.pageYOffset > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }, 100));

    // 点击返回顶部
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================
// 滚动进度条
// ============================================

function initScrollProgress() {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', throttle(() => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.pageYOffset / windowHeight) * 100;
        progressBar.style.width = scrolled + '%';
    }, 50));
}

// ============================================
// 导航栏滚动效果
// ============================================

function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', throttle(() => {
        if (window.pageYOffset > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, 100));
}

// ============================================
// 表单实时验证
// ============================================

function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input[required], textarea[required]');
        
        inputs.forEach(input => {
            // 失去焦点时验证
            input.addEventListener('blur', function() {
                validateInput(this);
            });
            
            // 输入时验证（防抖）
            input.addEventListener('input', debounce(function() {
                if (this.value.length > 0) {
                    validateInput(this);
                }
            }, 500));
        });
    });
}

function validateInput(input) {
    const isValid = input.checkValidity();
    animateValidation(input, isValid);
    
    // 显示或隐藏错误消息
    const feedback = input.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        if (!isValid) {
            feedback.style.display = 'block';
        } else {
            feedback.style.display = 'none';
        }
    }
}

// ============================================
// 确认对话框增强
// ============================================

function confirmDialog(message, onConfirm, onCancel) {
    // 创建自定义确认对话框
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.style.zIndex = '10000';
    
    overlay.innerHTML = `
        <div class="glass-card" style="max-width: 400px; padding: 2rem; animation: scaleIn 0.3s ease-out;">
            <h5 class="mb-3">确认操作</h5>
            <p class="text-light-secondary mb-4">${message}</p>
            <div class="d-flex gap-2 justify-content-end">
                <button class="btn btn-outline-light" id="cancelBtn">取消</button>
                <button class="btn btn-danger" id="confirmBtn">确认</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    // 确认按钮
    overlay.querySelector('#confirmBtn').addEventListener('click', () => {
        document.body.removeChild(overlay);
        if (onConfirm) onConfirm();
    });
    
    // 取消按钮
    overlay.querySelector('#cancelBtn').addEventListener('click', () => {
        document.body.removeChild(overlay);
        if (onCancel) onCancel();
    });
    
    // 点击背景关闭
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            document.body.removeChild(overlay);
            if (onCancel) onCancel();
        }
    });
}

// ============================================
// 数字滚动动画
// ============================================

function animateNumber(element, start, end, duration = 1000) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// ============================================
// 图片懒加载
// ============================================

function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// ============================================
// 页面加载完成后初始化所有功能
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // 初始化返回顶部按钮
    initBackToTop();
    
    // 初始化滚动进度条
    initScrollProgress();
    
    // 初始化导航栏滚动效果
    initNavbarScroll();
    
    // 初始化表单验证
    initFormValidation();
    
    // 初始化图片懒加载
    initLazyLoad();
    
    // 为统计数字添加滚动动画
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const endValue = parseInt(target.textContent);
                    animateNumber(target, 0, endValue, 1500);
                    observer.unobserve(target);
                }
            });
        });
        
        statNumbers.forEach(num => observer.observe(num));
    }
    
    console.log('✨ 微交互动画系统已加载');
});

// 导出到全局
window.confirmDialog = confirmDialog;
window.animateNumber = animateNumber;
window.initLazyLoad = initLazyLoad;
