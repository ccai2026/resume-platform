from flask_wtf import FlaskForm
from wtforms import StringField, TextAreaField, BooleanField, SubmitField
from wtforms.validators import DataRequired, Length, Optional

class ResumeForm(FlaskForm):
    title = StringField('简历标题', validators=[
        DataRequired(message='请输入简历标题'),
        Length(min=1, max=100, message='标题长度必须在1-100个字符之间')
    ])
    content = TextAreaField('简历内容', validators=[
        Optional(),  # 改为可选，因为我们使用结构化数据
        Length(max=50000, message='内容长度不能超过50000个字符')
    ])
    is_public = BooleanField('是否公开')
    submit = SubmitField('保存')