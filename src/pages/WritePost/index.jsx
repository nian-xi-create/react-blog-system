/**
 * 写文章 / 编辑文章（阶段五）
 * ------------------------------------------------------------
 * 支持发布、编辑、删除文章，支持分类和多标签；
 * 正文使用 Ant Design 的 TextArea，并提供“编辑 / 预览”切换。
 * 页面由 PrivateRoute 保护，编辑时还会校验作者或管理员身份。
 */
import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  App as AntApp,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Popconfirm,
  Result,
  Row,
  Segmented,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  BoldOutlined,
  CodeOutlined,
  DeleteOutlined,
  EyeOutlined,
  FontSizeOutlined,
  FormOutlined,
  ItalicOutlined,
  SaveOutlined,
  SendOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { categories } from '../../api/mockData';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import RichContent from '../../components/RichContent';
import { formatDateTime } from '../../utils/format';
import './index.css';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function WritePost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { posts, addPost, updatePost, deletePost } = usePosts();
  const { message } = AntApp.useApp();

  const [form] = Form.useForm();
  const [mode, setMode] = useState('edit');
  // 提交中状态：接口请求期间禁用按钮，避免重复提交
  const [saving, setSaving] = useState(false);

  // 记录正文输入框的光标位置，供工具栏插入格式标记
  const contentNodeRef = useRef(null);
  const selectionRef = useRef({ start: 0, end: 0 });

  const handleContentSelect = (event) => {
    const node = event.target;
    contentNodeRef.current = node;
    selectionRef.current = {
      start: node.selectionStart ?? 0,
      end: node.selectionEnd ?? 0,
    };
  };

  /** 在光标处插入格式标记，选中的文字会被包裹起来 */
  const insertMarkup = (before, after = '', placeholder = '文字') => {
    const current = form.getFieldValue('content') || '';
    const { start, end } = selectionRef.current;
    const selected = current.slice(start, end) || placeholder;
    const next =
      current.slice(0, start) + before + selected + after + current.slice(end);

    form.setFieldValue('content', next);

    const nextCursor = start + before.length + selected.length + after.length;
    setTimeout(() => {
      const node = contentNodeRef.current;
      if (node) {
        node.focus();
        node.setSelectionRange(nextCursor, nextCursor);
        selectionRef.current = { start: nextCursor, end: nextCursor };
      }
    }, 0);
  };

  const isEdit = Boolean(id);
  const post = isEdit ? posts.find((item) => item.id === id) : null;

  // 实时读取正文，用于预览
  const contentValue = Form.useWatch('content', form) || '';
  const titleValue = Form.useWatch('title', form) || '';

  // 编辑模式下文章不存在
  if (isEdit && !post) {
    return (
      <div className="write-page">
        <Result
          status="404"
          title="文章不存在"
          subTitle="要编辑的文章可能已经被删除。"
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              返回首页
            </Button>
          }
        />
      </div>
    );
  }

  // 编辑权限：作者本人或管理员
  const canManage = Boolean(
    !isEdit || (user && (user.username === post.author || isAdmin)),
  );

  if (isEdit && !canManage) {
    return (
      <div className="write-page">
        <Result
          status="403"
          title="没有编辑权限"
          subTitle="只有文章作者或管理员可以修改这篇文章。"
          extra={
            <Space>
              <Button type="primary" onClick={() => navigate(`/post/${post.id}`)}>
                返回文章
              </Button>
              <Button onClick={() => navigate('/')}>返回首页</Button>
            </Space>
          }
        />
      </div>
    );
  }

  const initialValues = isEdit
    ? {
        title: post.title,
        category: post.category,
        tags: post.tags,
        summary: post.summary,
        content: post.content,
      }
    : {
        category: categories[0],
        tags: [],
      };

  /** 发布 / 保存：先请求 mockAPI，再根据结果提示并跳转 */
  const handleFinish = async (values) => {
    const now = formatDateTime();

    if (isEdit) {
      setSaving(true);
      const result = await updatePost(post.id, {
        title: values.title.trim(),
        category: values.category,
        tags: values.tags,
        summary: values.summary.trim(),
        content: values.content,
        updatedAt: now,
      });
      setSaving(false);

      if (!result.ok) {
        message.error(result.message);
        return;
      }
      if (result.offline) {
        message.warning(result.message);
      } else {
        message.success(result.message);
      }
      navigate(`/post/${post.id}`);
      return;
    }

    const newPost = {
      title: values.title.trim(),
      author: user.username,
      authorName: user.nickname || user.username,
      date: now,
      category: values.category,
      tags: values.tags,
      summary: values.summary.trim(),
      content: values.content,
    };

    setSaving(true);
    const result = await addPost(newPost);
    setSaving(false);

    if (!result.ok) {
      message.error(result.message);
      return;
    }
    if (result.offline) {
      message.warning(result.message);
    } else {
      message.success(result.message);
    }
    navigate(`/post/${result.post.id}`);
  };

  const handleDelete = async () => {
    setSaving(true);
    const result = await deletePost(post.id);
    setSaving(false);
    if (!result.ok) {
      message.error(result.message);
      return;
    }
    if (result.offline) {
      message.warning(result.message);
    } else {
      message.success(result.message);
    }
    navigate('/');
  };

  return (
    <div className="write-page">
      <div className="write-header">
        <Space align="center" size={12}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
          >
            返回
          </Button>
          <Title level={2} style={{ margin: 0 }}>
            {isEdit ? '编辑文章' : '写文章'}
          </Title>
        </Space>
        <Text type="secondary">
          {isEdit
            ? `最后更新：${post.updatedAt || post.date}`
            : '用文字记录此刻的想法'}
        </Text>
      </div>

      <Card className="write-card" variant="borderless">
        <Form
          key={id || 'new'}
          form={form}
          layout="vertical"
          initialValues={initialValues}
          onFinish={handleFinish}
          requiredMark="optional"
          scrollToFirstError
        >
          <Form.Item
            label="文章标题"
            name="title"
            rules={[
              { required: true, message: '请输入文章标题' },
              { max: 60, message: '标题最多 60 个字符' },
            ]}
          >
            <Input
              size="large"
              placeholder="给文章起一个吸引人的标题"
              maxLength={60}
              showCount
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="文章分类"
                name="category"
                rules={[{ required: true, message: '请选择文章分类' }]}
              >
                <Select
                  placeholder="选择分类"
                  options={categories.map((item) => ({
                    value: item,
                    label: item,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="文章标签"
                name="tags"
                rules={[
                  {
                    validator: (_, value) =>
                      value && value.length > 0
                        ? Promise.resolve()
                        : Promise.reject(new Error('请至少添加一个标签')),
                  },
                ]}
                extra="输入后按回车添加，最多 5 个"
              >
                <Select
                  mode="tags"
                  placeholder="例如：React、学习、生活"
                  tokenSeparators={[',', '，']}
                  maxCount={5}
                  options={[]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="文章摘要"
            name="summary"
            rules={[
              { required: true, message: '请填写文章摘要' },
              { max: 200, message: '摘要最多 200 个字符' },
            ]}
          >
            <TextArea
              rows={3}
              maxLength={200}
              showCount
              placeholder="用一两句话概括文章内容，会显示在文章卡片上"
            />
          </Form.Item>

          <Divider style={{ margin: '8px 0 16px' }} />

          <div className="editor-toolbar">
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                {
                  label: '编辑',
                  value: 'edit',
                  icon: <FormOutlined />,
                },
                {
                  label: '预览',
                  value: 'preview',
                  icon: <EyeOutlined />,
                },
              ]}
            />
            <Text type="secondary" className="editor-tip">
              支持标题、加粗、引用、列表等格式，正文按空行分段
            </Text>
          </div>

          {/* 编辑区：用 display 隐藏，保证 Form.Item 始终挂载 */}
          <div style={{ display: mode === 'edit' ? 'block' : 'none' }}>
            <Form.Item label="正文" required>
              {/* 轻量富文本工具栏：选中文字后点击即可套用格式 */}
              <Space wrap size={4} className="editor-format-bar">
                <Button
                  size="small"
                  type="text"
                  icon={<FontSizeOutlined />}
                  onClick={() => insertMarkup('## ', '', '小标题')}
                >
                  标题
                </Button>
                <Button
                  size="small"
                  type="text"
                  icon={<BoldOutlined />}
                  onClick={() => insertMarkup('**', '**', '加粗文字')}
                >
                  加粗
                </Button>
                <Button
                  size="small"
                  type="text"
                  icon={<ItalicOutlined />}
                  onClick={() => insertMarkup('*', '*', '斜体文字')}
                >
                  斜体
                </Button>
                <Button
                  size="small"
                  type="text"
                  icon={<UnorderedListOutlined />}
                  onClick={() => insertMarkup('- ', '', '列表项')}
                >
                  列表
                </Button>
                <Button
                  size="small"
                  type="text"
                  onClick={() => insertMarkup('> ', '', '引用内容')}
                >
                  引用
                </Button>
                <Button
                  size="small"
                  type="text"
                  icon={<CodeOutlined />}
                  onClick={() => insertMarkup('`', '`', 'code')}
                >
                  代码
                </Button>
                <Button
                  size="small"
                  type="text"
                  onClick={() => insertMarkup('\n---\n')}
                >
                  分割线
                </Button>
              </Space>

              <Form.Item
                name="content"
                rules={[
                  { required: true, message: '请输入文章正文' },
                  { min: 10, message: '正文至少 10 个字符' },
                ]}
                style={{ marginTop: 8, marginBottom: 0 }}
              >
                <TextArea
                  className="editor-textarea"
                  rows={16}
                  onSelect={handleContentSelect}
                  onClick={handleContentSelect}
                  onKeyUp={handleContentSelect}
                  placeholder={
                    '开始写正文吧……\n\n可用工具栏插入标题、加粗、列表；段落之间空一行，阅读体验更好。'
                  }
                />
              </Form.Item>
            </Form.Item>
          </div>

          {mode === 'preview' && (
            <div className="write-preview">
              <Title level={2} className="preview-title">
                {titleValue || '文章标题预览'}
              </Title>
              {contentValue.trim() ? (
                <RichContent content={contentValue} />
              ) : (
                <Text type="secondary">还没有正文内容，切回“编辑”开始写吧。</Text>
              )}
            </div>
          )}

          <div className="write-actions">
            <Space wrap>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={saving}
                icon={isEdit ? <SaveOutlined /> : <SendOutlined />}
              >
                {isEdit ? '保存修改' : '发布文章'}
              </Button>
              <Button size="large" onClick={() => navigate(-1)}>
                取消
              </Button>
            </Space>

            {isEdit && (
              <Popconfirm
                title="确定删除这篇文章吗？"
                description="删除后无法恢复。"
                okText="删除"
                cancelText="取消"
                okButtonProps={{ danger: true }}
                onConfirm={handleDelete}
              >
                <Button danger icon={<DeleteOutlined />} loading={saving}>
                  删除文章
                </Button>
              </Popconfirm>
            )}
          </div>
        </Form>
      </Card>

      <div className="write-footer-tip">
        <Tag color="blue">小提示</Tag>
        <Text type="secondary">
          发布后可以在“归档”页面按时间查看，也可以在“关于我”里看到自己的文章列表。
        </Text>
      </div>
    </div>
  );
}
