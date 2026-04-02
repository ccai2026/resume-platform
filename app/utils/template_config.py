"""
简历模板颜色配置系统
统一管理三套模板的颜色方案，供前端CSS和后端PDF/DOCX导出使用
"""

TEMPLATE_COLORS = {
    'professional': {
        'name': '经典商务',
        'primary': '#667eea',
        'secondary': '#764ba2',
        'gradient_start': '#667eea',
        'gradient_end': '#764ba2',
        'background_rgba': 'rgba(102, 126, 234, 0.05)',
        'background_hex': '#f0f2fe',  # 近似值用于不支持透明度的场景
        'heading_color': '#667eea',
        'text_color': '#1e293b',
        'meta_color': '#64748b',
    },
    'modern': {
        'name': '现代简约',
        'primary': '#06b6d4',
        'secondary': '#0891b2',
        'gradient_start': '#06b6d4',
        'gradient_end': '#0891b2',
        'background_rgba': 'rgba(6, 182, 212, 0.05)',
        'background_hex': '#ecfeff',
        'heading_color': '#0891b2',
        'text_color': '#0f172a',
        'meta_color': '#64748b',
    },
    'creative': {
        'name': '创意设计',
        'primary': '#f97316',
        'secondary': '#ea580c',
        'gradient_start': '#f97316',
        'gradient_end': '#ea580c',
        'background_rgba': 'rgba(249, 115, 22, 0.05)',
        'background_hex': '#fff7ed',
        'heading_color': '#ea580c',
        'text_color': '#1e293b',
        'meta_color': '#64748b',
    }
}


def get_template_colors(template_name):
    """
    获取模板颜色配置
    
    Args:
        template_name: 模板名称 ('professional', 'modern', 'creative')
    
    Returns:
        dict: 模板颜色配置字典
        如果模板不存在，返回默认的professional配置
    """
    return TEMPLATE_COLORS.get(template_name, TEMPLATE_COLORS['professional'])


def hex_to_rgb(hex_color):
    """
    将十六进制颜色转换为RGB元组
    
    Args:
        hex_color: 十六进制颜色字符串，如 '#667eea' 或 '667eea'
    
    Returns:
        tuple: (R, G, B) 元组，每个值范围0-255
    """
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def get_safe_template(resume):
    """
    安全获取简历的模板名称
    
    Args:
        resume: Resume对象
    
    Returns:
        str: 有效的模板名称，无效时降级到'professional'
    """
    template = getattr(resume, 'template', None)
    if template not in ['professional', 'modern', 'creative']:
        return 'professional'
    return template
