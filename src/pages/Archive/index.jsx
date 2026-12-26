/**
 * 文章归档页（阶段四）
 * ------------------------------------------------------------
 * 1. 按“年 → 月”分组，使用 Collapse + Timeline + ArchiveItem 展示；
 * 2. 使用 Recharts 展示近 12 个月发文趋势和分类占比（加分项：图表统计）。
 * 该页面由 PrivateRoute 保护，未登录会跳转到登录页。
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Col,
  Collapse,
  Empty,
  Row,
  Space,
  Statistic,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import {
  BarChartOutlined,
  CalendarOutlined,
  FolderOpenOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ArchiveItem from '../../components/ArchiveItem';
import { usePosts } from '../../context/PostsContext';
import './index.css';

const { Title, Text } = Typography;

const PIE_COLORS = [
  '#1677ff',
  '#52c41a',
  '#faad14',
  '#722ed1',
  '#13c2c2',
  '#eb2f96',
  '#fa541c',
];

/** 图表 tooltip 的统一样式，兼容暗色模式 */
const tooltipStyle = {
  background: 'var(--card-bg)',
  border: '1px solid var(--border-color)',
  borderRadius: 8,
  color: 'var(--text-color)',
  fontSize: 12,
};

export default function Archive() {
  const { posts } = usePosts();

  // 按年份、月份分组
  const archiveData = useMemo(() => {
    const yearMap = new Map();

    posts.forEach((post) => {
      const year = post.date.slice(0, 4);
      const month = post.date.slice(5, 7);

      if (!yearMap.has(year)) yearMap.set(year, new Map());
      const monthMap = yearMap.get(year);
      if (!monthMap.has(month)) monthMap.set(month, []);
      monthMap.get(month).push(post);
    });

    return [...yearMap.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([year, monthMap]) => {
        const months = [...monthMap.entries()]
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([month, list]) => ({
            month: `${Number(month)} 月`,
            posts: list,
          }));

        return {
          year,
          count: months.reduce((sum, item) => sum + item.posts.length, 0),
          months,
        };
      });
  }, [posts]);

  // 近 12 个月发文趋势：以最新一篇文章的月份为终点
  const monthlyData = useMemo(() => {
    // 不依赖数组顺序，直接取所有文章中的最大月份
    const latest = posts.reduce(
      (max, post) => (post.date > max ? post.date : max),
      '',
    ).slice(0, 7);
    if (!latest) return [];

    const [latestYear, latestMonth] = latest.split('-').map(Number);
    const result = [];

    for (let offset = 11; offset >= 0; offset -= 1) {
      const date = new Date(latestYear, latestMonth - 1 - offset, 1);
      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1,
      ).padStart(2, '0')}`;

      result.push({
        month: `${date.getMonth() + 1}月`,
        count: posts.filter((post) => post.date.slice(0, 7) === key).length,
      });
    }

    return result;
  }, [posts]);

  // 分类占比
  const categoryData = useMemo(() => {
    const countMap = posts.reduce((map, post) => {
      map.set(post.category, (map.get(post.category) || 0) + 1);
      return map;
    }, new Map());

    return [...countMap.entries()].map(([name, value]) => ({ name, value }));
  }, [posts]);

  const tagCount = new Set(posts.flatMap((post) => post.tags || [])).size;

  if (posts.length === 0) {
    return (
      <div className="archive-page">
        <Empty description="还没有文章，去写第一篇吧">
          <Link to="/write">写文章</Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="archive-page">
      <div className="archive-header">
        <Title level={2} style={{ marginBottom: 6 }}>
          <FolderOpenOutlined /> 文章归档
        </Title>
        <Text type="secondary">
          按时间整理所有文章。目前共有 {posts.length} 篇文章，跨越{' '}
          {archiveData.length} 个年份。
        </Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="archive-stats">
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="文章总数"
              value={posts.length}
              prefix={<FolderOpenOutlined />}
              suffix="篇"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="覆盖年份"
              value={archiveData.length}
              prefix={<CalendarOutlined />}
              suffix="年"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="文章分类"
              value={categoryData.length}
              prefix={<BarChartOutlined />}
              suffix="类"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card">
            <Statistic
              title="标签数量"
              value={tagCount}
              prefix={<TagsOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
      </Row>

      {/* 图表统计 */}
      <Row gutter={[20, 20]} className="archive-charts">
        <Col xs={24} lg={14}>
          <Card
            title="近 12 个月发文趋势"
            className="chart-card"
            variant="borderless"
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={monthlyData}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border-color)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: 'var(--hover-bg)' }}
                />
                <Bar
                  dataKey="count"
                  name="文章数"
                  fill="#1677ff"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title="分类占比"
            className="chart-card"
            variant="borderless"
          >
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  wrapperStyle={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* 年月归档 */}
      <Card className="archive-tree" variant="borderless">
        <Collapse
          defaultActiveKey={archiveData.map((group) => group.year)}
          items={archiveData.map((group) => ({
            key: group.year,
            label: (
              <div className="archive-year-label">
                <Space size={8}>
                  <CalendarOutlined />
                  <strong>{group.year} 年</strong>
                </Space>
                <Tag color="blue">{group.count} 篇</Tag>
              </div>
            ),
            children: (
              <Timeline
                className="archive-timeline"
                items={group.months.map((month) => ({
                  color: '#1677ff',
                  children: (
                    <ArchiveItem
                      month={month.month}
                      posts={month.posts}
                    />
                  ),
                }))}
              />
            ),
          }))}
        />
      </Card>
    </div>
  );
}
