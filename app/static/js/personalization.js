/**
 * 个性化体验系统
 * - 多主题切换
 * - 布局视图切换
 * - 自定义配色
 * - 动画速度调节
 * - 用户偏好设置
 */

// ============================================
// 主题管理器
// ============================================

class ThemeManager {
    constructor() {
        this.themes = {
            dark: {
                name: '深蓝科技',
                primary: '#667eea',
                secondary: '#764ba2',
                background: '#0f172a',
                surface: '#1e293b',
                text: '#ffffff'
            },
            purple: {
                name: '紫色梦幻',
                primary: '#a855f7',
                secondary: '#ec4899',
                background: '#1a0b2e',
                surface: '#2d1b4e',
                text: '#ffffff'
            },
            green: {
                name: '翠绿自然',
                primary: '#10b981',
                secondary: '#059669',
                background: '#0a2e1f',
                surface: '#1a4d3a',
                text: '#ffffff'
            },
            blue: {
                name: '海洋蓝调',
                primary: '#3b82f6',
                secondary: '#2563eb',
                background: '#0c1e3a',
                surface: '#1e3a5f',
                text: '#ffffff'
            },
            orange: {
                name: '日落橙光',
                primary: '#f97316',
                secondary: '#ea580c',
                background: '#2d1810',
                surface: '#4a2818',
                text: '#ffffff'
            },
            light: {
                name: '浅色简约',
                primary: '#667eea',
                secondary: '#764ba2',
                background: '#ffffff',
                surface: '#f8fafc',
                text: '#0f172a'
            }
        };
        
        this.currentTheme = 'dark';
        this.init();
    }

    init() {
        // 加载保存的主题（使用安全存储）
        const savedTheme = window.storage ? window.storage.getItem('theme_style') : localStorage.getItem('theme');
        if (savedTheme && this.themes[savedTheme]) {
            this.applyTheme(savedTheme);
        }
    }

    applyTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return;

        const root = document.documentElement;
        root.style.setProperty('--primary-color', theme.primary);
        root.style.setProperty('--secondary-color', theme.secondary);
        root.style.setProperty('--background-color', theme.background);
        root.style.setProperty('--surface-color', theme.surface);
        root.style.setProperty('--text-color', theme.text);

        // 更新 body 类
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        document.body.classList.add(`theme-${themeName}`);

        this.currentTheme = themeName;
        // 使用安全存储
        if (window.storage) {
            window.storage.setItem('theme_style', themeName);
        } else {
            localStorage.setItem('theme', themeName);
        }

        if (typeof toast !== 'undefined') {
            toast.success(`已切换到 ${theme.name} 主题`);
        }
    }

    getThemes() {
        return Object.entries(this.themes).map(([key, value]) => ({
            key,
            ...value
        }));
    }
}

// ============================================
// 布局管理器
// ============================================

class LayoutManager {
    constructor() {
        this.layouts = ['grid', 'list', 'compact'];
        this.currentLayout = 'grid';
        this.init();
    }

    init() {
        const savedLayout = window.storage ? window.storage.getItem('layout') : localStorage.getItem('layout');
        if (savedLayout && this.layouts.includes(savedLayout)) {
            this.applyLayout(savedLayout);
        }
    }

    applyLayout(layoutName) {
        if (!this.layouts.includes(layoutName)) return;

        const container = document.querySelector('.resume-container, .bento-grid');
        if (!container) return;

        // 移除所有布局类
        this.layouts.forEach(layout => {
            container.classList.remove(`layout-${layout}`);
        });

        // 应用新布局
        container.classList.add(`layout-${layoutName}`);
        this.currentLayout = layoutName;
        
        // 使用安全存储
        if (window.storage) {
            window.storage.setItem('layout', layoutName);
        } else {
            localStorage.setItem('layout', layoutName);
        }

        const names = {
            grid: '网格视图',
            list: '列表视图',
            compact: '紧凑视图'
        };

        if (typeof toast !== 'undefined') {
            toast.success(`已切换到 ${names[layoutName]}`);
        }
    }

    toggle() {
        const currentIndex = this.layouts.indexOf(this.currentLayout);
        const nextIndex = (currentIndex + 1) % this.layouts.length;
        this.applyLayout(this.layouts[nextIndex]);
    }
}

// ============================================
// 密度管理器
// ============================================

class DensityManager {
    constructor() {
        this.densities = ['compact', 'standard', 'comfortable'];
        this.currentDensity = 'standard';
        this.init();
    }

    init() {
        const savedDensity = window.storage ? window.storage.getItem('density') : localStorage.getItem('density');
        if (savedDensity && this.densities.includes(savedDensity)) {
            this.applyDensity(savedDensity);
        }
    }

    applyDensity(densityName) {
        if (!this.densities.includes(densityName)) return;

        // 移除所有密度类
        this.densities.forEach(density => {
            document.body.classList.remove(`density-${density}`);
        });

        // 应用新密度
        document.body.classList.add(`density-${densityName}`);
        this.currentDensity = densityName;
        
        // 使用安全存储
        if (window.storage) {
            window.storage.setItem('density', densityName);
        } else {
            localStorage.setItem('density', densityName);
        }

        const names = {
            compact: '紧凑模式',
            standard: '标准模式',
            comfortable: '宽松模式'
        };

        if (typeof toast !== 'undefined') {
            toast.success(`已切换到 ${names[densityName]}`);
        }
    }
}

// ============================================
// 动画速度管理器
// ============================================

class AnimationSpeedManager {
    constructor() {
        this.speeds = {
            slow: { name: '慢速', value: 1.5 },
            normal: { name: '标准', value: 1 },
            fast: { name: '快速', value: 0.5 }
        };
        this.currentSpeed = 'normal';
        this.init();
    }

    init() {
        const savedSpeed = window.storage ? window.storage.getItem('animationSpeed') : localStorage.getItem('animationSpeed');
        if (savedSpeed && this.speeds[savedSpeed]) {
            this.applySpeed(savedSpeed);
        }
    }

    applySpeed(speedName) {
        const speed = this.speeds[speedName];
        if (!speed) return;

        document.documentElement.style.setProperty('--animation-speed', speed.value);
        this.currentSpeed = speedName;
        
        // 使用安全存储
        if (window.storage) {
            window.storage.setItem('animationSpeed', speedName);
        } else {
            localStorage.setItem('animationSpeed', speedName);
        }

        if (typeof toast !== 'undefined') {
            toast.success(`动画速度已设置为 ${speed.name}`);
        }
    }
}

// ============================================
// 自定义配色器
// ============================================

class CustomColorPicker {
    constructor() {
        this.modal = null;
    }

    show() {
        this.modal = document.createElement('div');
        this.modal.className = 'loading-overlay';
        this.modal.innerHTML = `
            <div class="glass-card" style="max-width: 600px; padding: 2rem;">
                <h5 class="mb-4">自定义配色</h5>
                
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label text-light">主色调</label>
                        <input type="color" class="form-control form-control-color" 
                               id="primaryColor" value="#667eea">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label text-light">辅助色</label>
                        <input type="color" class="form-control form-control-color" 
                               id="secondaryColor" value="#764ba2">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label text-light">背景色</label>
                        <input type="color" class="form-control form-control-color" 
                               id="backgroundColor" value="#0f172a">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label text-light">表面色</label>
                        <input type="color" class="form-control form-control-color" 
                               id="surfaceColor" value="#1e293b">
                    </div>
                </div>

                <div class="mt-4">
                    <h6 class="mb-3">预设配色</h6>
                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-sm btn-outline-light" onclick="window.customColorPicker.applyPreset('sunset')">
                            日落
                        </button>
                        <button class="btn btn-sm btn-outline-light" onclick="window.customColorPicker.applyPreset('ocean')">
                            海洋
                        </button>
                        <button class="btn btn-sm btn-outline-light" onclick="window.customColorPicker.applyPreset('forest')">
                            森林
                        </button>
                        <button class="btn btn-sm btn-outline-light" onclick="window.customColorPicker.applyPreset('lavender')">
                            薰衣草
                        </button>
                    </div>
                </div>

                <div class="d-flex gap-2 mt-4">
                    <button class="btn btn-gradient flex-fill" onclick="window.customColorPicker.apply()">
                        应用
                    </button>
                    <button class="btn btn-outline-light" onclick="window.customColorPicker.close()">
                        取消
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(this.modal);

        // 实时预览
        ['primaryColor', 'secondaryColor', 'backgroundColor', 'surfaceColor'].forEach(id => {
            const input = document.getElementById(id);
            input.addEventListener('input', () => this.preview());
        });
    }

    preview() {
        const root = document.documentElement;
        root.style.setProperty('--primary-color', document.getElementById('primaryColor').value);
        root.style.setProperty('--secondary-color', document.getElementById('secondaryColor').value);
        root.style.setProperty('--background-color', document.getElementById('backgroundColor').value);
        root.style.setProperty('--surface-color', document.getElementById('surfaceColor').value);
    }

    apply() {
        const colors = {
            primary: document.getElementById('primaryColor').value,
            secondary: document.getElementById('secondaryColor').value,
            background: document.getElementById('backgroundColor').value,
            surface: document.getElementById('surfaceColor').value
        };

        // 使用安全存储
        if (window.storage) {
            window.storage.setItem('customColors', colors);
        } else {
            localStorage.setItem('customColors', JSON.stringify(colors));
        }
        
        if (typeof toast !== 'undefined') {
            toast.success('自定义配色已保存');
        }
        this.close();
    }

    applyPreset(preset) {
        const presets = {
            sunset: {
                primary: '#ff6b6b',
                secondary: '#feca57',
                background: '#2d1810',
                surface: '#4a2818'
            },
            ocean: {
                primary: '#48dbfb',
                secondary: '#0abde3',
                background: '#0c1e3a',
                surface: '#1e3a5f'
            },
            forest: {
                primary: '#26de81',
                secondary: '#20bf6b',
                background: '#0a2e1f',
                surface: '#1a4d3a'
            },
            lavender: {
                primary: '#a29bfe',
                secondary: '#6c5ce7',
                background: '#1a0b2e',
                surface: '#2d1b4e'
            }
        };

        const colors = presets[preset];
        if (colors) {
            document.getElementById('primaryColor').value = colors.primary;
            document.getElementById('secondaryColor').value = colors.secondary;
            document.getElementById('backgroundColor').value = colors.background;
            document.getElementById('surfaceColor').value = colors.surface;
            this.preview();
        }
    }

    close() {
        if (this.modal) {
            this.modal.remove();
            this.modal = null;
        }
    }
}

// ============================================
// 设置面板
// ============================================

class SettingsPanel {
    constructor() {
        this.panel = null;
        this.isOpen = false;
    }

    show() {
        if (this.isOpen) return;

        this.panel = document.createElement('div');
        this.panel.className = 'settings-panel';
        this.panel.innerHTML = `
            <div class="settings-header">
                <h5 class="mb-0">个性化设置</h5>
                <button class="btn btn-sm btn-outline-light" onclick="settingsPanel.close()">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
            
            <div class="settings-content">
                <!-- 主题选择 -->
                <div class="settings-section">
                    <h6 class="settings-section-title">
                        <i class="bi bi-palette"></i> 主题风格
                    </h6>
                    <div class="theme-grid">
                        ${window.themeManager ? window.themeManager.getThemes().map(theme => `
                            <button class="theme-option ${window.themeManager.currentTheme === theme.key ? 'active' : ''}"
                                    onclick="window.themeManager.applyTheme('${theme.key}')"
                                    style="background: linear-gradient(135deg, ${theme.primary}, ${theme.secondary})">
                                <span>${theme.name}</span>
                            </button>
                        `).join('') : ''}
                    </div>
                    <button class="btn btn-outline-light btn-sm w-100 mt-2" 
                            onclick="window.customColorPicker.show()">
                        <i class="bi bi-eyedropper"></i> 自定义配色
                    </button>
                </div>

                <!-- 布局选择 -->
                <div class="settings-section">
                    <h6 class="settings-section-title">
                        <i class="bi bi-grid"></i> 布局视图
                    </h6>
                    <div class="btn-group w-100" role="group">
                        <button class="btn btn-outline-light ${window.layoutManager && window.layoutManager.currentLayout === 'grid' ? 'active' : ''}"
                                onclick="window.layoutManager.applyLayout('grid')">
                            <i class="bi bi-grid-3x3"></i> 网格
                        </button>
                        <button class="btn btn-outline-light ${window.layoutManager && window.layoutManager.currentLayout === 'list' ? 'active' : ''}"
                                onclick="window.layoutManager.applyLayout('list')">
                            <i class="bi bi-list"></i> 列表
                        </button>
                        <button class="btn btn-outline-light ${window.layoutManager && window.layoutManager.currentLayout === 'compact' ? 'active' : ''}"
                                onclick="window.layoutManager.applyLayout('compact')">
                            <i class="bi bi-layout-text-sidebar"></i> 紧凑
                        </button>
                    </div>
                </div>

                <!-- 密度选择 -->
                <div class="settings-section">
                    <h6 class="settings-section-title">
                        <i class="bi bi-arrows-expand"></i> 显示密度
                    </h6>
                    <div class="btn-group w-100" role="group">
                        <button class="btn btn-outline-light ${window.densityManager && window.densityManager.currentDensity === 'compact' ? 'active' : ''}"
                                onclick="window.densityManager.applyDensity('compact')">
                            紧凑
                        </button>
                        <button class="btn btn-outline-light ${window.densityManager && window.densityManager.currentDensity === 'standard' ? 'active' : ''}"
                                onclick="window.densityManager.applyDensity('standard')">
                            标准
                        </button>
                        <button class="btn btn-outline-light ${window.densityManager && window.densityManager.currentDensity === 'comfortable' ? 'active' : ''}"
                                onclick="window.densityManager.applyDensity('comfortable')">
                            宽松
                        </button>
                    </div>
                </div>

                <!-- 动画速度 -->
                <div class="settings-section">
                    <h6 class="settings-section-title">
                        <i class="bi bi-speedometer"></i> 动画速度
                    </h6>
                    <div class="btn-group w-100" role="group">
                        <button class="btn btn-outline-light ${window.animationSpeedManager && window.animationSpeedManager.currentSpeed === 'slow' ? 'active' : ''}"
                                onclick="window.animationSpeedManager.applySpeed('slow')">
                            慢速
                        </button>
                        <button class="btn btn-outline-light ${window.animationSpeedManager && window.animationSpeedManager.currentSpeed === 'normal' ? 'active' : ''}"
                                onclick="window.animationSpeedManager.applySpeed('normal')">
                            标准
                        </button>
                        <button class="btn btn-outline-light ${window.animationSpeedManager && window.animationSpeedManager.currentSpeed === 'fast' ? 'active' : ''}"
                                onclick="window.animationSpeedManager.applySpeed('fast')">
                            快速
                        </button>
                    </div>
                </div>

                <!-- 重置按钮 -->
                <div class="settings-section">
                    <button class="btn btn-outline-danger w-100" onclick="window.settingsPanel.reset()">
                        <i class="bi bi-arrow-counterclockwise"></i> 恢复默认设置
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(this.panel);
        
        // 添加动画
        setTimeout(() => {
            this.panel.classList.add('active');
        }, 10);

        this.isOpen = true;
    }

    close() {
        if (!this.panel) return;

        this.panel.classList.remove('active');
        setTimeout(() => {
            if (this.panel) {
                this.panel.remove();
                this.panel = null;
            }
        }, 300);

        this.isOpen = false;
    }

    reset() {
        if (confirm('确定要恢复所有默认设置吗？')) {
            // 使用安全存储清理
            if (window.storage) {
                window.storage.removeItem('theme_style');
                window.storage.removeItem('layout');
                window.storage.removeItem('density');
                window.storage.removeItem('animationSpeed');
                window.storage.removeItem('customColors');
            } else {
                localStorage.removeItem('theme');
                localStorage.removeItem('layout');
                localStorage.removeItem('density');
                localStorage.removeItem('animationSpeed');
                localStorage.removeItem('customColors');
            }
            
            location.reload();
        }
    }
}

// ============================================
// 初始化个性化系统
// ============================================

// 先声明全局变量
window.themeManager = null;
window.layoutManager = null;
window.densityManager = null;
window.animationSpeedManager = null;
window.customColorPicker = null;
window.settingsPanel = null;

function initPersonalization() {
    window.themeManager = new ThemeManager();
    window.layoutManager = new LayoutManager();
    window.densityManager = new DensityManager();
    window.animationSpeedManager = new AnimationSpeedManager();
    window.customColorPicker = new CustomColorPicker();
    window.settingsPanel = new SettingsPanel();

    // 添加设置按钮到快速菜单
    const quickMenuItems = document.querySelector('.quick-menu-items');
    if (quickMenuItems) {
        const settingsButton = document.createElement('button');
        settingsButton.className = 'quick-menu-item';
        settingsButton.title = '个性化设置 (P)';
        settingsButton.innerHTML = '<i class="bi bi-gear"></i><span>设置</span>';
        settingsButton.onclick = () => {
            window.settingsPanel.show();
            if (window.quickMenu) window.quickMenu.close();
        };
        quickMenuItems.appendChild(settingsButton);
    }

    // P 键打开设置
    document.addEventListener('keydown', (e) => {
        if (e.key === 'p' && !e.ctrlKey && !e.metaKey) {
            const activeElement = document.activeElement;
            const isTyping = activeElement.tagName === 'INPUT' || 
                           activeElement.tagName === 'TEXTAREA' ||
                           activeElement.contentEditable === 'true';
            
            if (!isTyping) {
                e.preventDefault();
                window.settingsPanel.show();
            }
        }
    });

    console.log('✨ 个性化系统已启用');
    console.log('💡 按 P 键或点击导航栏齿轮图标打开设置面板');
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPersonalization);
} else {
    // 延迟初始化，确保快速菜单已创建
    setTimeout(initPersonalization, 100);
}
