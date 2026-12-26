/**
 * 首页：文章列表 + 搜索 + 分类/标签筛选 + 分页
 * ------------------------------------------------------------
 * 对应阶段三“文章列表”和加分项“搜索优化”。
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Col,
  Empty,
  Input,
  Pagination,
  Row,
  Select,
  Space,
  Typography,
} from 'antd';
import {
  EditOutlined,
  FireOutlined,
  FolderOpenOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import PostCard from '../../components/PostCard';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import './index.css';

const { Title, Paragraph, Text } = Typography;

const PAGE_SIZE = 6;

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { posts } = usePosts();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // 从文章数据中提取分类和标签选项
  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: '全部分类' },
      ...[...new Set(posts.map((post) => post.category))].map((item) => ({
        value: item,
        label: item,
      })),
    ],
    [posts],
  );

  const tagOptions = useMemo(
    () => [
      { value: 'all', label: '全部标签' },
      ...[...new Set(posts.flatMap((post) => post.tags || []))]
        .sort()
        .map((item) => ({ value: item, label: `# ${item}` })),
    ],
    [posts],
  );

  // 筛选 + 排序，使用 useMemo 避免每次渲染重复计算
  const filteredPosts = useMemo(() => {
    const keywordLower = keyword.trim().toLowerCase();

    const result = posts.filter((post) => {
      if (category !== 'all' && post.category !== category) return false;
      if (tag !== 'all' && !(post.tags || []).includes(tag)) return false;
      if (!keywordLower) return true;

      const searchText = [
        post.title,
        post.summary,
        post.content,
        post.category,
        ...(post.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return searchText.includes(keywordLower);
    });

    return result.sort((a, b) =>
      sort === 'newest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );
  }, [posts, keyword, category, tag, sort]);

  // 筛选条件变化时回到第一页
  useEffect(() => {
    setPage(1);
  }, [keyword, category, tag, sort]);

  // 数据变少时防止页码越界
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const visiblePosts = filteredPosts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const tagCount = new Set(posts.flatMap((post) => post.tags || [])).size;

  const clearFilters = () => {
    setKeyword('');
    setCategory('all');
    setTag('all');
    setSort('newest');
  };

  return (
    <div className="home-page">
      {/* 顶部欢迎区 */}
      <section className="home-hero">
        <div className="home-hero-inner">
          <Text className="hero-kicker">WELCOME TO MY BLOG</Text>
          <Title level={1} className="hero-title">
            记录代码，也记录生活
          </Title>
          <Paragraph className="hero-desc">
            {user
              ? `${user.nickname || user.username}，欢迎回来。今天也写点什么吧。`
              : '一个用 React + Ant Design 搭建的博客。在这里读文章、写文章，也记录学习和生活的碎片。'}
          </Paragraph>

          <Space size={12} wrap className="hero-actions">
            <Button
              type="primary"
              size="large"
              icon={<EditOutlined />}
              onClick={() => navigate('/write')}
            >
              写一篇文章
            </Button>
            <Button
              size="large"
              icon={<FolderOpenOutlined />}
              onClick={() => navigate('/archive')}
            >
              浏览归档
            </Button>
          </Space>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{posts.length}</strong>
              <span>篇文章</span>
            </div>
            <div className="hero-stat">
              <strong>{categoryOptions.length - 1}</strong>
              <span>个分类</span>
            </div>
            <div className="hero-stat">
              <strong>{tagCount}</strong>
              <span>个标签</span>
            </div>
          </div>
        </div>
      </section>

      {/* 筛选工具栏 */}
      <section className="home-list">
        <div className="section-head">
          <Space align="center">
            <FireOutlined className="section-icon" />
            <Title level={3} style={{ margin: 0 }}>
              最新文章
            </Title>
          </Space>
          <Text type="secondary">
            共 {filteredPosts.length} 篇
            {keyword ? `，关键词“${keyword}”` : ''}
          </Text>
        </div>

        <div className="home-toolbar">
          <Input.Search
            placeholder="搜索标题、摘要、正文或标签"
            allowClear
            enterButton="搜索"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onSearch={(value) => setKeyword(value)}
            className="toolbar-search"
          />
          <Select
            value={category}
            onChange={setCategory}
            options={categoryOptions}
            className="toolbar-select"
            aria-label="按分类筛选"
          />
          <Select
            value={tag}
            onChange={setTag}
            options={tagOptions}
            className="toolbar-select"
            aria-label="按标签筛选"
            suffixIcon={<TagsOutlined />}
          />
          <Select
            value={sort}
            onChange={setSort}
            className="toolbar-select toolbar-sort"
            aria-label="排序方式"
            options={[
              { value: 'newest', label: '最新发布' },
              { value: 'oldest', label: '最早发布' },
            ]}
          />
        </div>

        {visiblePosts.length > 0 ? (
          <>
            <Row gutter={[24, 24]}>
              {visiblePosts.map((post) => (
                <Col key={post.id} xs={24} sm={12} lg={8}>
                  <PostCard post={post} />
                </Col>
              ))}
            </Row>

            <div className="home-pagination">
              <Pagination
                current={page}
                pageSize={PAGE_SIZE}
                total={filteredPosts.length}
                onChange={setPage}
                showSizeChanger={false}
                showTotal={(total) => `共 ${total} 篇文章`}
              />
            </div>
          </>
        ) : (
          <Empty
            className="home-empty"
            description={
              <span>
                没有找到符合条件的文章，
                <br />
                换个关键词试试，或者清除筛选条件。
              </span>
            }
          >
            <Button type="primary" onClick={clearFilters}>
              清除筛选
            </Button>
          </Empty>
        )}
      </section>
    </div>
  );
}
