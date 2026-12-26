/**
 * 文章详情页（阶段三）
 * ------------------------------------------------------------
 * 展示完整文章内容、作者、日期、分类和标签；
 * 作者本人或管理员可以编辑、删除文章。
 */
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  App as AntApp,
  Avatar,
  Breadcrumb,
  Button,
  Divider,
  Popconfirm,
  Result,
  Space,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  FolderOutlined,
  ReadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import RichContent from '../../components/RichContent';
import {
  countWords,
  formatDate,
  getAvatarText,
} from '../../utils/format';
import './index.css';

const { Title, Text, Paragraph } = Typography;

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { posts, getPostById, deletePost } = usePosts();
  const { message } = AntApp.useApp();

  const post = getPostById(id);

  // 文章不存在（可能已被删除或链接错误）
  if (!post) {
    return (
      <div className="detail-page">
        <Result
          status="404"
          title="文章走丢了"
          subTitle="这篇文章可能已被删除，或者链接地址不正确。"
          extra={
            <Space>
              <Button type="primary" onClick={() => navigate('/')}>
                返回首页
              </Button>
              <Button onClick={() => navigate('/archive')}>查看归档</Button>
            </Space>
          }
        />
      </div>
    );
  }

  // 只有作者本人或管理员可以编辑 / 删除
  const canManage = Boolean(
    user && (user.username === post.author || isAdmin),
  );

  const sortedPosts = [...posts].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const currentIndex = sortedPosts.findIndex((item) => item.id === post.id);
  const newerPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
  const olderPost =
    currentIndex < sortedPosts.length - 1
      ? sortedPosts[currentIndex + 1]
      : null;

  const handleDelete = async () => {
    const result = await deletePost(post.id);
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
    <div className="detail-page">
      <div className="detail-container">
        <Breadcrumb
          className="detail-breadcrumb"
          items={[
            { title: <Link to="/">首页</Link> },
            { title: <Link to="/">{post.category}</Link> },
            {
              title: (
                <span className="breadcrumb-current">{post.title}</span>
              ),
            },
          ]}
        />

        <article className="detail-article">
          <header className="detail-header">
            <Tag color="blue" className="detail-category">
              <FolderOutlined /> {post.category}
            </Tag>

            <Title level={1} className="detail-title">
              {post.title}
            </Title>

            <Space size={20} wrap className="detail-meta">
              <Space size={8}>
                <Avatar
                  size={34}
                  src={post.authorAvatar || undefined}
                  style={{ backgroundColor: '#1677ff' }}
                >
                  {getAvatarText(post.authorName || post.author)}
                </Avatar>
                <Space direction="vertical" size={0}>
                  <Text strong>{post.authorName || post.author}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    作者
                  </Text>
                </Space>
              </Space>

              <Text type="secondary">
                <CalendarOutlined /> {formatDate(post.date)}
              </Text>
              <Text type="secondary">
                <ReadOutlined /> 约 {countWords(post.content)} 字
              </Text>
            </Space>
          </header>

          <Divider />

          <div className="detail-content">
            <RichContent content={post.content} />
          </div>

          <div className="detail-tags">
            {post.tags?.map((tag) => (
              <Tag key={tag} color="processing">
                #{tag}
              </Tag>
            ))}
          </div>

          <Divider />

          <div className="detail-actions">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
            >
              返回
            </Button>

            {canManage && (
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/edit/${post.id}`)}
                >
                  编辑文章
                </Button>
                <Popconfirm
                  title="确定要删除这篇文章吗？"
                  description="删除后无法恢复，请谨慎操作。"
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={handleDelete}
                >
                  <Button danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            )}
          </div>
        </article>

        {/* 上一篇 / 下一篇 */}
        <div className="detail-nav">
          {newerPost ? (
            <Link to={`/post/${newerPost.id}`} className="detail-nav-item">
              <span className="detail-nav-label">← 更新一篇</span>
              <span className="detail-nav-title">{newerPost.title}</span>
            </Link>
          ) : (
            <span />
          )}

          {olderPost && (
            <Link
              to={`/post/${olderPost.id}`}
              className="detail-nav-item detail-nav-right"
            >
              <span className="detail-nav-label">更早一篇 →</span>
              <span className="detail-nav-title">{olderPost.title}</span>
            </Link>
          )}
        </div>

        {/* 底部作者卡片 */}
        <div className="detail-author-card">
          <Avatar
            size={52}
            src={post.authorAvatar || undefined}
            style={{ backgroundColor: '#1677ff', flexShrink: 0 }}
          >
            {getAvatarText(post.authorName || post.author)}
          </Avatar>
          <div>
            <Text strong>
              <UserOutlined /> {post.authorName || post.author}
            </Text>
            <Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
              感谢阅读。如果这篇文章对你有帮助，欢迎在归档页继续逛逛。
            </Paragraph>
          </div>
        </div>
      </div>
    </div>
  );
}
