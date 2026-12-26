/**
 * 文章卡片组件
 * ------------------------------------------------------------
 * 首页列表复用该组件，展示分类、标题、摘要、标签、作者和日期。
 * 点击整张卡片进入文章详情页。
 */
import { useNavigate } from 'react-router-dom';
import { Avatar, Card, Space, Tag, Typography } from 'antd';
import { ArrowRightOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { formatDate, getAvatarText } from '../../utils/format';
import './index.css';

const { Paragraph, Text } = Typography;

// 不同分类使用不同颜色，让列表更有层次
const categoryColors = {
  前端开发: 'blue',
  后端开发: 'geekblue',
  生活随笔: 'green',
  读书笔记: 'purple',
  武汉美食: 'orange',
  课程学习: 'cyan',
};

export default function PostCard({ post }) {
  const navigate = useNavigate();

  const goDetail = () => navigate(`/post/${post.id}`);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      goDetail();
    }
  };

  return (
    <Card
      hoverable
      className="post-card"
      onClick={goDetail}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`阅读文章：${post.title}`}
    >
      <div className="post-card-top">
        <Tag color={categoryColors[post.category] || 'blue'}>
          {post.category}
        </Tag>
        <Text type="secondary" className="post-card-date">
          <ClockCircleOutlined /> {formatDate(post.date)}
        </Text>
      </div>

      <h3 className="post-card-title">{post.title}</h3>

      <Paragraph
        type="secondary"
        className="post-card-summary"
        ellipsis={{ rows: 3 }}
      >
        {post.summary}
      </Paragraph>

      <div className="post-card-tags">
        {post.tags?.slice(0, 3).map((tag) => (
          <Tag key={tag}>#{tag}</Tag>
        ))}
      </div>

      <div className="post-card-footer">
        <Space size={8}>
          <Avatar
            size={28}
            src={post.authorAvatar || undefined}
            style={{ backgroundColor: '#1677ff' }}
          >
            {getAvatarText(post.authorName || post.author)}
          </Avatar>
          <Text>{post.authorName || post.author}</Text>
        </Space>
        <span className="post-card-more">
          阅读全文 <ArrowRightOutlined />
        </span>
      </div>
    </Card>
  );
}
