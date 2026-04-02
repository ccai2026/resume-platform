from docx import Document
from docx.shared import Pt, Inches, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from bs4 import BeautifulSoup
import os
import json

class DocGenerator:
    @staticmethod
    def generate_doc(resume, output_file):
        """生成现代简洁风格的简历DOCX文件（匹配前端样式）"""
        # 使用现代简洁风格的固定颜色（不再依赖模板配置）
        # 主题紫色: #4f46e5 (79, 70, 229)
        # 深色文字: #1e293b (30, 41, 59)
        # 灰色文字: #64748b (100, 116, 139)
        # 灰色分隔线: #e2e8f0 (226, 232, 240)
        
        doc = Document()
        
        # 设置页边距
        sections = doc.sections
        for section in sections:
            section.top_margin = Cm(1.5)
            section.bottom_margin = Cm(1.5)
            section.left_margin = Cm(2)
            section.right_margin = Cm(2)
        
        # 创建现代简洁头部（白色背景，深色文字）
        if resume.photo_path:
            try:
                photo_full_path = os.path.join('app', 'static', resume.photo_path)
                if os.path.exists(photo_full_path):
                    # 创建1行2列的表格
                    table = doc.add_table(rows=1, cols=2)
                    table.autofit = False
                    table.allow_autofit = False
                    
                    # 设置列宽
                    table.columns[0].width = Cm(13)
                    table.columns[1].width = Cm(4.5)
                    
                    # 左侧单元格：标题和元信息
                    left_cell = table.rows[0].cells[0]
                    
                    # 标题（深色文字）
                    title_para = left_cell.paragraphs[0]
                    title_run = title_para.add_run(resume.title)
                    title_run.font.size = Pt(24)
                    title_run.font.bold = True
                    title_run.font.color.rgb = RGBColor(30, 41, 59)  # 深色文字
                    title_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    
                    # 元信息（灰色文字）
                    meta_para = left_cell.add_paragraph()
                    meta_text = f"更新于 {resume.updated_at.strftime('%Y年%m月%d日')} | {resume.user.username}"
                    meta_run = meta_para.add_run(meta_text)
                    meta_run.font.size = Pt(9)
                    meta_run.font.color.rgb = RGBColor(100, 116, 139)  # 灰色文字
                    
                    # 右侧单元格：照片
                    right_cell = table.rows[0].cells[1]
                    photo_para = right_cell.paragraphs[0]
                    photo_para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
                    
                    # 添加照片 (2.5cm x 3.3cm) - 更小更现代
                    run = photo_para.add_run()
                    run.add_picture(photo_full_path, width=Cm(2.5), height=Cm(3.3))
                    
                    # 设置表格样式（白色背景）
                    for row in table.rows:
                        for cell in row.cells:
                            # 设置单元格背景色（白色）
                            shading_elm = cell._element.get_or_add_tcPr()
                            shading = doc._element.makeelement(qn('w:shd'))
                            shading.set(qn('w:fill'), 'FFFFFF')  # 白色背景
                            shading_elm.append(shading)
                            
                            # 设置内边距
                            tc = cell._element
                            tcPr = tc.get_or_add_tcPr()
                            tcMar = doc._element.makeelement(qn('w:tcMar'))
                            for margin_name in ['top', 'left', 'bottom', 'right']:
                                node = doc._element.makeelement(qn(f'w:{margin_name}'))
                                node.set(qn('w:w'), '200')
                                node.set(qn('w:type'), 'dxa')
                                tcMar.append(node)
                            tcPr.append(tcMar)
                            
                            # 移除边框
                            tcBorders = doc._element.makeelement(qn('w:tcBorders'))
                            for border_name in ['top', 'left', 'bottom', 'right']:
                                border = doc._element.makeelement(qn(f'w:{border_name}'))
                                border.set(qn('w:val'), 'none')
                                tcBorders.append(border)
                            tcPr.append(tcBorders)
                else:
                    # 照片不存在，只添加标题和元信息
                    DocGenerator._add_header_without_photo(doc, resume)
            except Exception as e:
                print(f"添加照片失败: {e}")
                # 出错时只添加标题和元信息
                DocGenerator._add_header_without_photo(doc, resume)
        else:
            # 没有照片，只添加标题和元信息
            DocGenerator._add_header_without_photo(doc, resume)
        
        # 添加简洁分隔线（灰色细线）
        divider_table = doc.add_table(rows=1, cols=1)
        divider_table.autofit = False
        divider_cell = divider_table.rows[0].cells[0]
        divider_cell.width = Cm(17.5)
        
        # 设置分隔线高度和颜色（灰色）
        shading_elm = divider_cell._element.get_or_add_tcPr()
        shading = doc._element.makeelement(qn('w:shd'))
        shading.set(qn('w:fill'), 'E2E8F0')  # 灰色分隔线
        shading_elm.append(shading)
        
        # 设置行高（更细的分隔线）
        tr = divider_table.rows[0]._element
        trPr = tr.get_or_add_trPr()
        trHeight = doc._element.makeelement(qn('w:trHeight'))
        trHeight.set(qn('w:val'), '20')  # 0.05cm - 更细
        trHeight.set(qn('w:hRule'), 'exact')
        trPr.append(trHeight)
        
        # 移除边框
        tcPr = divider_cell._element.get_or_add_tcPr()
        tcBorders = doc._element.makeelement(qn('w:tcBorders'))
        for border_name in ['top', 'left', 'bottom', 'right']:
            border = doc._element.makeelement(qn(f'w:{border_name}'))
            border.set(qn('w:val'), 'none')
            tcBorders.append(border)
        tcPr.append(tcBorders)
        
        doc.add_paragraph()  # 添加空行
        
        # 处理结构化数据
        if resume.structured_data:
            try:
                structured_data = json.loads(resume.structured_data)
                modules = structured_data.get('modules', [])
                
                for module_index, module in enumerate(modules):
                    # 添加模块标题（主题紫色）
                    heading = doc.add_heading(module.get('title', ''), level=2)
                    heading_run = heading.runs[0]
                    heading_run.font.color.rgb = RGBColor(79, 70, 229)  # 主题紫色
                    heading_run.font.size = Pt(14)
                    
                    # 添加标题下划线（紫色）
                    underline_table = doc.add_table(rows=1, cols=1)
                    underline_table.autofit = False
                    underline_cell = underline_table.rows[0].cells[0]
                    underline_cell.width = Cm(17.5)
                    
                    # 设置下划线样式
                    shading_elm = underline_cell._element.get_or_add_tcPr()
                    shading = doc._element.makeelement(qn('w:shd'))
                    shading.set(qn('w:fill'), '4F46E5')  # 紫色下划线
                    shading_elm.append(shading)
                    
                    # 设置行高
                    tr = underline_table.rows[0]._element
                    trPr = tr.get_or_add_trPr()
                    trHeight = doc._element.makeelement(qn('w:trHeight'))
                    trHeight.set(qn('w:val'), '32')  # 0.08cm
                    trHeight.set(qn('w:hRule'), 'exact')
                    trPr.append(trHeight)
                    
                    # 移除边框
                    tcPr = underline_cell._element.get_or_add_tcPr()
                    tcBorders = doc._element.makeelement(qn('w:tcBorders'))
                    for border_name in ['top', 'left', 'bottom', 'right']:
                        border = doc._element.makeelement(qn(f'w:{border_name}'))
                        border.set(qn('w:val'), 'none')
                        tcBorders.append(border)
                    tcPr.append(tcBorders)
                    
                    doc.add_paragraph()  # 添加空行
                    
                    # 在第一个模块后插入证书（2列布局）
                    if module_index == 0 and resume.certificates:
                        try:
                            cert_list = json.loads(resume.certificates)
                            if cert_list:
                                doc.add_paragraph()
                                
                                # 证书标题（主题紫色）
                                cert_heading = doc.add_heading("🏆 证书与资质", level=2)
                                cert_heading_run = cert_heading.runs[0]
                                cert_heading_run.font.color.rgb = RGBColor(79, 70, 229)  # 主题紫色
                                cert_heading_run.font.size = Pt(14)
                                
                                # 2列布局：每行2张证书
                                cert_images = []
                                for cert in cert_list:
                                    cert_name = os.path.basename(cert)
                                    cert_full_path = os.path.join('app', 'static', cert)
                                    
                                    # 检查是否是图片文件
                                    if cert.lower().endswith(('.jpg', '.jpeg', '.png', '.gif')):
                                        try:
                                            if os.path.exists(cert_full_path):
                                                cert_images.append(cert_full_path)
                                        except Exception as e:
                                            print(f"添加证书图片失败: {e}, 文件: {cert}")
                                
                                # 创建2列表格
                                if cert_images:
                                    # 计算需要的行数
                                    num_rows = (len(cert_images) + 1) // 2
                                    cert_table = doc.add_table(rows=num_rows, cols=2)
                                    cert_table.autofit = False
                                    
                                    # 设置列宽
                                    for col in cert_table.columns:
                                        col.width = Cm(8)
                                    
                                    # 填充表格
                                    for idx, img_path in enumerate(cert_images):
                                        row_idx = idx // 2
                                        col_idx = idx % 2
                                        cell = cert_table.rows[row_idx].cells[col_idx]
                                        
                                        # 添加图片（7cm x 5cm）
                                        para = cell.paragraphs[0]
                                        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                                        run = para.add_run()
                                        run.add_picture(img_path, width=Cm(7), height=Cm(5))
                                    
                                    doc.add_paragraph()
                        except Exception as e:
                            print(f"处理证书信息失败: {e}")
                    
                    # 检查是否是培训精彩瞬间模块（2列布局）
                    if module.get('type') == 'training_moments' and module.get('photos'):
                        # 处理培训照片 - 2列布局
                        photos = module.get('photos', [])
                        
                        # 收集所有有效的照片路径
                        photo_paths = []
                        for photo in photos:
                            try:
                                photo_url = photo.get('url', '')
                                
                                # 检查是否是服务器路径
                                if photo_url and not photo_url.startswith('data:'):
                                    # 服务器路径，直接使用
                                    if photo_url.startswith('/static/'):
                                        photo_path = photo_url.replace('/static/', '')
                                        photo_full_path = os.path.join('app', 'static', photo_path)
                                    else:
                                        photo_full_path = os.path.join('app', 'static', photo_url)
                                    
                                    if os.path.exists(photo_full_path):
                                        photo_paths.append({
                                            'path': photo_full_path,
                                            'description': photo.get('description', '')
                                        })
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
                                        photo_paths.append({
                                            'path': tmp_file.name,
                                            'description': photo.get('description', ''),
                                            'is_temp': True
                                        })
                                        
                            except Exception as e:
                                print(f"添加培训照片失败: {e}")
                                import traceback
                                traceback.print_exc()
                        
                        # 创建2列表格
                        if photo_paths:
                            # 计算需要的行数（每行2张照片）
                            num_rows = (len(photo_paths) + 1) // 2
                            photo_table = doc.add_table(rows=num_rows, cols=2)
                            photo_table.autofit = False
                            
                            # 设置列宽
                            for col in photo_table.columns:
                                col.width = Cm(8)
                            
                            # 填充表格
                            for idx, photo_info in enumerate(photo_paths):
                                row_idx = idx // 2
                                col_idx = idx % 2
                                cell = photo_table.rows[row_idx].cells[col_idx]
                                
                                # 添加图片（8cm x 6cm）
                                para = cell.paragraphs[0]
                                para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                                run = para.add_run()
                                run.add_picture(photo_info['path'], width=Cm(8), height=Cm(6))
                                
                                # 添加照片描述
                                if photo_info['description']:
                                    desc_para = cell.add_paragraph(photo_info['description'])
                                    desc_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
                                    desc_para.runs[0].font.size = Pt(9)
                                    desc_para.runs[0].font.italic = True
                                    desc_para.runs[0].font.color.rgb = RGBColor(100, 116, 139)
                                
                                # 清理临时文件
                                if photo_info.get('is_temp'):
                                    try:
                                        os.unlink(photo_info['path'])
                                    except:
                                        pass
                            
                            doc.add_paragraph()
                    else:
                        # 添加普通模块内容
                        content = module.get('content', '')
                        if content:
                            lines = content.split('\n')
                            for line in lines:
                                if line.strip():
                                    p = doc.add_paragraph(line)
                                    p.paragraph_format.line_spacing = 1.5
                                    p.paragraph_format.space_after = Pt(6)
                    
                    doc.add_paragraph()  # 模块间空行
            except Exception as e:
                print(f"处理结构化数据失败: {e}")
                # 降级到普通内容处理
                DocGenerator._add_plain_content(doc, resume.content)
        else:
            # 没有结构化数据，处理普通内容
            DocGenerator._add_plain_content(doc, resume.content)
        
        # 证书已在第一个模块后插入，这里不再重复处理
        
        # 保存文件
        doc.save(output_file)
    
    @staticmethod
    def _add_header_without_photo(doc, resume):
        """添加没有照片的现代简洁头部"""
        table = doc.add_table(rows=1, cols=1)
        table.autofit = False
        cell = table.rows[0].cells[0]
        cell.width = Cm(17.5)
        
        # 标题（深色文字）
        title_para = cell.paragraphs[0]
        title_run = title_para.add_run(resume.title)
        title_run.font.size = Pt(24)
        title_run.font.bold = True
        title_run.font.color.rgb = RGBColor(30, 41, 59)  # 深色文字
        title_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        
        # 元信息（灰色文字）
        meta_para = cell.add_paragraph()
        meta_text = f"更新于 {resume.updated_at.strftime('%Y年%m月%d日')} | {resume.user.username}"
        meta_run = meta_para.add_run(meta_text)
        meta_run.font.size = Pt(9)
        meta_run.font.color.rgb = RGBColor(100, 116, 139)  # 灰色文字
        
        # 设置单元格背景色（白色）
        shading_elm = cell._element.get_or_add_tcPr()
        shading = doc._element.makeelement(qn('w:shd'))
        shading.set(qn('w:fill'), 'FFFFFF')  # 白色背景
        shading_elm.append(shading)
        
        # 设置内边距
        tc = cell._element
        tcPr = tc.get_or_add_tcPr()
        tcMar = doc._element.makeelement(qn('w:tcMar'))
        for margin_name in ['top', 'left', 'bottom', 'right']:
            node = doc._element.makeelement(qn(f'w:{margin_name}'))
            node.set(qn('w:w'), '200')
            node.set(qn('w:type'), 'dxa')
            tcMar.append(node)
        tcPr.append(tcMar)
        
        # 移除边框
        tcBorders = doc._element.makeelement(qn('w:tcBorders'))
        for border_name in ['top', 'left', 'bottom', 'right']:
            border = doc._element.makeelement(qn(f'w:{border_name}'))
            border.set(qn('w:val'), 'none')
            tcBorders.append(border)
        tcPr.append(tcBorders)
    
    @staticmethod
    def _add_plain_content(doc, content):
        """处理普通HTML内容"""
        try:
            # 使用BeautifulSoup解析HTML
            soup = BeautifulSoup(content, 'html.parser')
            
            # 处理标题和段落
            for element in soup.find_all(['h1', 'h2', 'h3', 'h4', 'p', 'div']):
                text = element.get_text().strip()
                if text:
                    if element.name in ['h1', 'h2', 'h3', 'h4']:
                        heading = doc.add_heading(text, level=2)
                        heading_run = heading.runs[0]
                        heading_run.font.color.rgb = RGBColor(79, 70, 229)
                    else:
                        p = doc.add_paragraph(text)
                        p.paragraph_format.line_spacing = 1.5
                        p.paragraph_format.space_after = Pt(6)
        except Exception as e:
            print(f"解析HTML内容失败: {e}")
            # 降级到纯文本处理
            content_lines = content.split('\n')
            for line in content_lines:
                if line.strip():
                    # 移除HTML标签
                    line = BeautifulSoup(line, 'html.parser').get_text()
                    p = doc.add_paragraph(line)
                    p.paragraph_format.line_spacing = 1.5
