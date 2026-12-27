/**
 * 用户管理页（仅管理员可访问）
 * ------------------------------------------------------------
 * 管理员可以：
 *   1. 查看所有注册账号（用户名、昵称、角色、邮箱、文章数、状态），支持搜索和筛选；
 *   2. 禁用 / 启用账号：写入云端 users 的 disabled 字段，被禁用的账号无法登录；
 *   3. 删除账号：调用 DELETE /users/:id，该账号发布的文章会保留。
 * 权限规则：非管理员访问显示 403；管理员不能禁用或删除当前登录的账号。
 * 页面由 PrivateRoute 保护，未登录会先跳转到登录页。
 */
import { useMemo, useState } from 'react';
import {
  App as AntApp,
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Popconfirm,
  Result,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  CheckCircleOutlined,
  CrownOutlined,
  DeleteOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  StopOutlined,
  TeamOutlined,
  UnlockOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import { getAvatarText } from '../../utils/format';
import './index.css';

const { Title, Text } = Typography;

export default function AdminUsers() {
  const navigate = useNavigate();
  const { user, users, isAdmin, refreshUsers, setUserDisabled, removeUser } =
    useAuth();
  const { posts } = usePosts();
  const { message } = AntApp.useApp();

  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState('all');
  // 正在执行操作的账号，用于按钮 loading
  const [pendingUser, setPendingUser] = useState('');

  /** 每个用户发布的文章数 */
  const postCountMap = useMemo(() => {
    const map = new Map();
    posts.forEach((post) => {
      map.set(post.author, (map.get(post.author) || 0) + 1);
    });
    return map;
  }, [posts]);

  // 非管理员直接展示 403（路由守卫已保证登录）
  if (!isAdmin) {
    return (
      <div className="admin-page">
        <Result
          status="403"
          title="无权限访问"
          subTitle="用户管理仅对管理员开放，请使用管理员账号（admin）登录。"
          extra={
            <Space>
              <Button type="primary" onClick={() => navigate('/')}>
                返回首页
              </Button>
              <Button onClick={() => navigate('/about')}>个人中心</Button>
            </Space>
          }
        />
      </div>
    );
  }

  const totalCount = users.length;
  const adminCount = users.filter((item) => item.role === 'admin').length;
  const disabledCount = users.filter((item) => item.disabled).length;
  const normalCount = totalCount - disabledCount;

  const keywordLower = keyword.trim().toLowerCase();
  const filteredUsers = users.filter((item) => {
    if (filter === 'admin' && item.role !== 'admin') return false;
    if (filter === 'user' && item.role !== 'user') return false;
    if (filter === 'disabled' && !item.disabled) return false;
    if (!keywordLower) return true;
    return [item.username, item.nickname, item.email]
      .join(' ')
      .toLowerCase()
      .includes(keywordLower);
  });

  const isSelf = (record) =>
    user?.username?.toLowerCase() === record.username.toLowerCase();

  /** 禁用 / 启用账号 */
  const handleToggleDisabled = async (record) => {
    setPendingUser(record.username);
    const result = await setUserDisabled(record.username, !record.disabled);
    setPendingUser('');
    if (result.ok) {
      message.success(result.message);
    } else {
      message.error(result.message);
    }
  };

  /** 删除账号 */
  const handleRemove = async (record) => {
    setPendingUser(record.username);
    const result = await removeUser(record.username);
    setPendingUser('');
    if (result.ok) {
      message.success(result.message);
    } else {
      message.error(result.message);
    }
  };

  /** 从云端重新拉取用户列表 */
  const handleRefresh = async () => {
    const result = await refreshUsers();
    if (result.ok) {
      message.success(`已从云端刷新，共 ${result.count} 个用户记录`);
    } else {
      message.warning(`刷新失败：${result.message}`);
    }
  };

  const columns = [
    {
      title: '用户',
      dataIndex: 'username',
      key: 'username',
      render: (_, record) => (
        <Space>
          <Avatar
            src={record.avatar || undefined}
            style={{
              backgroundColor: record.disabled ? '#8c8c8c' : '#1677ff',
              flexShrink: 0,
            }}
          >
            {getAvatarText(record.nickname || record.username)}
          </Avatar>
          <div className="admin-user-cell">
            <Space size={6} wrap>
              <Text strong>{record.nickname || record.username}</Text>
              {isSelf(record) && <Tag color="processing">当前账号</Tag>}
            </Space>
            <Text type="secondary" className="admin-username">
              @{record.username}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 110,
      render: (role) =>
        role === 'admin' ? (
          <Tag color="gold" icon={<CrownOutlined />}>
            管理员
          </Tag>
        ) : (
          <Tag color="blue" icon={<UserOutlined />}>
            普通用户
          </Tag>
        ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      responsive: ['lg'],
      render: (email) => email || <Text type="secondary">未设置</Text>,
    },
    {
      title: '文章数',
      key: 'postCount',
      width: 100,
      align: 'center',
      responsive: ['sm'],
      render: (_, record) => postCountMap.get(record.username) || 0,
    },
    {
      title: '状态',
      dataIndex: 'disabled',
      key: 'status',
      width: 110,
      render: (disabled) =>
        disabled ? (
          <Tag color="red" icon={<StopOutlined />}>
            已禁用
          </Tag>
        ) : (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            正常
          </Tag>
        ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 190,
      render: (_, record) => {
        const self = isSelf(record);
        const loading = pendingUser === record.username;

        const disableButton = record.disabled ? (
          <Button
            size="small"
            icon={<UnlockOutlined />}
            loading={loading}
            disabled={self}
            onClick={() => handleToggleDisabled(record)}
          >
            启用
          </Button>
        ) : (
          <Button
            size="small"
            danger
            icon={<LockOutlined />}
            loading={loading}
            disabled={self}
            onClick={() => handleToggleDisabled(record)}
          >
            禁用
          </Button>
        );

        const deleteButton = (
          <Popconfirm
            title={`确定删除账号 ${record.username} 吗？`}
            description="删除后该账号将无法登录，其发布的文章会保留。"
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleRemove(record)}
            disabled={self}
          >
            <Button
              size="small"
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={loading}
              disabled={self}
            >
              删除
            </Button>
          </Popconfirm>
        );

        if (!self) {
          return (
            <Space size={4}>
              {disableButton}
              {deleteButton}
            </Space>
          );
        }

        return (
          <Tooltip title="不能禁用或删除当前登录的账号">
            <Space size={4}>
              {disableButton}
              {deleteButton}
            </Space>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <Title level={2} style={{ marginBottom: 6 }}>
            <TeamOutlined /> 用户管理
          </Title>
          <Text type="secondary">
            管理所有注册账号：查看账号信息、禁用或启用账号、删除违规账号。
            当前登录：{user.nickname || user.username}（管理员）
          </Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
          刷新列表
        </Button>
      </div>

      {/* 账号统计卡片 */}
      <Row gutter={[16, 16]} className="admin-stats">
        <Col xs={12} md={6}>
          <Card className="stat-card" variant="borderless">
            <Statistic
              title="账号总数"
              value={totalCount}
              prefix={<TeamOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card" variant="borderless">
            <Statistic
              title="管理员"
              value={adminCount}
              prefix={<SafetyCertificateOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card" variant="borderless">
            <Statistic
              title="正常账号"
              value={normalCount}
              prefix={<CheckCircleOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="stat-card" variant="borderless">
            <Statistic
              title="已禁用账号"
              value={disabledCount}
              prefix={<StopOutlined />}
              suffix="个"
            />
          </Card>
        </Col>
      </Row>

      <Card className="admin-table-card" variant="borderless">
        <div className="admin-toolbar">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索用户名、昵称或邮箱"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="admin-search"
          />
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { label: '全部', value: 'all' },
              { label: '管理员', value: 'admin' },
              { label: '普通用户', value: 'user' },
              { label: '已禁用', value: 'disabled' },
            ]}
          />
          <span className="admin-count-pill">共 {filteredUsers.length} 个账号</span>
        </div>

        <Table
          rowKey="username"
          columns={columns}
          dataSource={filteredUsers}
          pagination={{
            pageSize: 8,
            hideOnSinglePage: true,
            showTotal: (total) => `共 ${total} 个账号`,
          }}
          rowClassName={(record) => (record.disabled ? 'admin-row-disabled' : '')}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="没有找到符合条件的账号"
              />
            ),
          }}
          scroll={{ x: 640 }}
        />
      </Card>

      <div className="admin-footer-tip">
        <Text type="secondary">
          说明：被禁用的账号登录时会提示“已被管理员禁用”；删除账号不会删除其已发布的文章。
        </Text>
      </div>
    </div>
  );
}
