from flask import render_template, redirect, url_for, flash, request, jsonify, send_file, abort, session
from flask_login import current_user
from werkzeug.utils import secure_filename
from app import db
from app.resumes import bp
from app.resumes.forms import ResumeForm
from app.models import Resume, User
from app.utils.pdf_generator import PDFGenerator
from app.utils.doc_generator import DocGenerator
import uuid
import tempfile
import os
import json

# 文件上传配置
UPLOAD_FOLDER = 'app/static/uploads'
ALLOWED_PHOTO_EXTENSIONS = {'png', 'jpg', 'jpeg'}
ALLOWED_CERT_EXTENSIONS = {'png', 'jpg', 'jpeg', 'pdf'}
MAX_PHOTO_SIZE = 5 * 1024 * 1024  # 5MB
MAX_CERT_SIZE = 10 * 1024 * 1024  # 10MB

def allowed_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions

def save_uploaded_file(file, folder, allowed_extensions):
    """保存上传的文件"""
    if not file or file.filename == '':
        return None
    
    if not allowed_file(file.filename, allowed_extensions):
        return None
    
    # 确保上传目录存在
    upload_path = os.path.join(UPLOAD_FOLDER, folder)
    os.makedirs(upload_path, exist_ok=True)
    
    # 生成唯一文件名
    filename = secure_filename(file.filename)
    unique_filename = f"{uuid.uuid4().hex}_{filename}"
    filepath = os.path.join(upload_path, unique_filename)
    
    # 保存文件
    file.save(filepath)
    
    # 返回相对路径
    return f"uploads/{folder}/{unique_filename}"

def get_current_user():
    """获取当前用户（临时方案：使用第一个用户）"""
    # 从session获取用户ID，如果没有则使用第一个用户
    user_id = session.get('temp_user_id')
    if not user_id:
        user = User.query.first()
        if user:
            session['temp_user_id'] = user.id
            return user
    return User.query.get(user_id) if user_id else User.query.first()

@bp.route('/')
def list():
    """简历列表页面，支持搜索和筛选"""
    search = request.args.get('search', '').strip()
    is_public = request.args.get('is_public', '')
    page = request.args.get('page', 1, type=int)
    per_page = 10
    
    # 显示所有简历（移除用户限制）
    query = Resume.query
    
    if search:
        query = query.filter(
            db.or_(
                Resume.title.ilike(f'%{search}%'),
                Resume.content.ilike(f'%{search}%')
            )
        )
    
    if is_public != '':
        query = query.filter(Resume.is_public == (is_public == '1'))
    
    # 按更新时间倒序排列
    query = query.order_by(Resume.updated_at.desc())
    
    # 分页
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    resumes = pagination.items
    
    return render_template('resumes/list.html', 
                         resumes=resumes, 
                         pagination=pagination,
                         search=search, 
                         is_public=is_public)

@bp.route('/create', methods=['GET', 'POST'])
def create():
    """创建新简历"""
    form = ResumeForm()
    if form.validate_on_submit():
        try:
            current_user = get_current_user()
            
            # 处理照片上传
            photo_path = None
            if 'photo' in request.files:
                photo = request.files['photo']
                photo_path = save_uploaded_file(photo, 'photos', ALLOWED_PHOTO_EXTENSIONS)
            
            # 处理证书上传
            certificates = []
            if 'certificates' in request.files:
                cert_files = request.files.getlist('certificates')
                for cert_file in cert_files:
                    cert_path = save_uploaded_file(cert_file, 'certificates', ALLOWED_CERT_EXTENSIONS)
                    if cert_path:
                        certificates.append(cert_path)
            
            # 获取结构化数据
            structured_data = request.form.get('structured_data', '')
            print(f"📊 接收到的structured_data长度: {len(structured_data)}")
            
            if structured_data:
                try:
                    data_obj = json.loads(structured_data)
                    print(f"📊 解析后的数据: {json.dumps(data_obj, indent=2, ensure_ascii=False)}")
                    
                    # 处理培训照片上传
                    if 'training_photos' in request.files:
                        training_files = request.files.getlist('training_photos')
                        print(f"📸 接收到培训照片: {len(training_files)} 张")
                        
                        # 上传文件并获取路径
                        training_photo_paths = {}
                        for training_file in training_files:
                            if training_file and training_file.filename:
                                photo_path = save_uploaded_file(training_file, 'training', ALLOWED_PHOTO_EXTENSIONS)
                                if photo_path:
                                    # 使用文件名作为key
                                    training_photo_paths[training_file.filename] = photo_path
                                    print(f"  ✅ 上传成功: {training_file.filename} -> {photo_path}")
                        
                        # 更新structured_data中的照片路径
                        if 'modules' in data_obj:
                            for module in data_obj['modules']:
                                if module.get('type') == 'training_moments' and module.get('photos'):
                                    for photo in module['photos']:
                                        filename = photo.get('filename')
                                        if filename in training_photo_paths:
                                            photo['url'] = url_for('static', filename=training_photo_paths[filename], _external=False)
                                            print(f"  📝 更新照片URL: {filename} -> {photo['url']}")
                        
                        # 重新序列化
                        structured_data = json.dumps(data_obj, ensure_ascii=False)
                        print(f"✅ 更新后的structured_data长度: {len(structured_data)}")
                except Exception as e:
                    print(f"❌ 解析structured_data失败: {e}")
                    import traceback
                    traceback.print_exc()
            else:
                print("⚠️ structured_data为空")
            
            # 获取内容，如果为空则使用默认值
            content = form.content.data
            if not content or len(content.strip()) < 10:
                content = f"简历：{form.title.data}"
            
            # 获取模板选择
            template = request.form.get('template', 'professional')
            if template not in ['professional', 'modern', 'creative']:
                template = 'professional'
            
            resume = Resume(
                title=form.title.data,
                content=content,
                structured_data=structured_data if structured_data else None,
                photo_path=photo_path,
                certificates=json.dumps(certificates) if certificates else None,
                is_public=form.is_public.data,
                template=template,
                user_id=current_user.id if current_user else 1
            )
            db.session.add(resume)
            db.session.commit()
            
            print(f"✅ 简历创建成功: ID={resume.id}, 标题={resume.title}")
            
            flash('简历创建成功！', 'success')
            # 添加成功标记用于触发特效
            session['show_confetti'] = True
            return redirect(url_for('resumes.detail', id=resume.id))
        except Exception as e:
            db.session.rollback()
            flash(f'创建简历失败：{str(e)}', 'danger')
            print(f"❌ Error creating resume: {e}")
            import traceback
            traceback.print_exc()
    else:
        # 显示表单验证错误
        if form.errors:
            print(f"❌ 表单验证失败: {form.errors}")
            for field, errors in form.errors.items():
                for error in errors:
                    flash(f'{field}: {error}', 'danger')
    
    # 使用结构化编辑器模板
    return render_template('resumes/create_structured.html', form=form)

@bp.route('/<int:id>')
def detail(id):
    """查看简历详情"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    return render_template('resumes/detail.html', resume=resume)

@bp.route('/<int:id>/edit', methods=['GET', 'POST'])
def edit(id):
    """编辑简历"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    form = ResumeForm()
    
    if form.validate_on_submit():
        try:
            resume.title = form.title.data
            resume.content = form.content.data
            resume.is_public = form.is_public.data
            
            # 处理模板选择
            template = request.form.get('template', 'professional')
            if template in ['professional', 'modern', 'creative']:
                resume.template = template
            
            # 处理结构化数据
            structured_data = request.form.get('structured_data', '')
            print(f"📊 接收到的structured_data长度: {len(structured_data)}")
            
            if structured_data:
                try:
                    data_obj = json.loads(structured_data)
                    print(f"📊 解析后的数据: {json.dumps(data_obj, indent=2, ensure_ascii=False)}")
                    
                    # 处理培训照片上传
                    if 'training_photos' in request.files:
                        training_files = request.files.getlist('training_photos')
                        print(f"📸 接收到培训照片: {len(training_files)} 张")
                        
                        # 上传文件并获取路径
                        training_photo_paths = {}
                        for training_file in training_files:
                            if training_file and training_file.filename:
                                photo_path = save_uploaded_file(training_file, 'training', ALLOWED_PHOTO_EXTENSIONS)
                                if photo_path:
                                    # 使用文件名作为key
                                    training_photo_paths[training_file.filename] = photo_path
                                    print(f"  ✅ 上传成功: {training_file.filename} -> {photo_path}")
                        
                        # 更新structured_data中的照片路径
                        if 'modules' in data_obj:
                            for module in data_obj['modules']:
                                if module.get('type') == 'training_moments' and module.get('photos'):
                                    for photo in module['photos']:
                                        filename = photo.get('filename')
                                        if filename in training_photo_paths:
                                            photo['url'] = url_for('static', filename=training_photo_paths[filename], _external=False)
                                            print(f"  📝 更新照片URL: {filename} -> {photo['url']}")
                        
                        # 重新序列化
                        structured_data = json.dumps(data_obj, ensure_ascii=False)
                        print(f"✅ 更新后的structured_data长度: {len(structured_data)}")
                    
                    resume.structured_data = structured_data
                except Exception as e:
                    print(f"❌ 处理structured_data失败: {e}")
                    import traceback
                    traceback.print_exc()
                    resume.structured_data = structured_data
            else:
                print("⚠️ structured_data为空")
            
            # 处理照片上传
            if 'photo' in request.files:
                photo = request.files['photo']
                if photo and photo.filename:
                    photo_path = save_uploaded_file(photo, 'photos', ALLOWED_PHOTO_EXTENSIONS)
                    if photo_path:
                        resume.photo_path = photo_path
            
            # 处理证书删除
            delete_certificates = request.form.get('delete_certificates', '')
            if delete_certificates:
                delete_list = [name.strip() for name in delete_certificates.split(',') if name.strip()]
                print(f"📋 要删除的证书: {delete_list}")
                
                if delete_list and resume.certificates:
                    existing_certs = json.loads(resume.certificates)
                    print(f"📋 现有证书: {existing_certs}")
                    
                    # 过滤掉要删除的证书
                    remaining_certs = []
                    for cert_path in existing_certs:
                        cert_filename = os.path.basename(cert_path)
                        if cert_filename not in delete_list:
                            remaining_certs.append(cert_path)
                        else:
                            print(f"🗑️ 删除证书: {cert_filename}")
                            # 可选：删除实际文件
                            try:
                                full_path = os.path.join('app', 'static', cert_path)
                                if os.path.exists(full_path):
                                    os.remove(full_path)
                                    print(f"✅ 文件已删除: {full_path}")
                            except Exception as e:
                                print(f"⚠️ 删除文件失败: {e}")
                    
                    resume.certificates = json.dumps(remaining_certs) if remaining_certs else None
                    print(f"✅ 剩余证书: {remaining_certs}")
            
            # 处理证书上传
            if 'certificates' in request.files:
                cert_files = request.files.getlist('certificates')
                new_certificates = []
                for cert_file in cert_files:
                    if cert_file and cert_file.filename:
                        cert_path = save_uploaded_file(cert_file, 'certificates', ALLOWED_CERT_EXTENSIONS)
                        if cert_path:
                            new_certificates.append(cert_path)
                
                # 合并新旧证书
                if new_certificates:
                    existing_certs = json.loads(resume.certificates) if resume.certificates else []
                    all_certs = existing_certs + new_certificates
                    resume.certificates = json.dumps(all_certs)
            
            db.session.commit()
            flash('简历更新成功！', 'success')
            return redirect(url_for('resumes.detail', id=id))
        except Exception as e:
            db.session.rollback()
            flash('更新简历失败，请稍后重试', 'danger')
            print(f"Error updating resume: {e}")
    elif request.method == 'GET':
        # GET请求时填充表单
        form.title.data = resume.title
        form.content.data = resume.content
        form.is_public.data = resume.is_public
    
    return render_template('resumes/edit_structured.html', form=form, resume=resume)

@bp.route('/<int:id>/delete', methods=['POST'])
def delete(id):
    """删除简历"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    try:
        db.session.delete(resume)
        db.session.commit()
        flash('简历删除成功！', 'success')
    except Exception as e:
        db.session.rollback()
        flash('删除简历失败，请稍后重试', 'danger')
    
    return redirect(url_for('resumes.list'))

@bp.route('/share/<share_link>')
def share_by_link(share_link):
    """通过分享链接访问简历"""
    resume = Resume.query.filter_by(share_link=share_link).first_or_404()
    
    if not resume.is_public:
        flash('此简历未公开，无法访问', 'warning')
        return redirect(url_for('index'))
    
    return render_template('resumes/share.html', resume=resume)

@bp.route('/<int:id>/generate-share')
def generate_share(id):
    """生成分享链接"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    if not resume.is_public:
        return jsonify({
            'success': False, 
            'message': '请先将简历设置为公开，再生成分享链接'
        }), 400
    
    try:
        if not resume.share_link:
            # 生成16位唯一链接
            resume.share_link = str(uuid.uuid4()).replace('-', '')[:16]
            db.session.commit()
        
        share_url = url_for('resumes.share_by_link', share_link=resume.share_link, _external=True)
        return jsonify({'success': True, 'share_url': share_url})
    except Exception as e:
        db.session.rollback()
        print(f"生成分享链接失败: {e}")
        return jsonify({'success': False, 'message': '生成分享链接失败'}), 500

@bp.route('/<int:id>/export/pdf')
def export_pdf(id):
    """导出简历为PDF"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    temp_path = None
    try:
        # 创建临时文件
        with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp:
            temp_path = temp.name
        
        # 生成PDF
        PDFGenerator.generate_pdf(resume, temp_path)
        
        # 发送文件后删除临时文件
        response = send_file(
            temp_path, 
            as_attachment=True, 
            download_name=f"{resume.title}.pdf", 
            mimetype='application/pdf'
        )
        
        # 注册清理函数
        @response.call_on_close
        def cleanup():
            try:
                if temp_path and os.path.exists(temp_path):
                    os.unlink(temp_path)
            except Exception:
                pass
        
        return response
    except Exception as e:
        # 出错时清理临时文件
        if temp_path and os.path.exists(temp_path):
            try:
                os.unlink(temp_path)
            except Exception:
                pass
        flash('导出PDF失败，请稍后重试', 'danger')
        return redirect(url_for('resumes.detail', id=id))

@bp.route('/<int:id>/export/doc')
def export_doc(id):
    """导出简历为DOCX"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    temp_path = None
    try:
        # 创建临时文件
        with tempfile.NamedTemporaryFile(suffix='.docx', delete=False) as temp:
            temp_path = temp.name
        
        # 生成DOC
        DocGenerator.generate_doc(resume, temp_path)
        
        # 发送文件后删除临时文件
        response = send_file(
            temp_path, 
            as_attachment=True, 
            download_name=f"{resume.title}.docx", 
            mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
        
        # 注册清理函数
        @response.call_on_close
        def cleanup():
            try:
                if temp_path and os.path.exists(temp_path):
                    os.unlink(temp_path)
            except Exception:
                pass
        
        return response
    except Exception as e:
        # 出错时清理临时文件
        if temp_path and os.path.exists(temp_path):
            try:
                os.unlink(temp_path)
            except Exception:
                pass
        flash('导出DOCX失败，请稍后重试', 'danger')
        return redirect(url_for('resumes.detail', id=id))


@bp.route('/<int:id>/autosave', methods=['POST'])
def autosave(id):
    """自动保存简历"""
    resume = Resume.query.filter_by(id=id).first_or_404()
    
    try:
        data = request.get_json()
        
        # 验证数据
        if not data.get('title', '').strip():
            return jsonify({'success': False, 'message': '标题不能为空'}), 400
        
        content = data.get('content', '').strip()
        if not content or content == '<p><br></p>':
            return jsonify({'success': False, 'message': '内容不能为空'}), 400
        
        # 更新简历
        resume.title = data['title']
        resume.content = data['content']
        resume.is_public = data.get('is_public', False)
        
        # 更新结构化数据
        if 'structured_data' in data:
            structured_data = data['structured_data']
            if isinstance(structured_data, dict):
                resume.structured_data = json.dumps(structured_data)
            else:
                resume.structured_data = structured_data
        
        db.session.commit()
        
        return jsonify({
            'success': True, 
            'message': '保存成功',
            'updated_at': resume.updated_at.strftime('%Y-%m-%d %H:%M:%S')
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': '保存失败'}), 500

@bp.route('/test-template-selector')
def test_template_selector():
    """测试模板选择器"""
    return render_template('test_template_selector.html')
