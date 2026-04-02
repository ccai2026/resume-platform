// 简历模板系统

const resumeTemplates = {
    // 经典模板
    classic: {
        name: '经典模板',
        description: '适合传统行业，结构清晰',
        icon: 'bi-file-text',
        content: `<h2>个人信息</h2>
<p><strong>姓名：</strong>张三</p>
<p><strong>联系方式：</strong>138-0000-0000</p>
<p><strong>邮箱：</strong>zhangsan@example.com</p>
<p><strong>地址：</strong>北京市朝阳区</p>

<h2>求职意向</h2>
<p><strong>期望职位：</strong>产品经理</p>
<p><strong>期望薪资：</strong>15K-20K</p>
<p><strong>工作地点：</strong>北京</p>

<h2>工作经验</h2>
<p><strong>2020.06 - 至今 | ABC科技公司 | 产品经理</strong></p>
<ul>
    <li>负责公司核心产品的规划和设计</li>
    <li>协调开发团队完成产品迭代</li>
    <li>用户调研和需求分析</li>
</ul>

<p><strong>2018.07 - 2020.05 | XYZ互联网公司 | 产品助理</strong></p>
<ul>
    <li>协助产品经理完成需求文档编写</li>
    <li>参与产品原型设计</li>
    <li>数据分析和用户反馈收集</li>
</ul>

<h2>教育背景</h2>
<p><strong>2014.09 - 2018.06 | 某大学 | 计算机科学与技术 | 本科</strong></p>
<ul>
    <li>GPA: 3.8/4.0</li>
    <li>主修课程：数据结构、算法、数据库</li>
</ul>

<h2>专业技能</h2>
<ul>
    <li>熟练使用Axure、Sketch等原型设计工具</li>
    <li>熟悉产品设计流程和方法论</li>
    <li>具备良好的数据分析能力</li>
    <li>优秀的沟通协调能力</li>
</ul>

<h2>项目经验</h2>
<p><strong>电商平台APP</strong></p>
<ul>
    <li>负责整体产品规划和功能设计</li>
    <li>用户量从0增长到50万</li>
    <li>月活跃用户达到20万</li>
</ul>`
    },
    
    // 现代模板
    modern: {
        name: '现代模板',
        description: '适合互联网行业，简洁时尚',
        icon: 'bi-lightning',
        content: `<h1>张三 | 高级前端工程师</h1>
<p>📱 138-0000-0000 | 📧 zhangsan@example.com | 🏠 上海市浦东新区</p>

<h2>💼 工作经历</h2>

<h3>ABC科技 · 高级前端工程师</h3>
<p><em>2021.03 - 至今</em></p>
<ul>
    <li>🚀 负责公司核心产品前端架构设计和开发</li>
    <li>⚡ 性能优化，首屏加载时间减少40%</li>
    <li>👥 带领5人前端团队完成多个重点项目</li>
    <li>📚 建立前端组件库和开发规范</li>
</ul>

<h3>XYZ互联网 · 前端工程师</h3>
<p><em>2019.07 - 2021.02</em></p>
<ul>
    <li>💻 参与多个Web应用和移动端H5项目开发</li>
    <li>🎨 与设计师紧密合作，实现高质量UI</li>
    <li>🔧 维护和优化现有项目代码</li>
</ul>

<h2>🎓 教育背景</h2>
<p><strong>某大学 · 软件工程 · 本科</strong> (2015-2019)</p>

<h2>💻 技术栈</h2>
<ul>
    <li><strong>前端框架：</strong>React, Vue.js, Next.js</li>
    <li><strong>编程语言：</strong>JavaScript, TypeScript</li>
    <li><strong>工程化：</strong>Webpack, Vite, Rollup</li>
    <li><strong>样式：</strong>CSS3, Sass, Tailwind CSS</li>
    <li><strong>其他：</strong>Git, Docker, CI/CD</li>
</ul>

<h2>🏆 项目亮点</h2>

<h3>企业级管理系统</h3>
<ul>
    <li>使用React + TypeScript + Ant Design构建</li>
    <li>实现复杂的权限管理和数据可视化</li>
    <li>服务10万+企业用户</li>
</ul>

<h3>电商小程序</h3>
<ul>
    <li>使用Taro框架开发跨平台小程序</li>
    <li>实现购物车、支付、订单管理等核心功能</li>
    <li>月GMV达到500万+</li>
</ul>`
    },
    
    // 简约模板
    minimal: {
        name: '简约模板',
        description: '适合设计师，突出作品',
        icon: 'bi-palette',
        content: `<h1>李四</h1>
<h3>UI/UX设计师</h3>

<p>📧 lisi@example.com | 🌐 www.lisi-design.com | 📱 139-0000-0000</p>

<hr>

<h2>关于我</h2>
<p>5年UI/UX设计经验，专注于移动端和Web端产品设计。擅长用户研究、交互设计和视觉设计。曾服务过多家知名互联网公司，参与过多个千万级用户产品的设计工作。</p>

<h2>工作经验</h2>

<p><strong>ABC设计公司 - 高级UI设计师</strong><br>
2020 - 至今</p>

<p><strong>XYZ互联网 - UI设计师</strong><br>
2018 - 2020</p>

<h2>核心技能</h2>
<p>Figma · Sketch · Adobe XD · Photoshop · Illustrator · Principle · After Effects</p>

<h2>设计理念</h2>
<p>以用户为中心，追求简洁、优雅、易用的设计。相信好的设计不仅要美观，更要解决实际问题。</p>

<h2>教育背景</h2>
<p><strong>某艺术学院 · 视觉传达设计 · 本科</strong><br>
2014 - 2018</p>

<h2>作品集</h2>
<p>🔗 查看完整作品集：www.lisi-design.com/portfolio</p>`
    },
    
    // 技术模板
    technical: {
        name: '技术模板',
        description: '适合程序员，突出技术',
        icon: 'bi-code-slash',
        content: `<h1>王五 - 全栈工程师</h1>

<p><code>Email: wangwu@example.com</code> | <code>GitHub: github.com/wangwu</code> | <code>Phone: 137-0000-0000</code></p>

<h2>// 技术栈</h2>

<h3>后端开发</h3>
<pre><code>- Python: Flask, Django, FastAPI
- Node.js: Express, Nest.js
- 数据库: MySQL, PostgreSQL, MongoDB, Redis
- 消息队列: RabbitMQ, Kafka</code></pre>

<h3>前端开发</h3>
<pre><code>- 框架: React, Vue.js, Angular
- 语言: JavaScript, TypeScript
- 工具: Webpack, Vite, Babel</code></pre>

<h3>DevOps</h3>
<pre><code>- 容器: Docker, Kubernetes
- CI/CD: Jenkins, GitHub Actions
- 云服务: AWS, 阿里云</code></pre>

<h2>// 工作经历</h2>

<h3>function work() {</h3>
<p><strong>ABC科技 | 全栈工程师 | 2020.06 - Present</strong></p>
<ul>
    <li>设计和开发微服务架构系统</li>
    <li>优化数据库查询性能，响应时间减少60%</li>
    <li>实现自动化部署流程，提升发布效率</li>
    <li>Code Review和技术分享</li>
</ul>

<p><strong>XYZ互联网 | 后端工程师 | 2018.07 - 2020.05</strong></p>
<ul>
    <li>开发RESTful API接口</li>
    <li>参与系统架构设计</li>
    <li>性能优化和bug修复</li>
</ul>
<h3>}</h3>

<h2>// 项目经验</h2>

<h3>class Project {</h3>
<p><strong>电商平台后端系统</strong></p>
<ul>
    <li>技术栈: Python + Flask + MySQL + Redis</li>
    <li>实现用户、商品、订单、支付等核心模块</li>
    <li>日均处理10万+订单</li>
</ul>

<p><strong>实时数据分析平台</strong></p>
<ul>
    <li>技术栈: Node.js + Kafka + ClickHouse</li>
    <li>实时处理和分析用户行为数据</li>
    <li>支持亿级数据查询</li>
</ul>
<h3>}</h3>

<h2>// 教育背景</h2>
<p><strong>某大学 | 计算机科学与技术 | 本科 | 2014-2018</strong></p>

<h2>// 开源贡献</h2>
<ul>
    <li>GitHub: 500+ stars, 100+ forks</li>
    <li>贡献过多个知名开源项目</li>
    <li>维护个人技术博客，10万+阅读量</li>
</ul>`
    },
    
    // 管理模板
    executive: {
        name: '管理模板',
        description: '适合高管，突出成就',
        icon: 'bi-briefcase',
        content: `<h1>赵六</h1>
<h2>产品总监 / 技术管理专家</h2>

<p>📧 zhaoliu@example.com | 📱 136-0000-0000 | 📍 北京</p>

<hr>

<h2>个人简介</h2>
<p>10年+互联网产品和技术管理经验，曾在多家知名互联网公司担任核心管理职位。擅长产品战略规划、团队建设和跨部门协作。成功主导过多个千万级用户产品的从0到1。</p>

<h2>核心优势</h2>
<ul>
    <li><strong>战略规划：</strong>具备敏锐的市场洞察力和产品sense</li>
    <li><strong>团队管理：</strong>管理过50+人的产品和技术团队</li>
    <li><strong>项目交付：</strong>成功交付过多个重点项目，按时按质完成</li>
    <li><strong>业务增长：</strong>主导的产品实现年营收增长300%</li>
</ul>

<h2>工作经历</h2>

<h3>ABC科技集团 | 产品总监</h3>
<p><em>2019.01 - 至今</em></p>
<ul>
    <li>负责公司核心产品线的整体规划和管理</li>
    <li>管理产品、设计、技术团队共50+人</li>
    <li>主导产品从0到1，用户量突破1000万</li>
    <li>年营收从0增长到5000万</li>
</ul>

<h3>XYZ互联网 | 高级产品经理</h3>
<p><em>2015.06 - 2018.12</em></p>
<ul>
    <li>负责多个产品线的规划和执行</li>
    <li>带领10人产品团队</li>
    <li>成功推出3款市场认可的产品</li>
</ul>

<h3>DEF科技 | 产品经理</h3>
<p><em>2013.07 - 2015.05</em></p>
<ul>
    <li>负责移动端产品设计和迭代</li>
    <li>用户增长和留存优化</li>
</ul>

<h2>教育背景</h2>
<p><strong>某大学 | 工商管理硕士(MBA)</strong> | 2011-2013</p>
<p><strong>某大学 | 计算机科学 | 本科</strong> | 2007-2011</p>

<h2>主要成就</h2>
<ul>
    <li>🏆 2022年度最佳产品奖</li>
    <li>🏆 2021年度优秀管理者</li>
    <li>📚 出版《互联网产品方法论》一书</li>
    <li>🎤 多次受邀在行业大会分享</li>
</ul>

<h2>专业技能</h2>
<p><strong>产品管理：</strong>产品规划、需求分析、用户研究、数据分析<br>
<strong>项目管理：</strong>敏捷开发、Scrum、OKR<br>
<strong>团队管理：</strong>招聘、培养、绩效管理<br>
<strong>商业分析：</strong>市场分析、竞品分析、商业模式设计</p>`
    }
};

// 应用模板到编辑器
function applyTemplate(templateKey, quillInstance) {
    if (resumeTemplates[templateKey] && quillInstance) {
        quillInstance.root.innerHTML = resumeTemplates[templateKey].content;
    }
}

// 显示模板选择器
function showTemplateSelector(quillInstance) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'templateModal';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">
                        <i class="bi bi-layout-text-window"></i> 选择简历模板
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row g-3">
                        ${Object.keys(resumeTemplates).map(key => {
                            const template = resumeTemplates[key];
                            return `
                                <div class="col-md-6">
                                    <div class="template-card" onclick="selectTemplate('${key}')">
                                        <div class="template-icon">
                                            <i class="bi ${template.icon}"></i>
                                        </div>
                                        <h5>${template.name}</h5>
                                        <p class="text-muted">${template.description}</p>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    
    // 模态框关闭后移除
    modal.addEventListener('hidden.bs.modal', function() {
        modal.remove();
    });
    
    // 全局函数用于选择模板
    window.selectTemplate = function(key) {
        applyTemplate(key, quillInstance);
        bsModal.hide();
    };
}
