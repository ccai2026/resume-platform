/**
 * 结构化简历编辑器
 * 支持模块化编辑、拖拽排序、模板库、字数统计
 */

// ============================================
// 安全工具函数
// ============================================

/**
 * HTML转义函数 - 防止XSS攻击
 */
function escapeHtml(text) {
    if (typeof text !== 'string') return text;
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 安全地设置innerHTML
 */
function safeSetInnerHTML(element, html) {
    // 基本的XSS过滤
    const cleaned = html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
        .replace(/javascript:/gi, '');
    element.innerHTML = cleaned;
}

// ============================================
// 结构化编辑器主类
// ============================================

class StructuredResumeEditor {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.modules = [];
        this.templates = this.loadTemplates();
        this.init();
    }

    init() {
        if (!this.container) return;
        
        this.render();
        this.bindEvents();
        this.initDragSort();
        this.initWordCount();
    }

    render() {
        this.container.innerHTML = `
            <div class="structured-editor">
                <!-- 工具栏 -->
                <div class="editor-toolbar">
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('basic')">
                        <i class="bi bi-person-badge"></i> 基本信息
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('education')">
                        <i class="bi bi-mortarboard"></i> 教育背景
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('work')">
                        <i class="bi bi-briefcase"></i> 工作经历
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('project')">
                        <i class="bi bi-folder"></i> 项目经验
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('skill')">
                        <i class="bi bi-star"></i> 技能特长
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light" onclick="structuredEditor.addModule('summary')">
                        <i class="bi bi-chat-quote"></i> 自我评价
                    </button>
                </div>

                <!-- 模块容器 -->
                <div class="editor-modules" id="editorModules"></div>

                <!-- 字数统计 -->
                <div class="word-count-panel">
                    <div class="word-count-item">
                        <span class="label">总字数</span>
                        <span class="count" id="totalWords">0</span>
                    </div>
                    <div class="word-count-item">
                        <span class="label">建议范围</span>
                        <span class="range">800-1200字</span>
                    </div>
                </div>
            </div>
        `;
    }


    addModule(type) {
        const moduleId = 'module_' + Date.now();
        const module = {
            id: moduleId,
            type: type,
            data: {}
        };
        
        this.modules.push(module);
        this.renderModule(module);
        this.updateWordCount();
    }

    renderModule(module) {
        const modulesContainer = document.getElementById('editorModules');
        const moduleHtml = this.getModuleTemplate(module);
        
        const moduleElement = document.createElement('div');
        moduleElement.className = 'editor-module glass-card';
        moduleElement.id = module.id;
        moduleElement.draggable = true;
        moduleElement.innerHTML = moduleHtml;
        
        modulesContainer.appendChild(moduleElement);
    }

    getModuleTemplate(module) {
        const templates = {
            basic: this.getBasicInfoTemplate(module),
            education: this.getEducationTemplate(module),
            work: this.getWorkTemplate(module),
            project: this.getProjectTemplate(module),
            skill: this.getSkillTemplate(module),
            summary: this.getSummaryTemplate(module)
        };
        
        return templates[module.type] || '';
    }

    getBasicInfoTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-person-badge"></i>
                    <span>基本信息</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">姓名 *</label>
                        <input type="text" class="form-control modern-input" placeholder="请输入姓名" 
                               data-module="${module.id}" data-field="name">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">性别</label>
                        <select class="form-control modern-input" data-module="${module.id}" data-field="gender">
                            <option value="">请选择</option>
                            <option value="男">男</option>
                            <option value="女">女</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">出生日期</label>
                        <input type="date" class="form-control modern-input" 
                               data-module="${module.id}" data-field="birthday">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">手机号码 *</label>
                        <input type="tel" class="form-control modern-input" placeholder="请输入手机号" 
                               data-module="${module.id}" data-field="phone">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">电子邮箱 *</label>
                        <input type="email" class="form-control modern-input" placeholder="请输入邮箱" 
                               data-module="${module.id}" data-field="email">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">现居地址</label>
                        <input type="text" class="form-control modern-input" placeholder="城市" 
                               data-module="${module.id}" data-field="location">
                    </div>
                </div>
            </div>
        `;
    }

    getEducationTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-mortarboard"></i>
                    <span>教育背景</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.useTemplate('${module.id}', 'education')">
                        <i class="bi bi-file-text"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">学校名称 *</label>
                        <input type="text" class="form-control modern-input" placeholder="如：清华大学" 
                               data-module="${module.id}" data-field="school">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">学历 *</label>
                        <select class="form-control modern-input" data-module="${module.id}" data-field="degree">
                            <option value="">请选择</option>
                            <option value="博士">博士</option>
                            <option value="硕士">硕士</option>
                            <option value="本科">本科</option>
                            <option value="专科">专科</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">专业</label>
                        <input type="text" class="form-control modern-input" placeholder="如：计算机科学与技术" 
                               data-module="${module.id}" data-field="major">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">在校时间</label>
                        <input type="text" class="form-control modern-input" placeholder="如：2018.09 - 2022.06" 
                               data-module="${module.id}" data-field="period">
                    </div>
                    <div class="col-12">
                        <label class="form-label">主要课程/成就</label>
                        <textarea class="form-control modern-input" rows="3" 
                                  placeholder="列举主要课程、GPA、获奖情况等"
                                  data-module="${module.id}" data-field="description"></textarea>
                    </div>
                </div>
            </div>
        `;
    }

    getWorkTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-briefcase"></i>
                    <span>工作经历</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.useTemplate('${module.id}', 'work')">
                        <i class="bi bi-file-text"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label">公司名称 *</label>
                        <input type="text" class="form-control modern-input" placeholder="如：阿里巴巴集团" 
                               data-module="${module.id}" data-field="company">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">职位 *</label>
                        <input type="text" class="form-control modern-input" placeholder="如：高级前端工程师" 
                               data-module="${module.id}" data-field="position">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">工作时间</label>
                        <input type="text" class="form-control modern-input" placeholder="如：2020.07 - 至今" 
                               data-module="${module.id}" data-field="period">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">所在部门</label>
                        <input type="text" class="form-control modern-input" placeholder="如：技术部" 
                               data-module="${module.id}" data-field="department">
                    </div>
                    <div class="col-12">
                        <label class="form-label">工作内容/成就 *</label>
                        <textarea class="form-control modern-input" rows="5" 
                                  placeholder="描述主要工作职责、项目经验、工作成果等（建议使用要点形式）"
                                  data-module="${module.id}" data-field="description"></textarea>
                        <small class="text-light-secondary">
                            <i class="bi bi-lightbulb"></i> 提示：使用数字量化成果，如"提升性能30%"、"管理团队10人"
                        </small>
                    </div>
                </div>
            </div>
        `;
    }


    getProjectTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-folder"></i>
                    <span>项目经验</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.useTemplate('${module.id}', 'project')">
                        <i class="bi bi-file-text"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-md-8">
                        <label class="form-label">项目名称 *</label>
                        <input type="text" class="form-control modern-input" placeholder="如：电商平台后台管理系统" 
                               data-module="${module.id}" data-field="name">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">项目时间</label>
                        <input type="text" class="form-control modern-input" placeholder="如：2021.03 - 2021.08" 
                               data-module="${module.id}" data-field="period">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">项目角色</label>
                        <input type="text" class="form-control modern-input" placeholder="如：技术负责人" 
                               data-module="${module.id}" data-field="role">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">技术栈</label>
                        <input type="text" class="form-control modern-input" placeholder="如：Vue3, Node.js, MySQL" 
                               data-module="${module.id}" data-field="tech">
                    </div>
                    <div class="col-12">
                        <label class="form-label">项目描述 *</label>
                        <textarea class="form-control modern-input" rows="5" 
                                  placeholder="描述项目背景、你的职责、技术难点、项目成果等"
                                  data-module="${module.id}" data-field="description"></textarea>
                    </div>
                </div>
            </div>
        `;
    }

    getSkillTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-star"></i>
                    <span>技能特长</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.useTemplate('${module.id}', 'skill')">
                        <i class="bi bi-file-text"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-12">
                        <label class="form-label">专业技能</label>
                        <textarea class="form-control modern-input" rows="4" 
                                  placeholder="列举你的专业技能，如：编程语言、框架、工具等"
                                  data-module="${module.id}" data-field="professional"></textarea>
                    </div>
                    <div class="col-12">
                        <label class="form-label">语言能力</label>
                        <textarea class="form-control modern-input" rows="2" 
                                  placeholder="如：英语 CET-6，能流利进行口语交流"
                                  data-module="${module.id}" data-field="language"></textarea>
                    </div>
                    <div class="col-12">
                        <label class="form-label">其他技能</label>
                        <textarea class="form-control modern-input" rows="2" 
                                  placeholder="如：驾照、证书、特长等"
                                  data-module="${module.id}" data-field="other"></textarea>
                    </div>
                </div>
            </div>
        `;
    }

    getSummaryTemplate(module) {
        return `
            <div class="module-header">
                <div class="module-title">
                    <i class="bi bi-chat-quote"></i>
                    <span>自我评价</span>
                </div>
                <div class="module-actions">
                    <button type="button" class="btn-icon" onclick="structuredEditor.useTemplate('${module.id}', 'summary')">
                        <i class="bi bi-file-text"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.toggleModule('${module.id}')">
                        <i class="bi bi-chevron-up"></i>
                    </button>
                    <button type="button" class="btn-icon" onclick="structuredEditor.removeModule('${module.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="module-content">
                <div class="row g-3">
                    <div class="col-12">
                        <label class="form-label">个人评价</label>
                        <textarea class="form-control modern-input" rows="5" 
                                  placeholder="简要介绍你的优势、特点、职业目标等（建议100-200字）"
                                  data-module="${module.id}" data-field="content"></textarea>
                        <small class="text-light-secondary">
                            <i class="bi bi-lightbulb"></i> 提示：突出你的核心竞争力和与岗位的匹配度
                        </small>
                    </div>
                </div>
            </div>
        `;
    }

    toggleModule(moduleId) {
        const module = document.getElementById(moduleId);
        const content = module.querySelector('.module-content');
        const icon = module.querySelector('.module-header .bi-chevron-up, .module-header .bi-chevron-down');
        
        if (content.style.display === 'none') {
            content.style.display = 'block';
            icon.className = 'bi bi-chevron-up';
        } else {
            content.style.display = 'none';
            icon.className = 'bi bi-chevron-down';
        }
    }

    removeModule(moduleId) {
        if (confirm('确定要删除这个模块吗？')) {
            const module = document.getElementById(moduleId);
            module.remove();
            
            this.modules = this.modules.filter(m => m.id !== moduleId);
            this.updateWordCount();
            toast.success('模块已删除');
        }
    }

    bindEvents() {
        // 监听所有输入变化
        this.container.addEventListener('input', (e) => {
            if (e.target.matches('[data-module]')) {
                this.updateWordCount();
                this.saveData();
            }
        });
    }

    initDragSort() {
        const modulesContainer = document.getElementById('editorModules');
        if (!modulesContainer) return;

        let draggedElement = null;

        modulesContainer.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('editor-module')) {
                draggedElement = e.target;
                e.target.style.opacity = '0.5';
            }
        });

        modulesContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            const target = e.target.closest('.editor-module');
            
            if (target && target !== draggedElement) {
                const rect = target.getBoundingClientRect();
                const midpoint = rect.top + rect.height / 2;
                
                if (e.clientY < midpoint) {
                    modulesContainer.insertBefore(draggedElement, target);
                } else {
                    modulesContainer.insertBefore(draggedElement, target.nextSibling);
                }
            }
        });

        modulesContainer.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('editor-module')) {
                e.target.style.opacity = '1';
                this.saveData();
            }
        });
    }

    initWordCount() {
        this.updateWordCount();
    }

    updateWordCount() {
        let totalWords = 0;
        
        // 统计所有文本输入的字数
        const inputs = this.container.querySelectorAll('input[type="text"], textarea');
        inputs.forEach(input => {
            const text = input.value.trim();
            totalWords += text.length;
        });
        
        const totalWordsElement = document.getElementById('totalWords');
        if (totalWordsElement) {
            totalWordsElement.textContent = totalWords;
            
            // 根据字数设置颜色
            if (totalWords < 800) {
                totalWordsElement.style.color = '#f59e0b';
            } else if (totalWords > 1200) {
                totalWordsElement.style.color = '#ef4444';
            } else {
                totalWordsElement.style.color = '#10b981';
            }
        }
    }

    saveData() {
        // 收集所有模块数据
        const data = {
            modules: []
        };
        
        const moduleElements = document.querySelectorAll('.editor-module');
        moduleElements.forEach(moduleEl => {
            const moduleId = moduleEl.id;
            const moduleData = {
                id: moduleId,
                type: this.getModuleType(moduleEl),
                fields: {}
            };
            
            // 收集模块内的所有字段
            const fields = moduleEl.querySelectorAll('[data-field]');
            fields.forEach(field => {
                const fieldName = field.dataset.field;
                moduleData.fields[fieldName] = field.value;
            });
            
            data.modules.push(moduleData);
        });
        
        // 保存到隐藏字段
        const structuredDataInput = document.getElementById('structured_data');
        if (structuredDataInput) {
            structuredDataInput.value = JSON.stringify(data);
        }
    }

    getModuleType(moduleEl) {
        const icon = moduleEl.querySelector('.module-title i');
        if (icon.classList.contains('bi-person-badge')) return 'basic';
        if (icon.classList.contains('bi-mortarboard')) return 'education';
        if (icon.classList.contains('bi-briefcase')) return 'work';
        if (icon.classList.contains('bi-folder')) return 'project';
        if (icon.classList.contains('bi-star')) return 'skill';
        if (icon.classList.contains('bi-chat-quote')) return 'summary';
        return 'unknown';
    }


    // ============================================
    // 内容模板库
    // ============================================

    loadTemplates() {
        return {
            education: [
                {
                    name: '本科模板',
                    data: {
                        school: '清华大学',
                        degree: '本科',
                        major: '计算机科学与技术',
                        period: '2018.09 - 2022.06',
                        description: '• GPA: 3.8/4.0，专业排名前10%\n• 主修课程：数据结构、算法设计、操作系统、计算机网络\n• 获得校级一等奖学金、优秀学生干部称号'
                    }
                },
                {
                    name: '硕士模板',
                    data: {
                        school: '北京大学',
                        degree: '硕士',
                        major: '软件工程',
                        period: '2022.09 - 2025.06',
                        description: '• 研究方向：人工智能与机器学习\n• 发表SCI论文2篇，EI论文1篇\n• 参与国家自然科学基金项目'
                    }
                }
            ],
            work: [
                {
                    name: '技术岗位模板',
                    data: {
                        company: '阿里巴巴集团',
                        position: '高级前端工程师',
                        period: '2020.07 - 至今',
                        department: '技术部',
                        description: '• 负责公司核心业务系统的前端开发，使用Vue3+TypeScript技术栈\n• 主导前端架构升级，性能优化使页面加载速度提升40%\n• 带领5人团队完成3个重点项目，按时交付率100%\n• 建立前端代码规范和最佳实践文档，提升团队开发效率'
                    }
                },
                {
                    name: '管理岗位模板',
                    data: {
                        company: '腾讯科技',
                        position: '产品经理',
                        period: '2019.03 - 2022.12',
                        department: '产品部',
                        description: '• 负责移动端产品规划和设计，用户量从0增长至500万\n• 主导产品需求分析、原型设计、项目管理全流程\n• 协调技术、设计、运营团队，确保产品按时上线\n• 通过数据分析优化产品功能，用户留存率提升25%'
                    }
                }
            ],
            project: [
                {
                    name: 'Web项目模板',
                    data: {
                        name: '电商平台后台管理系统',
                        period: '2021.03 - 2021.08',
                        role: '技术负责人',
                        tech: 'Vue3, Element Plus, Node.js, MySQL',
                        description: '• 项目背景：为公司电商业务开发一套完整的后台管理系统\n• 技术职责：负责前端架构设计、核心模块开发、团队技术指导\n• 技术亮点：采用微前端架构，实现模块化开发和独立部署\n• 项目成果：系统上线后支撑日均10万订单处理，运行稳定'
                    }
                },
                {
                    name: '移动端项目模板',
                    data: {
                        name: '智能健康管理APP',
                        period: '2020.06 - 2020.12',
                        role: '前端开发工程师',
                        tech: 'React Native, Redux, RESTful API',
                        description: '• 项目背景：开发一款健康数据记录和分析的移动应用\n• 主要职责：负责APP前端开发，实现数据可视化和交互功能\n• 技术难点：解决大量数据渲染性能问题，优化列表滚动体验\n• 项目成果：APP上线3个月获得10万+下载量，评分4.8/5.0'
                    }
                }
            ],
            skill: [
                {
                    name: '前端工程师模板',
                    data: {
                        professional: '• 编程语言：精通JavaScript/TypeScript，熟悉Python\n• 前端框架：Vue3、React、Angular，有大型项目经验\n• 工程化：Webpack、Vite、Git、CI/CD\n• 其他技能：Node.js、MySQL、Redis、Docker',
                        language: '• 英语：CET-6，能阅读英文技术文档，进行基本口语交流',
                        other: '• 驾照：C1驾照\n• 证书：软件设计师（中级）'
                    }
                },
                {
                    name: '后端工程师模板',
                    data: {
                        professional: '• 编程语言：精通Java、Python，熟悉Go\n• 框架技术：Spring Boot、MyBatis、Django\n• 数据库：MySQL、PostgreSQL、MongoDB、Redis\n• 中间件：RabbitMQ、Kafka、Elasticsearch',
                        language: '• 英语：CET-6，能流利阅读英文技术文档',
                        other: '• 证书：系统架构设计师（高级）\n• 开源贡献：GitHub 500+ stars项目贡献者'
                    }
                }
            ],
            summary: [
                {
                    name: '技术型模板',
                    data: {
                        content: '5年互联网开发经验，精通前端技术栈，有大型项目架构经验。擅长性能优化和工程化建设，注重代码质量和团队协作。热爱技术，持续学习新技术，有良好的问题分析和解决能力。希望加入优秀团队，承担更多技术挑战。'
                    }
                },
                {
                    name: '综合型模板',
                    data: {
                        content: '3年产品和项目管理经验，具备良好的沟通协调能力和团队管理能力。熟悉互联网产品开发流程，能够独立完成产品规划、需求分析、项目管理等工作。注重用户体验和数据驱动，有成功的产品案例。期待在更大的平台发挥价值。'
                    }
                }
            ]
        };
    }

    useTemplate(moduleId, type) {
        const templates = this.templates[type];
        if (!templates || templates.length === 0) {
            toast.info('暂无可用模板');
            return;
        }

        // 显示模板选择对话框
        this.showTemplateDialog(moduleId, type, templates);
    }

    showTemplateDialog(moduleId, type, templates) {
        const dialog = document.createElement('div');
        dialog.className = 'loading-overlay';
        dialog.innerHTML = `
            <div class="glass-card" style="max-width: 600px; max-height: 80vh; overflow-y: auto;">
                <h5 class="mb-4">选择模板</h5>
                <div class="template-list">
                    ${templates.map((template, index) => `
                        <div class="template-item" onclick="structuredEditor.applyTemplate('${moduleId}', '${type}', ${index})">
                            <div class="template-name">
                                <i class="bi bi-file-text"></i>
                                ${template.name}
                            </div>
                            <div class="template-preview">
                                ${this.getTemplatePreview(template.data)}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-outline-light w-100 mt-3" onclick="this.closest('.loading-overlay').remove()">
                    取消
                </button>
            </div>
        `;
        document.body.appendChild(dialog);
    }

    getTemplatePreview(data) {
        const preview = Object.values(data).slice(0, 2).join(' | ');
        return preview.length > 100 ? preview.substring(0, 100) + '...' : preview;
    }

    applyTemplate(moduleId, type, templateIndex) {
        const template = this.templates[type][templateIndex];
        if (!template) return;

        // 填充模板数据到模块
        const module = document.getElementById(moduleId);
        Object.entries(template.data).forEach(([field, value]) => {
            const input = module.querySelector(`[data-field="${field}"]`);
            if (input) {
                input.value = value;
            }
        });

        // 关闭对话框
        document.querySelector('.loading-overlay').remove();
        
        this.updateWordCount();
        this.saveData();
        toast.success('模板已应用');
    }
}

// ============================================
// 文件上传管理器
// ============================================

class FileUploadManager {
    constructor() {
        this.maxPhotoSize = 10 * 1024 * 1024; // 10MB
        this.maxCertSize = 10 * 1024 * 1024; // 10MB
        this.allowedPhotoTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        this.allowedCertTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    }

    initPhotoUpload(inputId, previewId) {
        console.log('📸 初始化照片上传, inputId:', inputId, 'previewId:', previewId);
        
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        
        if (!input || !preview) {
            console.error('❌ 找不到元素, input:', input, 'preview:', preview);
            return;
        }

        console.log('✅ 找到元素, 添加change监听器');

        input.addEventListener('change', (e) => {
            console.log('📁 文件选择change事件触发');
            console.log('选择的文件:', e.target.files);
            
            const file = e.target.files[0];
            if (!file) {
                console.log('⚠️ 没有选择文件');
                return;
            }

            console.log('📄 文件信息:', {
                name: file.name,
                type: file.type,
                size: file.size
            });

            // 验证文件
            if (!this.validatePhoto(file)) {
                console.log('❌ 文件验证失败');
                input.value = '';
                return;
            }

            console.log('✅ 文件验证通过，开始预览');
            // 预览图片
            this.previewPhoto(file, preview, inputId);
        });
        
        // 如果已有照片，添加删除按钮
        this.addDeleteButtonIfNeeded(preview, inputId);
        console.log('✅ 照片上传初始化完成');
    }

    validatePhoto(file) {
        console.log('🔍 验证照片文件:');
        console.log('  - 文件名:', file.name);
        console.log('  - 文件类型:', file.type);
        console.log('  - 文件大小:', file.size, '字节 (', (file.size / 1024 / 1024).toFixed(2), 'MB)');
        console.log('  - 允许的类型:', this.allowedPhotoTypes);
        console.log('  - 最大大小:', this.maxPhotoSize, '字节 (', (this.maxPhotoSize / 1024 / 1024), 'MB)');
        
        if (!this.allowedPhotoTypes.includes(file.type)) {
            console.error('❌ 文件类型不支持:', file.type);
            if (typeof toast !== 'undefined') {
                toast.error('只支持 JPG、PNG 格式的图片');
            } else {
                alert('只支持 JPG、PNG 格式的图片\n当前文件类型: ' + file.type);
            }
            return false;
        }

        if (file.size > this.maxPhotoSize) {
            console.error('❌ 文件太大:', file.size, '>', this.maxPhotoSize);
            if (typeof toast !== 'undefined') {
                toast.error(`照片大小不能超过 10MB（当前：${(file.size / 1024 / 1024).toFixed(2)} MB）`);
            } else {
                alert('照片大小不能超过 10MB\n当前文件大小: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB');
            }
            return false;
        }

        console.log('✅ 文件验证通过');
        return true;
    }
    
    showMessage(message, type = 'info') {
        if (typeof toast !== 'undefined') {
            toast[type](message);
        } else {
            alert(message);
        }
    }

    previewPhoto(file, previewElement, inputId) {
        // 使用 URL.createObjectURL 替代 Base64，性能更好
        const objectURL = URL.createObjectURL(file);
        const previewId = previewElement.id;
        const previewCard = document.getElementById('photo_preview_card');
        
        // 存储 objectURL 以便后续清理
        if (!previewElement.dataset.objectUrl) {
            previewElement.dataset.objectUrl = objectURL;
        } else {
            // 清理旧的 objectURL
            URL.revokeObjectURL(previewElement.dataset.objectUrl);
            previewElement.dataset.objectUrl = objectURL;
        }
        
        // 隐藏已有照片的预览卡片
        if (previewCard) {
            previewCard.style.display = 'none';
        }
        
        // 显示新照片预览（会自动显示在上传区域上方）
        previewElement.style.display = 'block';
        previewElement.innerHTML = `
            <div class="photo-preview-card">
                <div class="photo-preview-wrapper">
                    <img src="${objectURL}" alt="照片预览" class="photo-preview-img">
                    <button type="button" class="photo-delete-btn" onclick="window.fileUploadManager.clearPhoto('${inputId}', '${previewId}')" title="删除照片">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
                <div class="photo-preview-info">
                    <i class="bi bi-clock-fill text-warning"></i>
                    <span>新照片（保存后生效）</span>
                </div>
            </div>
        `;
        console.log('✅ 照片预览已更新（显示在上传区域上方）, inputId:', inputId, 'previewId:', previewId);
    }

    clearPhoto(inputId, previewId) {
        console.log('🗑️ 开始删除照片, inputId:', inputId, 'previewId:', previewId);
        
        const input = document.getElementById(inputId || 'photo_upload');
        const preview = document.getElementById(previewId || 'photo_preview');
        const previewCard = document.getElementById('photo_preview_card');
        
        console.log('Input元素:', input);
        console.log('Preview元素:', preview);
        console.log('PreviewCard元素:', previewCard);
        
        if (input) {
            input.value = '';
            // 触发change事件以确保状态更新
            input.dispatchEvent(new Event('change', { bubbles: true }));
            console.log('✅ 照片input已清空, 当前值:', input.value);
        } else {
            console.error('❌ 找不到input元素:', inputId);
        }
        
        // 隐藏已上传照片的预览卡片
        if (previewCard) {
            previewCard.style.display = 'none';
            console.log('✅ 照片预览卡片已隐藏');
        }
        
        if (preview) {
            // 清理 objectURL 避免内存泄漏
            if (preview.dataset.objectUrl) {
                URL.revokeObjectURL(preview.dataset.objectUrl);
                delete preview.dataset.objectUrl;
                console.log('✅ objectURL已清理');
            }
            
            preview.innerHTML = '';
            preview.style.display = 'none';
            console.log('✅ 照片预览已清空');
        } else {
            console.error('❌ 找不到preview元素:', previewId);
        }
        
        if (typeof toast !== 'undefined') {
            toast.success('照片已删除，可以重新上传');
        } else {
            alert('照片已删除，可以重新上传');
        }
    }
    
    addDeleteButtonToExistingCerts(listId) {
        console.log('🔍 为已有证书添加删除按钮');
        const list = document.getElementById(listId);
        if (!list) {
            console.error('❌ 找不到证书列表:', listId);
            return;
        }
        
        const existingCerts = list.querySelectorAll('.cert-item');
        console.log('找到', existingCerts.length, '个已有证书');
        
        existingCerts.forEach((cert, index) => {
            // 检查是否已有删除按钮
            if (cert.querySelector('button')) {
                console.log('证书', index, '已有删除按钮，跳过');
                return;
            }
            
            // 生成唯一ID
            if (!cert.id) {
                cert.id = 'existing_cert_' + Date.now() + '_' + index;
            }
            
            // 获取证书名称
            const certName = cert.querySelector('span')?.textContent || '证书';
            
            // 更新样式（使用!important确保优先级）
            cert.style.cssText = 'display: flex !important; align-items: center !important; justify-content: space-between !important; padding: 12px !important; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; margin-bottom: 10px !important; background: white !important; transition: all 0.2s !important;';
            
            // 更新内部结构
            const icon = cert.querySelector('i');
            const span = cert.querySelector('span');
            if (icon && span) {
                icon.style.cssText = 'font-size: 1.8rem; color: #0d6efd; margin-right: 12px;';
                span.style.cssText = 'flex: 1; color: #1e293b; font-weight: 500;';
            }
            
            // 添加删除按钮
            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn btn-sm btn-outline-danger';
            deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
            deleteBtn.style.cssText = 'flex-shrink: 0; margin-left: 12px;';
            deleteBtn.onclick = () => {
                console.log('🗑️ 删除已有证书:', cert.id);
                this.removeCert(cert.id);
            };
            
            cert.appendChild(deleteBtn);
            console.log('✅ 为证书', index, '添加了删除按钮');
        });
    }
    
    addDeleteButtonIfNeeded(previewElement, inputId) {
        console.log('🔍 检查是否需要添加删除按钮');
        // 检查是否已有照片（服务器端渲染的）
        const existingImg = previewElement.querySelector('img');
        const existingBtn = previewElement.querySelector('button');
        
        console.log('已有图片:', existingImg);
        console.log('已有按钮:', existingBtn);
        
        if (existingImg && !existingBtn) {
            // 有图片但没有删除按钮，添加一个
            console.log('✅ 添加删除按钮');
            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn btn-sm btn-outline-danger mt-2';
            deleteBtn.innerHTML = '<i class="bi bi-trash"></i> 删除照片';
            deleteBtn.onclick = () => {
                console.log('🗑️ 删除按钮被点击');
                this.clearPhoto(inputId, previewElement.id);
            };
            previewElement.appendChild(deleteBtn);
            console.log('✅ 删除按钮已添加');
        } else {
            console.log('⚠️ 不需要添加删除按钮');
        }
    }

    initCertUpload(inputId, listId) {
        console.log('📜 初始化证书上传, inputId:', inputId, 'listId:', listId);
        
        const input = document.getElementById(inputId);
        const list = document.getElementById(listId);
        
        if (!input || !list) {
            console.error('❌ 找不到元素, input:', input, 'list:', list);
            return;
        }

        console.log('✅ 找到元素, 添加change监听器');
        
        // 存储所有文件
        if (!input.allFiles) {
            input.allFiles = [];
        }

        input.addEventListener('change', (e) => {
            console.log('📁 证书选择change事件触发');
            console.log('选择的文件数量:', e.target.files.length);
            
            const files = Array.from(e.target.files);
            
            if (files.length === 0) {
                console.log('⚠️ 用户取消了选择');
                return;
            }
            
            console.log('📄 开始处理', files.length, '个文件');
            
            let successCount = 0;
            files.forEach((file, index) => {
                console.log(`处理文件 ${index + 1}/${files.length}:`, file.name);
                if (this.validateCert(file)) {
                    // 添加到文件列表
                    input.allFiles.push(file);
                    this.addCertToList(file, list);
                    successCount++;
                } else {
                    console.error('文件验证失败:', file.name);
                }
            });
            
            console.log(`✅ 成功添加 ${successCount}/${files.length} 个证书`);
            console.log('当前总文件数:', input.allFiles.length);
            
            // 更新input的files（使用DataTransfer）
            this.updateInputFiles(input);
        });
        
        console.log('✅ 证书上传初始化完成');
    }
    
    updateInputFiles(input) {
        try {
            const dt = new DataTransfer();
            input.allFiles.forEach(file => {
                dt.items.add(file);
            });
            input.files = dt.files;
            console.log('✅ Input files已更新, 文件数:', input.files.length);
        } catch (e) {
            console.error('❌ 更新input files失败:', e);
        }
    }

    validateCert(file) {
        console.log('🔍 验证证书文件:');
        console.log('  - 文件名:', file.name);
        console.log('  - 文件类型:', file.type);
        console.log('  - 文件大小:', file.size, '字节 (', (file.size / 1024 / 1024).toFixed(2), 'MB)');
        console.log('  - 允许的类型:', this.allowedCertTypes);
        console.log('  - 最大大小:', this.maxCertSize, '字节 (', (this.maxCertSize / 1024 / 1024), 'MB)');
        
        if (!this.allowedCertTypes.includes(file.type)) {
            console.error('❌ 证书文件类型不支持:', file.type);
            if (typeof toast !== 'undefined') {
                toast.error('证书只支持 JPG、PNG、PDF 格式');
            } else {
                alert('证书只支持 JPG、PNG、PDF 格式\n当前文件类型: ' + file.type);
            }
            return false;
        }

        if (file.size > this.maxCertSize) {
            console.error('❌ 证书文件太大:', file.size, '>', this.maxCertSize);
            if (typeof toast !== 'undefined') {
                toast.error(`证书文件大小不能超过 10MB（当前：${(file.size / 1024 / 1024).toFixed(2)} MB）`);
            } else {
                alert('证书文件大小不能超过 10MB\n当前文件大小: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB');
            }
            return false;
        }

        console.log('✅ 证书文件验证通过');
        return true;
    }

    addCertToList(file, listElement) {
        const certId = 'cert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        console.log('➕ 添加证书到列表, ID:', certId, '文件:', file.name);
        
        const certCard = document.createElement('div');
        certCard.className = 'cert-card';
        certCard.id = certId;
        
        const isPdf = file.type === 'application/pdf';
        const isImage = file.type.startsWith('image/');
        
        // 创建卡片HTML结构（不显示文件大小）
        certCard.innerHTML = `
            <div class="cert-thumbnail ${isPdf ? 'cert-thumbnail-pdf' : ''}">
                ${isPdf ? '<i class="bi bi-file-pdf"></i>' : '<div class="cert-loading">加载中...</div>'}
            </div>
            <div class="cert-card-info">
                <div class="cert-name" title="${file.name}">${file.name}</div>
                <div class="cert-meta">
                    <i class="bi bi-clock-fill text-warning"></i>
                    <span>新上传</span>
                </div>
            </div>
            <button type="button" class="cert-delete-btn" onclick="window.fileUploadManager.removeCert('${certId}')" title="删除证书">
                <i class="bi bi-x-lg"></i>
            </button>
        `;
        
        // 为图片创建预览
        if (isImage) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const thumbnail = certCard.querySelector('.cert-thumbnail');
                if (thumbnail) {
                    thumbnail.innerHTML = `<img src="${e.target.result}" alt="证书预览">`;
                }
            };
            reader.readAsDataURL(file);
        }
        
        // 确保列表容器使用Grid布局
        if (!listElement.classList.contains('cert-list-preview')) {
            listElement.classList.add('cert-list-preview');
            listElement.style.display = 'grid';
        }
        
        listElement.appendChild(certCard);
        console.log('✅ 证书已添加到DOM（显示在上传区域上方）, 当前列表中证书数量:', listElement.children.length);
        
        // 滚动到新添加的证书
        setTimeout(() => {
            certCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
        // 显示成功提示
        if (typeof toast !== 'undefined') {
            toast.success('证书已添加: ' + file.name);
        }
    }

    removeCert(certId) {
        console.log('🗑️ 删除证书, ID:', certId);
        
        const cert = document.getElementById(certId);
        if (!cert) {
            console.error('❌ 找不到证书元素:', certId);
            return;
        }
        
        // 获取证书名称 - 优先从data属性获取，然后从span获取
        let fileName = cert.getAttribute('data-cert-name');
        if (!fileName) {
            const span = cert.querySelector('span');
            fileName = span ? span.textContent.trim() : '证书';
        }
        console.log('找到证书元素:', fileName);
        
        // 确认删除
        if (!confirm(`确定要删除证书 "${fileName}" 吗？`)) {
            console.log('⚠️ 用户取消删除');
            return;
        }
        
        // 检查是否是已有证书（服务器端的）
        const isExisting = certId.startsWith('existing_cert_');
        
        if (isExisting) {
            console.log('📋 这是已有证书，需要标记为删除');
            
            // 创建隐藏字段标记要删除的证书
            let deleteInput = document.getElementById('delete_certificates');
            if (!deleteInput) {
                deleteInput = document.createElement('input');
                deleteInput.type = 'hidden';
                deleteInput.id = 'delete_certificates';
                deleteInput.name = 'delete_certificates';
                deleteInput.value = '';
                document.getElementById('resumeForm').appendChild(deleteInput);
                console.log('✅ 创建了delete_certificates隐藏字段');
            }
            
            // 添加到删除列表
            const deleteList = deleteInput.value ? deleteInput.value.split(',').filter(n => n.trim()) : [];
            if (!deleteList.includes(fileName)) {
                deleteList.push(fileName);
                deleteInput.value = deleteList.join(',');
                console.log('✅ 已标记删除:', deleteInput.value);
            }
        } else {
            console.log('📋 这是新上传的证书，从文件列表中移除');
            
            // 从input的文件列表中移除
            const input = document.getElementById('cert_upload');
            if (input && input.allFiles) {
                const fileIndex = input.allFiles.findIndex(f => f.name === fileName);
                
                if (fileIndex !== -1) {
                    input.allFiles.splice(fileIndex, 1);
                    console.log('✅ 从文件列表中移除, 剩余文件数:', input.allFiles.length);
                    
                    // 更新input的files
                    this.updateInputFiles(input);
                } else {
                    console.warn('⚠️ 在文件列表中找不到:', fileName);
                }
            }
        }
        
        // 添加淡出动画
        cert.style.transition = 'all 0.3s ease-out';
        cert.style.opacity = '0';
        cert.style.transform = 'translateX(20px)';
        
        setTimeout(() => {
            cert.remove();
            console.log('✅ 证书已从DOM删除');
            
            // 检查列表是否为空
            const list = document.getElementById('cert_list');
            if (list && list.children.length === 0) {
                list.innerHTML = '<p class="text-light-secondary">暂无证书</p>';
                console.log('📋 证书列表已清空');
            }
            
            // 显示成功提示
            if (typeof toast !== 'undefined') {
                toast.success(`证书 "${fileName}" 已删除`);
            }
        }, 300);
    }
}

// ============================================
// 全局实例
// ============================================

let structuredEditor, fileUploadManager;

// 导出到全局
window.StructuredResumeEditor = StructuredResumeEditor;
window.FileUploadManager = FileUploadManager;


// ============================================
// 兼容性包装类
// ============================================

class StructuredEditor {
    constructor(containerId, wordCountContainerId) {
        this.containerId = containerId;
        this.wordCountContainerId = wordCountContainerId;
        this.modules = [];
        this.init();
    }

    init() {
        const container = document.getElementById(this.containerId);
        if (!container) {
            console.error('容器不存在:', this.containerId);
            return;
        }
        
        // 初始化容器
        container.innerHTML = '<div id="modules-container"></div>';
        
        console.log('✅ 结构化编辑器已初始化');
    }

    addModule(config) {
        const moduleId = 'module_' + Date.now();
        const module = {
            id: moduleId,
            type: config.type || 'self_evaluation',
            title: config.title || this.getModuleTitle(config.type),
            content: config.content || '',
            order: this.modules.length
        };
        
        this.modules.push(module);
        this.renderModule(module);
        this.updateWordCount();
        
        console.log('✅ 模块已添加:', module.type);
    }

    getModuleTitle(type) {
        const titles = {
            'basic_info': '基本信息',
            'education': '教育背景',
            'work_experience': '工作经历',
            'project_experience': '项目经验',
            'skills': '技能特长',
            'self_evaluation': '自我评价',
            'training_moments': '培训精彩瞬间'
        };
        return titles[type] || '未命名模块';
    }

    renderModule(module) {
        const container = document.getElementById('modules-container');
        if (!container) return;

        const moduleEl = document.createElement('div');
        moduleEl.className = 'card mb-3';
        moduleEl.id = module.id;
        moduleEl.style.cssText = 'border: 1px solid var(--border-color); background: var(--card-bg);';
        
        // 如果是培训精彩瞬间模块，使用特殊渲染
        if (module.type === 'training_moments') {
            this.renderTrainingMomentsModule(module, moduleEl, container);
            return;
        }
        
        moduleEl.innerHTML = `
            <div class="card-header d-flex justify-content-between align-items-center" 
                 style="background: var(--card-bg); border-bottom: 1px solid var(--border-color); cursor: move;">
                <h6 class="mb-0" style="color: var(--text-primary);">
                    <i class="bi bi-grip-vertical me-2"></i>
                    ${module.title}
                </h6>
                <button type="button" class="btn btn-sm btn-danger" onclick="window.editorInstance.removeModule('${module.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
            <div class="card-body">
                <div id="editor-${module.id}" class="rich-text-editor" style="background: white; min-height: 200px;"></div>
                <small class="text-muted mt-2 d-block">
                    <i class="bi bi-info-circle"></i> 支持富文本格式：字体、字号、加粗、颜色、列表等
                </small>
            </div>
        `;
        
        container.appendChild(moduleEl);
        
        // 初始化Quill富文本编辑器
        if (typeof Quill !== 'undefined') {
            const quill = new Quill(`#editor-${module.id}`, {
                theme: 'snow',
                modules: {
                    toolbar: {
                        container: [
                            // 第一行：撤销/重做、字体、字号、标题
                            [{ 'undo': 'undo' }, { 'redo': 'redo' }],
                            [{ 'font': ['sans-serif', 'serif', 'monospace', 'microsoft-yahei', 'simsun', 'simhei'] }],
                            [{ 'size': ['small', false, 'large', 'huge'] }],
                            [{ 'header': [1, 2, 3, false] }],
                            
                            // 第二行：文字样式
                            ['bold', 'italic', 'underline', 'strike'],
                            [{ 'color': [] }, { 'background': [] }],
                            
                            // 第三行：列表、对齐、链接、清除
                            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                            [{ 'align': [] }],
                            ['link'],
                            ['clean']
                        ],
                        handlers: {
                            'undo': function() {
                                this.quill.history.undo();
                            },
                            'redo': function() {
                                this.quill.history.redo();
                            }
                        }
                    },
                    history: {
                        delay: 1000,
                        maxStack: 50,
                        userOnly: true
                    }
                },
                placeholder: `请输入${module.title}内容...`
            });
            
            // 添加自定义图标
            const undoButton = document.querySelector(`#editor-${module.id}`).previousElementSibling.querySelector('.ql-undo');
            const redoButton = document.querySelector(`#editor-${module.id}`).previousElementSibling.querySelector('.ql-redo');
            
            if (undoButton) {
                undoButton.innerHTML = '<i class="bi bi-arrow-counterclockwise"></i>';
                undoButton.title = '撤销 (Ctrl+Z)';
            }
            if (redoButton) {
                redoButton.innerHTML = '<i class="bi bi-arrow-clockwise"></i>';
                redoButton.title = '重做 (Ctrl+Y)';
            }
            
            // 设置初始内容
            if (module.content) {
                quill.root.innerHTML = module.content;
            }
            
            // 保存Quill实例到模块
            module.quillInstance = quill;
            
            // 监听内容变化
            quill.on('text-change', () => {
                this.updateModuleContent(module.id, quill.root.innerHTML);
            });
            
            // 添加键盘快捷键
            quill.keyboard.addBinding({
                key: 'Z',
                ctrlKey: true,
                handler: function() {
                    this.quill.history.undo();
                }
            });
            
            quill.keyboard.addBinding({
                key: 'Y',
                ctrlKey: true,
                handler: function() {
                    this.quill.history.redo();
                }
            });
            
            console.log('✅ 富文本编辑器已初始化:', module.id);
        } else {
            console.error('❌ Quill未加载，使用普通textarea');
            // 降级到普通textarea
            const editorDiv = moduleEl.querySelector(`#editor-${module.id}`);
            editorDiv.outerHTML = `
                <textarea class="form-control module-textarea" rows="6" 
                          data-module-id="${module.id}"
                          style="background: var(--input-bg); border: 1px solid var(--border-color); color: var(--text-primary);"
                          placeholder="请输入${module.title}内容...">${module.content || ''}</textarea>
            `;
            
            const textarea = moduleEl.querySelector('.module-textarea');
            if (textarea) {
                textarea.addEventListener('input', (e) => {
                    this.updateModuleContent(module.id, e.target.value);
                });
            }
        }
    }
    
    renderTrainingMomentsModule(module, moduleEl, container) {
        console.log('🎨 renderTrainingMomentsModule - 开始渲染');
        console.log('🎨 renderTrainingMomentsModule - 模块:', {
            id: module.id,
            title: module.title,
            type: module.type,
            hasPhotos: !!module.photos,
            photoCount: module.photos ? module.photos.length : 0
        });
        
        // 初始化照片数组
        if (!module.photos) {
            module.photos = [];
            console.log('⚠️ renderTrainingMomentsModule - photos数组不存在，已初始化');
        } else {
            console.log('✅ renderTrainingMomentsModule - photos数组存在，包含', module.photos.length, '张照片');
            module.photos.forEach((photo, i) => {
                console.log(`  照片 ${i + 1}:`, {
                    filename: photo.filename,
                    description: photo.description,
                    urlLength: photo.url ? photo.url.length : 0
                });
            });
        }
        
        moduleEl.innerHTML = `
            <div class="card-header d-flex justify-content-between align-items-center" 
                 style="background: var(--card-bg); border-bottom: 1px solid var(--border-color);">
                <h6 class="mb-0" style="color: var(--text-primary);">
                    <i class="bi bi-camera"></i>
                    ${module.title}
                </h6>
                <button type="button" class="btn btn-sm btn-danger" onclick="window.editorInstance.removeModule('${module.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
            <div class="card-body">
                <!-- 上传区域 -->
                <div class="training-upload-area mb-4">
                    <input type="file" id="training-upload-${module.id}" accept="image/*" multiple style="display: none;">
                    <button type="button" class="btn btn-primary btn-upload-training" onclick="document.getElementById('training-upload-${module.id}').click()">
                        <i class="bi bi-cloud-upload"></i> 上传照片
                    </button>
                    <small class="text-muted ms-3">支持 JPG、PNG 格式，可一次选择多张</small>
                </div>
                
                <!-- 照片网格 -->
                <div id="training-grid-${module.id}" class="training-moments-grid">
                    ${this.renderTrainingPhotos(module)}
                </div>
                
                ${module.photos.length === 0 ? `
                    <div class="text-center text-muted py-5" id="empty-state-${module.id}">
                        <i class="bi bi-images" style="font-size: 3rem; opacity: 0.3;"></i>
                        <p class="mt-3">暂无照片，点击上传按钮添加精彩瞬间</p>
                    </div>
                ` : ''}
            </div>
        `;
        
        container.appendChild(moduleEl);
        
        // 绑定上传事件
        const uploadInput = document.getElementById(`training-upload-${module.id}`);
        uploadInput.addEventListener('change', (e) => {
            this.handleTrainingPhotosUpload(module.id, e.target.files);
        });
        
        console.log('✅ 培训精彩瞬间模块已初始化');
    }
    
    renderTrainingPhotos(module) {
        if (!module.photos || module.photos.length === 0) {
            return '';
        }
        
        return module.photos.map((photo, index) => `
            <div class="training-photo-card" data-photo-index="${index}">
                <div class="training-photo-wrapper">
                    <img src="${photo.url}" alt="${photo.description || '培训照片'}" class="training-photo-img">
                    <div class="training-photo-overlay">
                        <button type="button" class="btn btn-sm btn-light" onclick="window.editorInstance.viewTrainingPhoto('${module.id}', ${index})" title="查看大图">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-danger" onclick="window.editorInstance.deleteTrainingPhoto('${module.id}', ${index})" title="删除">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="training-photo-description">
                    <textarea class="form-control form-control-sm" 
                              placeholder="添加照片描述..." 
                              rows="2"
                              onchange="window.editorInstance.updatePhotoDescription('${module.id}', ${index}, this.value)">${photo.description || ''}</textarea>
                </div>
            </div>
        `).join('');
    }
    
    handleTrainingPhotosUpload(moduleId, files) {
        console.log('📸 处理照片上传:', files.length, '张');
        
        const module = this.modules.find(m => m.id === moduleId);
        if (!module) return;
        
        if (!module.photos) {
            module.photos = [];
        }
        
        // 获取隐藏的文件input
        const hiddenInput = document.getElementById('training_photos');
        const dataTransfer = new DataTransfer();
        
        // 保留已有的文件
        if (hiddenInput && hiddenInput.files) {
            for (let i = 0; i < hiddenInput.files.length; i++) {
                dataTransfer.items.add(hiddenInput.files[i]);
            }
        }
        
        Array.from(files).forEach(file => {
            if (!file.type.startsWith('image/')) {
                if (typeof toast !== 'undefined') {
                    toast.error(`文件 ${file.name} 不是图片格式`);
                } else {
                    alert(`文件 ${file.name} 不是图片格式`);
                }
                return;
            }
            
            if (file.size > 10 * 1024 * 1024) {
                if (typeof toast !== 'undefined') {
                    toast.error(`文件 ${file.name} 超过10MB限制`);
                } else {
                    alert(`文件 ${file.name} 超过10MB限制`);
                }
                return;
            }
            
            // 添加到隐藏input
            dataTransfer.items.add(file);
            
            // 创建预览
            const reader = new FileReader();
            reader.onload = (e) => {
                module.photos.push({
                    url: e.target.result,  // 用于预览
                    description: '',
                    filename: file.name,
                    moduleId: moduleId  // 记录所属模块
                });
                
                // 重新渲染照片网格
                this.refreshTrainingGrid(moduleId);
                this.updateWordCount();
            };
            reader.readAsDataURL(file);
        });
        
        // 更新隐藏input的files
        if (hiddenInput) {
            hiddenInput.files = dataTransfer.files;
            console.log('✅ 已添加到隐藏input，总文件数:', hiddenInput.files.length);
        }
    }
    
    refreshTrainingGrid(moduleId) {
        const module = this.modules.find(m => m.id === moduleId);
        if (!module) return;
        
        const grid = document.getElementById(`training-grid-${moduleId}`);
        const emptyState = document.getElementById(`empty-state-${moduleId}`);
        
        if (grid) {
            grid.innerHTML = this.renderTrainingPhotos(module);
        }
        
        if (emptyState) {
            emptyState.style.display = module.photos.length > 0 ? 'none' : 'block';
        }
    }
    
    updatePhotoDescription(moduleId, photoIndex, description) {
        const module = this.modules.find(m => m.id === moduleId);
        if (!module || !module.photos[photoIndex]) return;
        
        module.photos[photoIndex].description = description;
        console.log('✅ 照片描述已更新');
    }
    
    deleteTrainingPhoto(moduleId, photoIndex) {
        if (!confirm('确定要删除这张照片吗？')) return;
        
        const module = this.modules.find(m => m.id === moduleId);
        if (!module) return;
        
        module.photos.splice(photoIndex, 1);
        this.refreshTrainingGrid(moduleId);
        this.updateWordCount();
        
        console.log('✅ 照片已删除');
    }
    
    viewTrainingPhoto(moduleId, photoIndex) {
        const module = this.modules.find(m => m.id === moduleId);
        if (!module || !module.photos[photoIndex]) return;
        
        const photo = module.photos[photoIndex];
        
        // 创建模态框查看大图
        const modal = document.createElement('div');
        modal.className = 'training-photo-modal';
        modal.innerHTML = `
            <div class="training-photo-modal-content">
                <button type="button" class="training-photo-modal-close" onclick="this.closest('.training-photo-modal').remove()">
                    <i class="bi bi-x-lg"></i>
                </button>
                <img src="${photo.url}" alt="${photo.description || '培训照片'}">
                ${photo.description ? `<p class="training-photo-modal-desc">${photo.description}</p>` : ''}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    removeModule(moduleId) {
        this.modules = this.modules.filter(m => m.id !== moduleId);
        const el = document.getElementById(moduleId);
        if (el) el.remove();
        this.updateWordCount();
        console.log('✅ 模块已删除');
    }

    updateModuleContent(moduleId, content) {
        const module = this.modules.find(m => m.id === moduleId);
        if (module) {
            module.content = content;
            this.updateWordCount();
        }
    }

    updateWordCount() {
        if (!this.wordCountContainerId) return;
        
        const container = document.getElementById(this.wordCountContainerId);
        if (!container) return;

        let totalWords = 0;
        this.modules.forEach(module => {
            totalWords += (module.content || '').length;
        });

        container.innerHTML = `
            <div class="text-center">
                <h3 style="color: var(--primary-color); margin: 0;">${totalWords}</h3>
                <small style="color: var(--text-secondary);">总字数</small>
            </div>
            <hr style="border-color: var(--border-color);">
            <div style="color: var(--text-secondary); font-size: 0.9rem;">
                ${this.modules.map(m => `
                    <div class="d-flex justify-content-between mb-2">
                        <span>${m.title}</span>
                        <span>${(m.content || '').length} 字</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getData() {
        console.log('📤 getData - 开始收集数据');
        console.log('📤 getData - 模块数量:', this.modules.length);
        
        const data = {
            modules: this.modules.map(module => {
                const moduleData = {
                    id: module.id,
                    type: module.type,
                    title: module.title,
                    content: module.content || ''
                };
                
                // 对于培训精彩瞬间，只保存照片的文件名和描述，绝不保存Base64 URL
                if (module.type === 'training_moments' && module.photos && module.photos.length > 0) {
                    moduleData.photos = module.photos.map(photo => {
                        const photoData = {
                            filename: photo.filename || '',
                            description: photo.description || ''
                        };
                        // 如果是已保存的照片（有服务器路径），保留路径
                        if (photo.url && !photo.url.startsWith('data:')) {
                            photoData.url = photo.url;
                        }
                        return photoData;
                    });
                    console.log(`📸 培训精彩瞬间模块 - 照片数量: ${moduleData.photos.length}`);
                    
                    // 计算数据大小
                    const photoDataSize = JSON.stringify(moduleData.photos).length;
                    console.log(`📸 照片数据大小: ${(photoDataSize / 1024).toFixed(2)} KB`);
                }
                
                return moduleData;
            })
        };
        
        const totalSize = JSON.stringify(data).length;
        console.log(`📤 getData - 完成，总数据大小: ${(totalSize / 1024).toFixed(2)} KB`);
        return data;
    }
    
    getTrainingPhotoFiles() {
        // 这个方法不再需要，因为文件已经在隐藏input中
        return [];
    }

    loadData(data) {
        if (!data || !data.modules) return;
        
        console.log('📥 loadData - 开始加载数据');
        console.log('📥 loadData - 模块数量:', data.modules.length);
        
        this.modules = [];
        const container = document.getElementById('modules-container');
        if (container) container.innerHTML = '';
        
        data.modules.forEach((module, index) => {
            console.log(`📥 loadData - 加载模块 ${index + 1}:`, {
                id: module.id,
                type: module.type,
                title: module.title,
                hasPhotos: module.type === 'training_moments' && module.photos,
                photoCount: module.photos ? module.photos.length : 0
            });
            
            // 确保培训精彩瞬间模块的photos数组存在
            if (module.type === 'training_moments' && !module.photos) {
                module.photos = [];
                console.log('⚠️ loadData - 培训精彩瞬间模块缺少photos数组，已初始化');
            }
            
            this.modules.push(module);
            this.renderModule(module);
        });
        
        this.updateWordCount();
        console.log('✅ 数据已加载:', data.modules.length, '个模块');
    }

    generateHTML() {
        let html = '';
        this.modules.forEach(module => {
            html += `<h3>${module.title}</h3>`;
            
            // 处理培训精彩瞬间模块
            if (module.type === 'training_moments' && module.photos && module.photos.length > 0) {
                html += '<div class="training-moments-preview">';
                html += '<div class="row g-3">';
                module.photos.forEach(photo => {
                    // 不在HTML中包含Base64图片，只显示占位符
                    const imgSrc = (photo.url && !photo.url.startsWith('data:')) ? photo.url : '#';
                    const imgAlt = photo.description || '培训照片';
                    html += `
                        <div class="col-md-4 col-sm-6">
                            <div class="training-photo-preview-card">
                                <p class="text-muted">[培训照片: ${photo.filename}]</p>
                                ${photo.description ? `<p class="mt-2 text-muted small">${photo.description}</p>` : ''}
                            </div>
                        </div>
                    `;
                });
                html += '</div>';
                html += '</div>';
            } else {
                // 处理普通富文本内容
                if (module.content && module.content.includes('<')) {
                    html += `<div>${module.content}</div>`;
                } else {
                    // 纯文本，转换换行符
                    html += `<p>${(module.content || '').replace(/\n/g, '<br>')}</p>`;
                }
            }
        });
        return html;
    }
    
    generatePreviewHTML() {
        // 用于预览的HTML生成，包含实际图片
        // 获取当前选中的模板
        const templateInput = document.querySelector('input[name="template"]:checked');
        const template = templateInput ? templateInput.value : 'professional';
        
        // 获取简历标题
        const titleInput = document.getElementById('title');
        const title = titleInput ? titleInput.value : '简历预览';
        
        // 创建完整的模板结构
        let html = `
            <div class="professional-resume-card resume-template-${escapeHtml(template)}">
                <div class="resume-professional-header">
                    <h1 class="resume-professional-title">${escapeHtml(title)}</h1>
                </div>
                <div class="professional-divider"></div>
                <div class="resume-professional-content">
        `;
        
        this.modules.forEach((module, index) => {
            html += `<h3>${escapeHtml(module.title)}</h3>`;
            
            // 处理培训精彩瞬间模块 - 使用2列网格
            if (module.type === 'training_moments' && module.photos && module.photos.length > 0) {
                html += '<div class="training-moments-grid">';
                module.photos.forEach(photo => {
                    // 预览时使用实际的URL（包括Base64）
                    const imgSrc = photo.url || '#';
                    const imgAlt = escapeHtml(photo.description || '培训照片');
                    html += `
                        <div class="training-photo-item">
                            <img src="${escapeHtml(imgSrc)}" alt="${imgAlt}" class="training-photo-img">
                            ${photo.description ? `<p class="training-photo-desc">${escapeHtml(photo.description)}</p>` : ''}
                        </div>
                    `;
                });
                html += '</div>';
            } else {
                // 处理普通富文本内容
                if (module.content && module.content.includes('<')) {
                    // 富文本内容，进行基本的XSS过滤
                    const cleaned = module.content
                        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
                    html += `<div>${cleaned}</div>`;
                } else {
                    // 纯文本，转换换行符并转义
                    html += `<p>${escapeHtml(module.content || '').replace(/\n/g, '<br>')}</p>`;
                }
            }
            
            // 在第一个模块后插入证书（如果有）
            if (index === 0) {
                // 检查是否有证书
                const certList = document.getElementById('cert_list');
                if (certList && certList.children.length > 0) {
                    html += `
                        <div class="certificates-section-inline">
                            <h3 class="section-title">
                                <i class="bi bi-award"></i>
                                证书与资质
                            </h3>
                            <div class="certificates-grid">
                    `;
                    
                    // 遍历证书列表
                    Array.from(certList.children).forEach(certItem => {
                        const img = certItem.querySelector('img');
                        const certName = certItem.querySelector('.certificate-name, span');
                        
                        if (img) {
                            // 图片证书
                            html += `
                                <div class="certificate-item">
                                    <div class="certificate-image-link">
                                        <img src="${img.src}" alt="证书" class="certificate-image">
                                    </div>
                                </div>
                            `;
                        } else if (certName) {
                            // PDF证书
                            html += `
                                <div class="certificate-item">
                                    <div class="certificate-link">
                                        <div class="certificate-icon pdf-icon">
                                            <i class="bi bi-file-earmark-pdf"></i>
                                        </div>
                                        <div class="certificate-info">
                                            <div class="certificate-name">${certName.textContent}</div>
                                            <div class="certificate-type">PDF 文件</div>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }
                    });
                    
                    html += `
                            </div>
                        </div>
                    `;
                }
            }
        });
        
        html += `
                </div>
            </div>
        `;
        
        return html;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showTemplateModal() {
        console.log('📋 显示内容模板');
        
        // 定义模板数据
        const templates = {
            education: [
                {
                    name: '本科模板',
                    content: '学校：清华大学\n学历：本科\n专业：计算机科学与技术\n时间：2018.09 - 2022.06\n\n• GPA: 3.8/4.0，专业排名前10%\n• 主修课程：数据结构、算法设计、操作系统、计算机网络\n• 获得校级一等奖学金、优秀学生干部称号'
                },
                {
                    name: '硕士模板',
                    content: '学校：北京大学\n学历：硕士\n专业：软件工程\n时间：2022.09 - 2025.06\n\n• 研究方向：人工智能与机器学习\n• 发表SCI论文2篇，EI论文1篇\n• 参与国家自然科学基金项目'
                }
            ],
            work_experience: [
                {
                    name: '技术岗位模板',
                    content: '公司：阿里巴巴集团\n职位：高级前端工程师\n时间：2020.07 - 至今\n部门：技术部\n\n• 负责公司核心业务系统的前端开发，使用Vue3+TypeScript技术栈\n• 主导前端架构升级，性能优化使页面加载速度提升40%\n• 带领5人团队完成3个重点项目，按时交付率100%\n• 建立前端代码规范和最佳实践文档，提升团队开发效率'
                },
                {
                    name: '管理岗位模板',
                    content: '公司：腾讯科技\n职位：产品经理\n时间：2019.03 - 2022.12\n部门：产品部\n\n• 负责移动端产品规划和设计，用户量从0增长至500万\n• 主导产品需求分析、原型设计、项目管理全流程\n• 协调技术、设计、运营团队，确保产品按时上线\n• 通过数据分析优化产品功能，用户留存率提升25%'
                }
            ],
            project_experience: [
                {
                    name: 'Web项目模板',
                    content: '项目名称：电商平台后台管理系统\n时间：2021.03 - 2021.08\n角色：技术负责人\n技术栈：Vue3, Element Plus, Node.js, MySQL\n\n• 项目背景：为公司电商业务开发一套完整的后台管理系统\n• 技术职责：负责前端架构设计、核心模块开发、团队技术指导\n• 技术亮点：采用微前端架构，实现模块化开发和独立部署\n• 项目成果：系统上线后支撑日均10万订单处理，运行稳定'
                },
                {
                    name: '移动端项目模板',
                    content: '项目名称：智能健康管理APP\n时间：2020.06 - 2020.12\n角色：前端开发工程师\n技术栈：React Native, Redux, RESTful API\n\n• 项目背景：开发一款健康数据记录和分析的移动应用\n• 主要职责：负责APP前端开发，实现数据可视化和交互功能\n• 技术难点：解决大量数据渲染性能问题，优化列表滚动体验\n• 项目成果：APP上线3个月获得10万+下载量，评分4.8/5.0'
                }
            ],
            skills: [
                {
                    name: '前端工程师模板',
                    content: '专业技能：\n• 编程语言：精通JavaScript/TypeScript，熟悉Python\n• 前端框架：Vue3、React、Angular，有大型项目经验\n• 工程化：Webpack、Vite、Git、CI/CD\n• 其他技能：Node.js、MySQL、Redis、Docker\n\n语言能力：\n• 英语：CET-6，能阅读英文技术文档，进行基本口语交流\n\n其他技能：\n• 驾照：C1驾照\n• 证书：软件设计师（中级）'
                },
                {
                    name: '后端工程师模板',
                    content: '专业技能：\n• 编程语言：精通Java、Python，熟悉Go\n• 框架技术：Spring Boot、MyBatis、Django\n• 数据库：MySQL、PostgreSQL、MongoDB、Redis\n• 中间件：RabbitMQ、Kafka、Elasticsearch\n\n语言能力：\n• 英语：CET-6，能流利阅读英文技术文档\n\n其他技能：\n• 证书：系统架构设计师（高级）\n• 开源贡献：GitHub 500+ stars项目贡献者'
                }
            ],
            self_evaluation: [
                {
                    name: '技术型模板',
                    content: '5年互联网开发经验，精通前端技术栈，有大型项目架构经验。擅长性能优化和工程化建设，注重代码质量和团队协作。热爱技术，持续学习新技术，有良好的问题分析和解决能力。希望加入优秀团队，承担更多技术挑战。'
                },
                {
                    name: '综合型模板',
                    content: '3年产品和项目管理经验，具备良好的沟通协调能力和团队管理能力。熟悉互联网产品开发流程，能够独立完成产品规划、需求分析、项目管理等工作。注重用户体验和数据驱动，有成功的产品案例。期待在更大的平台发挥价值。'
                }
            ],
            basic_info: [
                {
                    name: '标准模板',
                    content: '姓名：张三\n性别：男\n出生日期：1995-06-15\n手机：138****8888\n邮箱：zhangsan@example.com\n现居地：北京市朝阳区'
                }
            ]
        };
        
        // 生成分类按钮
        const categories = [
            { key: 'basic_info', icon: 'person', name: '基本信息' },
            { key: 'education', icon: 'mortarboard', name: '教育背景' },
            { key: 'work_experience', icon: 'briefcase', name: '工作经历' },
            { key: 'project_experience', icon: 'folder', name: '项目经验' },
            { key: 'skills', icon: 'star', name: '技能特长' },
            { key: 'self_evaluation', icon: 'chat-left-text', name: '自我评价' }
        ];
        
        const categoriesHtml = categories.map(cat => `
            <button type="button" class="btn btn-outline-primary me-2 mb-2 template-category-btn" 
                    data-category="${cat.key}">
                <i class="bi bi-${cat.icon}"></i> ${cat.name}
            </button>
        `).join('');
        
        document.getElementById('templateCategories').innerHTML = categoriesHtml;
        
        // 默认显示第一个分类
        this.showTemplateCategory('education', templates);
        
        // 绑定分类按钮事件
        document.querySelectorAll('.template-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // 移除所有active类
                document.querySelectorAll('.template-category-btn').forEach(b => b.classList.remove('active'));
                // 添加active类到当前按钮
                e.currentTarget.classList.add('active');
                
                const category = e.currentTarget.dataset.category;
                this.showTemplateCategory(category, templates);
            });
        });
        
        // 激活第一个按钮
        document.querySelector('.template-category-btn').classList.add('active');
    }
    
    showTemplateCategory(category, templates) {
        const categoryTemplates = templates[category] || [];
        
        if (categoryTemplates.length === 0) {
            document.getElementById('templateList').innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info">
                        <i class="bi bi-info-circle"></i> 该分类暂无模板
                    </div>
                </div>
            `;
            return;
        }
        
        const templatesHtml = categoryTemplates.map((template, index) => `
            <div class="col-md-6">
                <div class="card h-100 template-card" style="cursor: pointer; border: 2px solid transparent; transition: all 0.3s;">
                    <div class="card-body">
                        <h6 class="card-title">
                            <i class="bi bi-file-earmark-text"></i> ${template.name}
                        </h6>
                        <div class="card-text" style="font-size: 0.85rem; color: #666; max-height: 120px; overflow: hidden; white-space: pre-wrap;">
                            ${template.content.substring(0, 150)}${template.content.length > 150 ? '...' : ''}
                        </div>
                        <button type="button" class="btn btn-sm btn-primary mt-3 w-100" 
                                onclick="window.editorInstance.applyTemplate('${category}', ${index})">
                            <i class="bi bi-check-circle"></i> 使用此模板
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.getElementById('templateList').innerHTML = templatesHtml;
        
        // 添加悬停效果
        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.borderColor = '#0d6efd';
                this.style.boxShadow = '0 4px 12px rgba(13, 110, 253, 0.2)';
                this.style.transform = 'translateY(-4px)';
            });
            card.addEventListener('mouseleave', function() {
                this.style.borderColor = 'transparent';
                this.style.boxShadow = 'none';
                this.style.transform = 'translateY(0)';
            });
        });
    }
    
    applyTemplate(category, templateIndex) {
        console.log('📝 应用模板:', category, templateIndex);
        
        // 定义模板数据（与showTemplateModal中相同）
        const templates = {
            education: [
                {
                    name: '本科模板',
                    content: '学校：清华大学\n学历：本科\n专业：计算机科学与技术\n时间：2018.09 - 2022.06\n\n• GPA: 3.8/4.0，专业排名前10%\n• 主修课程：数据结构、算法设计、操作系统、计算机网络\n• 获得校级一等奖学金、优秀学生干部称号'
                },
                {
                    name: '硕士模板',
                    content: '学校：北京大学\n学历：硕士\n专业：软件工程\n时间：2022.09 - 2025.06\n\n• 研究方向：人工智能与机器学习\n• 发表SCI论文2篇，EI论文1篇\n• 参与国家自然科学基金项目'
                }
            ],
            work_experience: [
                {
                    name: '技术岗位模板',
                    content: '公司：阿里巴巴集团\n职位：高级前端工程师\n时间：2020.07 - 至今\n部门：技术部\n\n• 负责公司核心业务系统的前端开发，使用Vue3+TypeScript技术栈\n• 主导前端架构升级，性能优化使页面加载速度提升40%\n• 带领5人团队完成3个重点项目，按时交付率100%\n• 建立前端代码规范和最佳实践文档，提升团队开发效率'
                },
                {
                    name: '管理岗位模板',
                    content: '公司：腾讯科技\n职位：产品经理\n时间：2019.03 - 2022.12\n部门：产品部\n\n• 负责移动端产品规划和设计，用户量从0增长至500万\n• 主导产品需求分析、原型设计、项目管理全流程\n• 协调技术、设计、运营团队，确保产品按时上线\n• 通过数据分析优化产品功能，用户留存率提升25%'
                }
            ],
            project_experience: [
                {
                    name: 'Web项目模板',
                    content: '项目名称：电商平台后台管理系统\n时间：2021.03 - 2021.08\n角色：技术负责人\n技术栈：Vue3, Element Plus, Node.js, MySQL\n\n• 项目背景：为公司电商业务开发一套完整的后台管理系统\n• 技术职责：负责前端架构设计、核心模块开发、团队技术指导\n• 技术亮点：采用微前端架构，实现模块化开发和独立部署\n• 项目成果：系统上线后支撑日均10万订单处理，运行稳定'
                },
                {
                    name: '移动端项目模板',
                    content: '项目名称：智能健康管理APP\n时间：2020.06 - 2020.12\n角色：前端开发工程师\n技术栈：React Native, Redux, RESTful API\n\n• 项目背景：开发一款健康数据记录和分析的移动应用\n• 主要职责：负责APP前端开发，实现数据可视化和交互功能\n• 技术难点：解决大量数据渲染性能问题，优化列表滚动体验\n• 项目成果：APP上线3个月获得10万+下载量，评分4.8/5.0'
                }
            ],
            skills: [
                {
                    name: '前端工程师模板',
                    content: '专业技能：\n• 编程语言：精通JavaScript/TypeScript，熟悉Python\n• 前端框架：Vue3、React、Angular，有大型项目经验\n• 工程化：Webpack、Vite、Git、CI/CD\n• 其他技能：Node.js、MySQL、Redis、Docker\n\n语言能力：\n• 英语：CET-6，能阅读英文技术文档，进行基本口语交流\n\n其他技能：\n• 驾照：C1驾照\n• 证书：软件设计师（中级）'
                },
                {
                    name: '后端工程师模板',
                    content: '专业技能：\n• 编程语言：精通Java、Python，熟悉Go\n• 框架技术：Spring Boot、MyBatis、Django\n• 数据库：MySQL、PostgreSQL、MongoDB、Redis\n• 中间件：RabbitMQ、Kafka、Elasticsearch\n\n语言能力：\n• 英语：CET-6，能流利阅读英文技术文档\n\n其他技能：\n• 证书：系统架构设计师（高级）\n• 开源贡献：GitHub 500+ stars项目贡献者'
                }
            ],
            self_evaluation: [
                {
                    name: '技术型模板',
                    content: '5年互联网开发经验，精通前端技术栈，有大型项目架构经验。擅长性能优化和工程化建设，注重代码质量和团队协作。热爱技术，持续学习新技术，有良好的问题分析和解决能力。希望加入优秀团队，承担更多技术挑战。'
                },
                {
                    name: '综合型模板',
                    content: '3年产品和项目管理经验，具备良好的沟通协调能力和团队管理能力。熟悉互联网产品开发流程，能够独立完成产品规划、需求分析、项目管理等工作。注重用户体验和数据驱动，有成功的产品案例。期待在更大的平台发挥价值。'
                }
            ],
            basic_info: [
                {
                    name: '标准模板',
                    content: '姓名：张三\n性别：男\n出生日期：1995-06-15\n手机：138****8888\n邮箱：zhangsan@example.com\n现居地：北京市朝阳区'
                }
            ]
        };
        
        const template = templates[category]?.[templateIndex];
        if (!template) {
            if (typeof toast !== 'undefined') {
                toast.error('模板不存在');
            } else {
                alert('模板不存在');
            }
            return;
        }
        
        // 获取模块类型的中文名称
        const typeNames = {
            'basic_info': '基本信息',
            'education': '教育背景',
            'work_experience': '工作经历',
            'project_experience': '项目经验',
            'skills': '技能特长',
            'self_evaluation': '自我评价'
        };
        
        // 添加新模块并填充内容
        this.addModule({
            type: category,
            title: typeNames[category] || category,
            content: template.content
        });
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('templateModal'));
        if (modal) {
            modal.hide();
        }
        
        // 显示成功提示
        if (typeof toast !== 'undefined') {
            toast.success(`已应用 ${template.name}`);
        } else {
            alert(`✓ 已应用 ${template.name}`);
        }
        
        console.log('✅ 模板应用成功');
    }
}

// 导出兼容类
window.StructuredEditor = StructuredEditor;

console.log('✅ structured-editor.js 已加载');
