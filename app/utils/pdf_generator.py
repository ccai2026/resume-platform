from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
from reportlab.lib.units import inch, cm
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from bs4 import BeautifulSoup
import os
import json
from app.utils.template_config import get_template_colors, get_safe_template

class PDFGenerator:
    @staticmethod
    def register_chinese_fonts():
        """注册中文字体"""
        try:
            # 尝试注册系统中文字体
            # Windows系统
            if os.name == 'nt':
                font_paths = [
                    'C:/Windows/Fonts/msyh.ttc',  # 微软雅黑
                    'C:/Windows/Fonts/simsun.ttc',  # 宋体
                    'C:/Windows/Fonts/simhei.ttf',  # 黑体
                ]
                for font_path in font_paths:
                    if os.path.exists(font_path):
                        try:
                            pdfmetrics.registerFont(TTFont('ChineseFont', font_path))
                            return 'ChineseFont'
                        except:
                            continue
            
            # 使用reportlab内置的中文字体
            pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
            return 'STSong-Light'
        except Exception as e:
            print(f"注册中文字体失败: {e}")
            # 降级到Helvetica（不支持中文，但不会报错）
            return 'Helvetica'
    
    @staticmethod
    def generate_pdf(resume, output_file):
        """生成现代简洁风格的简历PDF文件（匹配前端样式）"""
        
        # 注册中文字体
        chinese_font = PDFGenerator.register_chinese_fonts()
        
        doc = SimpleDocTemplate(
            output_file, 
            pagesize=A4,
            rightMargin=1.5*cm,
            leftMargin=1.5*cm,
            topMargin=1.5*cm,
            bottomMargin=1.5*cm
        )
        styles = getSampleStyleSheet()
        story = []
        
        # 创建现代简洁样式（匹配前端detail.html）
        title_style = ParagraphStyle(
            'ModernTitle',
            parent=styles['Heading1'],
            fontSize=20,
            alignment=TA_LEFT,
            spaceAfter=8,
            textColor=colors.HexColor('#1e293b'),  # 深色文字
            fontName=chinese_font,
            leading=26
        )
        
        meta_style = ParagraphStyle(
            'ModernMeta',
            parent=styles['Normal'],
            fontSize=9,
            textColor=colors.HexColor('#64748b'),  # 灰色文字
            fontName=chinese_font,
            leading=12
        )
        
        heading_style = ParagraphStyle(
            'ModernHeading',
            parent=styles['Heading2'],
            fontSize=14,
            spaceAfter=10,
            spaceBefore=15,
            textColor=colors.HexColor('#4f46e5'),  # 主题紫色
            fontName=chinese_font,
            borderWidth=0,
            borderPadding=0,
            leading=18
        )
        
        normal_style = ParagraphStyle(
            'ModernNormal',
            parent=styles['Normal'],
            fontSize=10,
            alignment=TA_LEFT,
            spaceAfter=8,
            leading=15,
            fontName=chinese_font,
            textColor=colors.HexColor('#1e293b')
        )
        
        # 创建现代简洁头部（白色背景，简单边框）
        # 准备头部内容
        title_para = Paragraph(resume.title, title_style)
        meta_text = f"更新于 {resume.updated_at.strftime('%Y年%m月%d日')} | {resume.user.username}"
        meta_para = Paragraph(meta_text, meta_style)
        
        # 如果有照片，创建表格布局
        if resume.photo_path:
            try:
                photo_full_path = os.path.join('app', 'static', resume.photo_path)
                if os.path.exists(photo_full_path):
                    # 调整照片大小 (2.5cm x 3.3cm) - 更小更现代
                    img = Image(photo_full_path, width=2.5*cm, height=3.3*cm)
                    
                    # 创建左侧内容（标题+元信息）
                    left_content = [[title_para], [Spacer(1, 0.2*cm)], [meta_para]]
                    left_table = Table(left_content, colWidths=[14*cm])
                    left_table.setStyle(TableStyle([
                        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                        ('LEFTPADDING', (0, 0), (-1, -1), 0),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                        ('TOPPADDING', (0, 0), (-1, -1), 0),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
                    ]))
                    
                    # 创建头部表格：左侧内容，右侧照片
                    header_table = Table(
                        [[left_table, img]],
                        colWidths=[14*cm, 3.5*cm]
                    )
                    header_table.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                        ('ALIGN', (0, 0), (0, 0), 'LEFT'),
                        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
                        ('LEFTPADDING', (0, 0), (-1, -1), 0),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                        ('TOPPADDING', (0, 0), (-1, -1), 0),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
                    ]))
                    story.append(header_table)
                else:
                    # 照片不存在，只显示标题和元信息
                    header_content = [[title_para], [Spacer(1, 0.2*cm)], [meta_para]]
                    header_table = Table(header_content, colWidths=[17.5*cm])
                    header_table.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                        ('LEFTPADDING', (0, 0), (-1, -1), 0),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                        ('TOPPADDING', (0, 0), (-1, -1), 0),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
                    ]))
                    story.append(header_table)
            except Exception as e:
                print(f"添加照片失败: {e}")
                # 出错时只显示标题和元信息
                header_content = [[title_para], [Spacer(1, 0.2*cm)], [meta_para]]
                header_table = Table(header_content, colWidths=[17.5*cm])
                header_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                    ('LEFTPADDING', (0, 0), (-1, -1), 0),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                    ('TOPPADDING', (0, 0), (-1, -1), 0),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
                ]))
                story.append(header_table)
        else:
            # 没有照片，只显示标题和元信息
            header_content = [[title_para], [Spacer(1, 0.2*cm)], [meta_para]]
            header_table = Table(header_content, colWidths=[17.5*cm])
            header_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, -1), colors.white),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('LEFTPADDING', (0, 0), (-1, -1), 0),
                ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                ('TOPPADDING', (0, 0), (-1, -1), 0),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
            ]))
            story.append(header_table)
        
        # 添加简洁分隔线（灰色细线）
        divider_table = Table([['']], colWidths=[17.5*cm], rowHeights=[0.05*cm])
        divider_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#e2e8f0')),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
            ('TOPPADDING', (0, 0), (-1, -1), 0),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ]))
        story.append(divider_table)
        story.append(Spacer(1, 0.5*cm))
        
        # 创建内容容器列表（稍后包裹在带背景色的表格中）
        content_story = []
        
        # 处理结构化数据
        if resume.structured_data:
            try:
                structured_data = json.loads(resume.structured_data)
                modules = structured_data.get('modules', [])
                
                for module_index, module in enumerate(modules):
                    # 添加模块标题（带下划线）
                    module_title_text = module.get('title', '')
                    module_title = Paragraph(module_title_text, heading_style)
                    story.append(module_title)
                    
                    # 添加标题下划线（紫色）
                    title_divider = Table([['']], colWidths=[17.5*cm], rowHeights=[0.08*cm])
                    title_divider.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#4f46e5')),
                        ('LEFTPADDING', (0, 0), (-1, -1), 0),
                        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                        ('TOPPADDING', (0, 0), (-1, -1), 0),
                        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
                    ]))
                    story.append(title_divider)
                    story.append(Spacer(1, 0.3*cm))
                    
                    # 在第一个模块后插入证书（2列布局）
                    if module_index == 0 and resume.certificates:
                        try:
                            cert_list = json.loads(resume.certificates)
                            if cert_list:
                                story.append(Spacer(1, 0.5*cm))
                                
                                # 证书标题
                                cert_title = Paragraph("🏆 证书与资质", heading_style)
                                story.append(cert_title)
                                story.append(Spacer(1, 0.3*cm))
                                
                                # 2列布局：每行2张证书
                                cert_rows = []
                                current_row = []
                                
                                for cert in cert_list:
                                    cert_name = os.path.basename(cert)
                                    cert_full_path = os.path.join('app', 'static', cert)
                                    
                                    # 检查是否是图片文件
                                    if cert.lower().endswith(('.jpg', '.jpeg', '.png', '.gif')):
                                        try:
                                            if os.path.exists(cert_full_path):
                                                # 添加证书图片（7cm x 5cm）
                                                cert_img = Image(cert_full_path, width=7*cm, height=5*cm, kind='proportional')
                                                current_row.append(cert_img)
                                                
                                                # 每2张换行
                                                if len(current_row) == 2:
                                                    cert_rows.append(current_row)
                                                    current_row = []
                                            else:
                                                print(f"证书文件不存在: {cert_full_path}")
                                        except Exception as e:
                                            print(f"添加证书图片失败: {e}, 文件: {cert}")
                                
                                # 处理最后一行（如果有奇数张）
                                if current_row:
                                    # 填充空单元格
                                    while len(current_row) < 2:
                                        current_row.append('')
                                    cert_rows.append(current_row)
                                
                                # 创建2列表格
                                if cert_rows:
                                    cert_table = Table(cert_rows, colWidths=[8.5*cm, 8.5*cm])
                                    cert_table.setStyle(TableStyle([
                                        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                                        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                                        ('LEFTPADDING', (0, 0), (-1, -1), 5),
                                        ('RIGHTPADDING', (0, 0), (-1, -1), 5),
                                        ('TOPPADDING', (0, 0), (-1, -1), 10),
                                        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
                                    ]))
                                    story.append(cert_table)
                                    story.append(Spacer(1, 0.5*cm))
                        except Exception as e:
                            print(f"处理证书信息失败: {e}")
                    
                    # 检查是否是培训精彩瞬间模块（2列布局）
                    if module.get('type') == 'training_moments' and module.get('photos'):
                        # 处理培训照片 - 2列布局
                        photos = module.get('photos', [])
                        story.append(Spacer(1, 0.3*cm))
                        
                        # 2列布局：每行2张照片
                        photo_rows = []
                        current_row = []
                        
                        for photo in photos:
                            try:
                                photo_url = photo.get('url', '')
                                
                                # 检查是否是服务器路径
                                if photo_url and not photo_url.startswith('data:'):
                                    # 服务器路径，直接使用
                                    # URL格式: /static/uploads/training/xxx.jpg
                                    if photo_url.startswith('/static/'):
                                        photo_path = photo_url.replace('/static/', '')
                                        photo_full_path = os.path.join('app', 'static', photo_path)
                                    else:
                                        photo_full_path = os.path.join('app', 'static', photo_url)
                                    
                                    if os.path.exists(photo_full_path):
                                        # 添加到2列布局（8cm x 6cm）
                                        training_img = Image(photo_full_path, width=8*cm, height=6*cm, kind='proportional')
                                        
                                        # 创建单元格内容（图片+描述）
                                        cell_content = [[training_img]]
                                        if photo.get('description'):
                                            caption_style = ParagraphStyle(
                                                'TrainingCaption',
                                                parent=normal_style,
                                                fontSize=9,
                                                alignment=TA_CENTER,
                                                textColor=colors.HexColor('#64748b'),
                                                fontName=chinese_font
                                            )
                                            caption = Paragraph(f"<i>{photo.get('description')}</i>", caption_style)
                                            cell_content.append([caption])
                                        
                                        # 创建单元格表格
                                        cell_table = Table(cell_content, colWidths=[8*cm])
                                        cell_table.setStyle(TableStyle([
                                            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                                            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                                        ]))
                                        
                                        current_row.append(cell_table)
                                        
                                        # 每2张换行
                                        if len(current_row) == 2:
                                            photo_rows.append(current_row)
                                            current_row = []
                                    else:
                                        print(f"培训照片文件不存在: {photo_full_path}")
                                elif photo_url.startswith('data:image'):
                                    # Base64数据（向后兼容）
                                    import base64
                                    import io
                                    from PIL import Image as PILImage
                                    
                                    # 提取Base64数据
                                    base64_data = photo_url.split(',')[1]
                                    image_data = base64.b64decode(base64_data)
                                    
                                    # 创建临时图片
                                    img_io = io.BytesIO(image_data)
                                    pil_img = PILImage.open(img_io)
                                    
                                    # 保存到临时文件
                                    import tempfile
                                    with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
                                        pil_img.save(tmp_file.name, 'JPEG')
                                        tmp_path = tmp_file.name
                                    
                                    # 添加到2列布局
                                    training_img = Image(tmp_path, width=8*cm, height=6*cm, kind='proportional')
                                    
                                    # 创建单元格内容
                                    cell_content = [[training_img]]
                                    if photo.get('description'):
                                        caption_style = ParagraphStyle(
                                            'TrainingCaption',
                                            parent=normal_style,
                                            fontSize=9,
                                            alignment=TA_CENTER,
                                            textColor=colors.HexColor('#64748b'),
                                            fontName=chinese_font
                                        )
                                        caption = Paragraph(f"<i>{photo.get('description')}</i>", caption_style)
                                        cell_content.append([caption])
                                    
                                    cell_table = Table(cell_content, colWidths=[8*cm])
                                    cell_table.setStyle(TableStyle([
                                        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                                        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                                    ]))
                                    
                                    current_row.append(cell_table)
                                    
                                    # 每2张换行
                                    if len(current_row) == 2:
                                        photo_rows.append(current_row)
                                        current_row = []
                                    
                                    # 清理临时文件
                                    try:
                                        os.unlink(tmp_path)
                                    except:
                                        pass
                                        
                            except Exception as e:
                                print(f"添加培训照片失败: {e}")
                                import traceback
                                traceback.print_exc()
                        
                        # 处理最后一行（如果有奇数张）
                        if current_row:
                            # 填充空单元格
                            while len(current_row) < 2:
                                current_row.append('')
                            photo_rows.append(current_row)
                        
                        # 创建2列表格
                        if photo_rows:
                            photo_table = Table(photo_rows, colWidths=[8.5*cm, 8.5*cm])
                            photo_table.setStyle(TableStyle([
                                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                                ('LEFTPADDING', (0, 0), (-1, -1), 5),
                                ('RIGHTPADDING', (0, 0), (-1, -1), 5),
                                ('TOPPADDING', (0, 0), (-1, -1), 10),
                                ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
                            ]))
                            story.append(photo_table)
                            story.append(Spacer(1, 0.5*cm))
                    else:
                        # 添加普通模块内容
                        content = module.get('content', '')
                        if content:
                            # 处理换行
                            lines = content.split('\n')
                            for line in lines:
                                if line.strip():
                                    # 转义HTML特殊字符
                                    line = line.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
                                    try:
                                        p = Paragraph(line, normal_style)
                                        story.append(p)
                                    except Exception as e:
                                        print(f"添加段落失败: {e}, 内容: {line[:50]}")
                            story.append(Spacer(1, 0.3*cm))
            except Exception as e:
                print(f"处理结构化数据失败: {e}")
                # 降级到普通内容处理
                PDFGenerator._add_plain_content(resume.content, story, heading_style, normal_style)
        else:
            # 没有结构化数据，处理普通内容
            PDFGenerator._add_plain_content(resume.content, story, heading_style, normal_style)
        
        # 证书已在第一个模块后插入，这里不再重复处理
        
        # 构建PDF
        try:
            doc.build(story)
            print(f"✅ PDF生成成功: {output_file}")
        except Exception as e:
            print(f"❌ 构建PDF失败: {e}")
            raise
    
    @staticmethod
    def _add_plain_content(content, story, heading_style, normal_style):
        """处理普通HTML内容"""
        try:
            # 使用BeautifulSoup解析HTML
            soup = BeautifulSoup(content, 'html.parser')
            
            # 处理标题和段落
            for element in soup.find_all(['h1', 'h2', 'h3', 'h4', 'p', 'div']):
                text = element.get_text().strip()
                if text:
                    try:
                        if element.name in ['h1', 'h2', 'h3', 'h4']:
                            p = Paragraph(text, heading_style)
                        else:
                            p = Paragraph(text, normal_style)
                        story.append(p)
                        story.append(Spacer(1, 0.1*cm))
                    except Exception as e:
                        print(f"添加元素失败: {e}, 文本: {text[:50]}")
        except Exception as e:
            print(f"解析HTML内容失败: {e}")
            # 降级到纯文本处理
            content_lines = content.split('\n')
            for line in content_lines:
                if line.strip():
                    # 移除HTML标签
                    try:
                        line = BeautifulSoup(line, 'html.parser').get_text()
                        p = Paragraph(line, normal_style)
                        story.append(p)
                        story.append(Spacer(1, 0.1*cm))
                    except Exception as e:
                        print(f"添加行失败: {e}, 内容: {line[:50]}")
