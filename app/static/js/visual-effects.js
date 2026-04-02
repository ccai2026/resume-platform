/**
 * 视觉特效系统 - 光标跟随、粒子动画、3D效果
 */

// ============================================
// 光标跟随光晕效果
// ============================================

class CursorGlow {
    constructor() {
        this.glow = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.animationId = null;
        this.isVisible = true;
        this.init();
    }

    init() {
        // 创建光晕元素
        this.glow = document.createElement('div');
        this.glow.className = 'cursor-glow';
        document.body.appendChild(this.glow);

        // 监听鼠标移动
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });

        // 使用 requestAnimationFrame 实现平滑跟随
        this.animate();

        // 监听鼠标进入/离开
        document.addEventListener('mouseenter', () => {
            this.glow.style.opacity = '1';
        });

        document.addEventListener('mouseleave', () => {
            this.glow.style.opacity = '0';
        });
    }

    animate() {
        if (!this.isVisible) return;
        
        // 缓动跟随
        const dx = this.mouseX - this.currentX;
        const dy = this.mouseY - this.currentY;
        
        this.currentX += dx * 0.1;
        this.currentY += dy * 0.1;

        this.glow.style.left = this.currentX + 'px';
        this.glow.style.top = this.currentY + 'px';

        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    pause() {
        this.isVisible = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        if (!this.isVisible) {
            this.isVisible = true;
            this.animate();
        }
    }
    
    destroy() {
        this.pause();
        if (this.glow) {
            this.glow.remove();
        }
    }
}

// ============================================
// 背景粒子动画系统
// ============================================

class ParticleSystem {
    constructor(options = {}) {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.particleCount = options.count || 50;
        this.connectionDistance = options.connectionDistance || 150;
        this.mouseRadius = options.mouseRadius || 200;
        this.mouse = { x: null, y: null };
        this.animationId = null;
        this.isVisible = true;
        this.observer = null;
        this.init();
    }

    init() {
        // 创建 canvas
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'particle-canvas';
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
            opacity: 0.6;
        `;
        document.body.insertBefore(this.canvas, document.body.firstChild);

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        // 创建粒子
        this.createParticles();

        // 监听窗口大小变化
        window.addEventListener('resize', () => this.resize());

        // 监听鼠标移动
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });

        // 使用 IntersectionObserver 监听 canvas 是否在视口内
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.resume();
                } else {
                    this.pause();
                }
            });
        }, { threshold: 0.1 });
        
        this.observer.observe(this.canvas);

        // 开始动画
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    animate() {
        if (!this.isVisible) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 更新和绘制粒子
        this.particles.forEach((particle, i) => {
            // 更新位置
            particle.x += particle.vx;
            particle.y += particle.vy;

            // 边界检测
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;

            // 鼠标交互
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = this.mouse.x - particle.x;
                const dy = this.mouse.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.mouseRadius) {
                    const force = (this.mouseRadius - distance) / this.mouseRadius;
                    const angle = Math.atan2(dy, dx);
                    particle.vx -= Math.cos(angle) * force * 0.2;
                    particle.vy -= Math.sin(angle) * force * 0.2;
                }
            }

            // 绘制粒子
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(102, 126, 234, ${particle.opacity})`;
            this.ctx.fill();

            // 绘制连接线
            for (let j = i + 1; j < this.particles.length; j++) {
                const other = this.particles[j];
                const dx = particle.x - other.x;
                const dy = particle.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.connectionDistance) {
                    const opacity = (1 - distance / this.connectionDistance) * 0.3;
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(other.x, other.y);
                    this.ctx.strokeStyle = `rgba(102, 126, 234, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        });

        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    pause() {
        this.isVisible = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        if (!this.isVisible) {
            this.isVisible = true;
            this.animate();
        }
    }
    
    destroy() {
        this.pause();
        if (this.observer) {
            this.observer.disconnect();
        }
        if (this.canvas) {
            this.canvas.remove();
        }
    }
}

// ============================================
// 3D 卡片效果
// ============================================

class Card3DEffect {
    constructor(selector = '.glass-card, .bento-item') {
        this.cards = document.querySelectorAll(selector);
        this.init();
    }

    init() {
        this.cards.forEach(card => {
            card.style.transition = 'transform 0.1s ease-out';
            
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                card.style.transform = `
                    perspective(1000px)
                    rotateX(${rotateX}deg)
                    rotateY(${rotateY}deg)
                    scale3d(1.02, 1.02, 1.02)
                `;
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = `
                    perspective(1000px)
                    rotateX(0deg)
                    rotateY(0deg)
                    scale3d(1, 1, 1)
                `;
            });
        });
    }

    refresh() {
        this.cards = document.querySelectorAll('.glass-card, .bento-item');
        this.init();
    }
}

// ============================================
// 动态阴影效果
// ============================================

class DynamicShadow {
    constructor(selector = '.glass-card, .bento-item, .btn') {
        this.elements = document.querySelectorAll(selector);
        this.init();
    }

    init() {
        this.elements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const shadowX = (x - centerX) / 5;
                const shadowY = (y - centerY) / 5;
                
                element.style.boxShadow = `
                    ${shadowX}px ${shadowY}px 30px rgba(0, 0, 0, 0.3),
                    ${-shadowX}px ${-shadowY}px 30px rgba(102, 126, 234, 0.2),
                    0 0 60px rgba(102, 126, 234, 0.1)
                `;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.boxShadow = '';
            });
        });
    }

    refresh() {
        this.elements = document.querySelectorAll('.glass-card, .bento-item, .btn');
        this.init();
    }
}

// ============================================
// 磁性按钮效果
// ============================================

class MagneticButton {
    constructor(selector = '.btn-gradient, .btn-primary') {
        this.buttons = document.querySelectorAll(selector);
        this.init();
    }

    init() {
        this.buttons.forEach(button => {
            button.style.transition = 'transform 0.2s ease-out';
            
            button.addEventListener('mousemove', (e) => {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const deltaX = (x - centerX) / 3;
                const deltaY = (y - centerY) / 3;
                
                button.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.05)`;
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translate(0, 0) scale(1)';
            });
        });
    }

    refresh() {
        this.buttons = document.querySelectorAll('.btn-gradient, .btn-primary');
        this.init();
    }
}

// ============================================
// 悬浮卡片效果
// ============================================

class FloatingCards {
    constructor(selector = '.stat-card, .feature-card') {
        this.cards = document.querySelectorAll(selector);
        this.init();
    }

    init() {
        this.cards.forEach((card, index) => {
            // 随机初始延迟
            const delay = index * 0.5;
            const duration = 3 + Math.random() * 2;
            const offset = 10 + Math.random() * 10;
            
            card.style.animation = `float ${duration}s ease-in-out ${delay}s infinite`;
            card.style.setProperty('--float-offset', `${offset}px`);
        });
    }
}

// ============================================
// 光束扫描效果
// ============================================

class ScanBeam {
    constructor() {
        this.beam = null;
        this.init();
    }

    init() {
        this.beam = document.createElement('div');
        this.beam.className = 'scan-beam';
        document.body.appendChild(this.beam);
    }

    trigger(element) {
        const rect = element.getBoundingClientRect();
        this.beam.style.left = rect.left + 'px';
        this.beam.style.top = rect.top + 'px';
        this.beam.style.width = rect.width + 'px';
        this.beam.style.height = rect.height + 'px';
        this.beam.style.opacity = '1';
        
        setTimeout(() => {
            this.beam.style.opacity = '0';
        }, 1000);
    }
}

// ============================================
// 初始化所有视觉效果
// ============================================

let cursorGlow, particleSystem, card3D, dynamicShadow, magneticButton, floatingCards, scanBeam;

function initVisualEffects() {
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // 检测用户是否偏好减少动画
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        // 光标跟随光晕（仅桌面端）- 已禁用
        // if (!isMobile) {
        //     cursorGlow = new CursorGlow();
        //     console.log('✨ 光标光晕效果已启用');
        // }
        
        // 背景粒子动画 - 已禁用
        // particleSystem = new ParticleSystem({
        //     count: isMobile ? 30 : 50,
        //     connectionDistance: 150,
        //     mouseRadius: 200
        // });
        // console.log('✨ 粒子动画系统已启用');
        
        // 3D 卡片效果（仅桌面端）- 已禁用
        // if (!isMobile) {
        //     card3D = new Card3DEffect();
        //     console.log('✨ 3D 卡片效果已启用');
        // }
        
        // 动态阴影 - 已禁用
        // dynamicShadow = new DynamicShadow();
        // console.log('✨ 动态阴影效果已启用');
        
        // 磁性按钮（仅桌面端）- 已禁用
        // if (!isMobile) {
        //     magneticButton = new MagneticButton();
        //     console.log('✨ 磁性按钮效果已启用');
        // }
        
        // 悬浮卡片 - 已禁用
        // floatingCards = new FloatingCards();
        // console.log('✨ 悬浮卡片效果已启用');
        
        // 光束扫描 - 已禁用
        // scanBeam = new ScanBeam();
        // console.log('✨ 光束扫描效果已启用');
        
        console.log('✨ 视觉效果已全部禁用，页面更简洁');
    } else {
        console.log('⚠️ 用户偏好减少动画，视觉效果已禁用');
    }
}

// 刷新所有效果（用于动态加载的内容）
function refreshVisualEffects() {
    if (card3D) card3D.refresh();
    if (dynamicShadow) dynamicShadow.refresh();
    if (magneticButton) magneticButton.refresh();
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisualEffects);
} else {
    initVisualEffects();
}

// 导出到全局
window.refreshVisualEffects = refreshVisualEffects;
window.scanBeam = scanBeam;


// ============================================
// 星空背景效果
// ============================================

class StarField {
    constructor(count = 100) {
        this.container = null;
        this.count = count;
        this.init();
    }

    init() {
        this.container = document.createElement('div');
        this.container.className = 'star-field';
        document.body.insertBefore(this.container, document.body.firstChild);

        for (let i = 0; i < this.count; i++) {
            this.createStar();
        }
    }

    createStar() {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.animationDuration = (Math.random() * 2 + 2) + 's';
        this.container.appendChild(star);
    }
}

// ============================================
// 鼠标轨迹特效
// ============================================

class MouseTrail {
    constructor() {
        this.trail = [];
        this.maxTrail = 20;
        this.animationId = null;
        this.isVisible = true;
        this.init();
    }

    init() {
        document.addEventListener('mousemove', (e) => {
            this.addTrailPoint(e.clientX, e.clientY);
        });

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });

        this.animate();
    }

    addTrailPoint(x, y) {
        const point = document.createElement('div');
        point.className = 'trail-point';
        point.style.left = x + 'px';
        point.style.top = y + 'px';
        document.body.appendChild(point);

        this.trail.push(point);

        if (this.trail.length > this.maxTrail) {
            const oldPoint = this.trail.shift();
            oldPoint.remove();
        }

        setTimeout(() => {
            point.style.opacity = '0';
            point.style.transform = 'scale(0)';
        }, 10);

        setTimeout(() => {
            point.remove();
        }, 500);
    }

    animate() {
        if (!this.isVisible) return;
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    pause() {
        this.isVisible = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        if (!this.isVisible) {
            this.isVisible = true;
            this.animate();
        }
    }
    
    destroy() {
        this.pause();
        this.trail.forEach(point => point.remove());
        this.trail = [];
    }
}

// ============================================
// 成功动画 - 五彩纸屑
// ============================================

class Confetti {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];
        this.animationId = null;
        this.isVisible = true;
    }

    init() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 10000;
        `;
        document.body.appendChild(this.canvas);

        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });
    }

    createParticles(x, y, count = 50) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: Math.random() * -10 - 5,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                size: Math.random() * 8 + 4,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                gravity: 0.5,
                life: 100
            });
        }
    }

    animate() {
        if (!this.isVisible) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotationSpeed;
            p.life--;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation * Math.PI / 180);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life / 100;
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();

            return p.life > 0 && p.y < this.canvas.height;
        });

        if (this.particles.length > 0) {
            this.animationId = requestAnimationFrame(() => this.animate());
        } else {
            this.destroy();
        }
    }
    
    pause() {
        this.isVisible = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        if (!this.isVisible && this.particles.length > 0) {
            this.isVisible = true;
            this.animate();
        }
    }
    
    destroy() {
        this.pause();
        if (this.canvas) {
            this.canvas.remove();
        }
    }

    trigger(x = window.innerWidth / 2, y = window.innerHeight / 2) {
        this.init();
        this.createParticles(x, y);
        this.animate();
    }
}

// ============================================
// 波浪背景效果
// ============================================

class WaveBackground {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.waves = [];
        this.animationId = null;
        this.isVisible = true;
        this.observer = null;
        this.init();
    }

    init() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'wave-canvas';
        this.canvas.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 300px;
            pointer-events: none;
            z-index: 0;
            opacity: 0.3;
        `;
        document.body.insertBefore(this.canvas, document.body.firstChild);

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        window.addEventListener('resize', () => this.resize());

        // 监听页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });

        // 使用 IntersectionObserver 监听 canvas 是否在视口内
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.resume();
                } else {
                    this.pause();
                }
            });
        }, { threshold: 0.1 });
        
        this.observer.observe(this.canvas);

        // 创建多层波浪
        this.waves = [
            { y: 0, length: 0.01, amplitude: 50, frequency: 0.01 },
            { y: 0, length: 0.015, amplitude: 40, frequency: 0.015 },
            { y: 0, length: 0.02, amplitude: 30, frequency: 0.02 }
        ];

        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = 300;
    }

    drawWave(wave, time) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height);

        for (let x = 0; x < this.canvas.width; x++) {
            const y = wave.amplitude * Math.sin(x * wave.length + time * wave.frequency) + this.canvas.height / 2;
            this.ctx.lineTo(x, y);
        }

        this.ctx.lineTo(this.canvas.width, this.canvas.height);
        this.ctx.closePath();

        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
        gradient.addColorStop(1, 'rgba(118, 75, 162, 0.1)');
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }

    animate(time = 0) {
        if (!this.isVisible) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.waves.forEach(wave => {
            this.drawWave(wave, time);
        });

        this.animationId = requestAnimationFrame((t) => this.animate(t));
    }
    
    pause() {
        this.isVisible = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    resume() {
        if (!this.isVisible) {
            this.isVisible = true;
            this.animate();
        }
    }
    
    destroy() {
        this.pause();
        if (this.observer) {
            this.observer.disconnect();
        }
        if (this.canvas) {
            this.canvas.remove();
        }
    }
}

// 更新初始化函数
const originalInit = initVisualEffects;
initVisualEffects = function() {
    originalInit();
    
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (!prefersReducedMotion) {
        // 星空背景（仅桌面端）- 已禁用
        // if (!isMobile) {
        //     new StarField(80);
        //     console.log('✨ 星空背景已启用');
        // }
        
        // 波浪背景 - 已禁用
        // new WaveBackground();
        // console.log('✨ 波浪背景已启用');
    }
};

// 导出到全局
window.Confetti = Confetti;
window.MouseTrail = MouseTrail;

// 为成功操作添加五彩纸屑效果
window.celebrateSuccess = function(x, y) {
    const confetti = new Confetti();
    confetti.trigger(x, y);
};
