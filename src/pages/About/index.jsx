/**
 * “关于我” / 个人中心（阶段四）
 * ------------------------------------------------------------
 * 展示当前登录用户的资料和 TA 发布的文章，并支持编辑资料。
 * 页面由 PrivateRoute 保护，未登录不能访问。
 */
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  App as AntApp,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import {
  EditOutlined,
  GithubOutlined,
  GlobalOutlined,
  LinkedinOutlined,
  MailOutlined,
  ReadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostsContext';
import { formatDate, getAvatarText } from '../../utils/format';
import './index.css';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

export default function About() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { posts } = usePosts();
  const { message } = AntApp.useApp();
  const [form] = Form.useForm();
  const [modalOpen, setModalOpen] = useState(false);

  const myPosts = useMemo(
    () => posts.filter((post) => post.author === user?.username),
    [posts, user],
  );

  const myTagCount = useMemo(
    () => new Set(myPosts.flatMap((post) => post.tags || [])).size,
    [myPosts],
  );

  if (!user) return null;

  const openEditModal = () => setModalOpen(true);

  /** 弹窗完全打开后再填充表单，避免表单实例尚未挂载 */
  const handleModalOpenChange = (open) => {
    if (!open) return;
    form.setFieldsValue({
      nickname: user.nickname,
      avatar: user.avatar,
      email: user.email,
      intro: user.intro,
      details: user.details,
      techStack: user.techStack,
      interests: user.interests,
      github: user.github,
      linkedin: user.linkedin,
      personalHomepage: user.personalHomepage,
    });
  };

  const handleSave = async (values) => {
    const result = await updateProfile(values);
    setModalOpen(false);
    if (result.offline) {
      message.warning(result.message);
    } else {
      message.success(result.message || '个人资料已更新');
    }
  };

  /** 只渲染有效的链接，避免出现空的 “#” */
  const renderLink = (url, label, icon) => {
    if (!url || url === '#') {
      return <Text type="secondary">未设置</Text>;
    }
    return (
      <a href={url} target="_blank" rel="noreferrer">
        {icon} {label}
      </a>
    );
  };

  return (
    <div className="about-page">
      {/* 个人资料头部 */}
      <Card className="profile-card" variant="borderless">
        <div className="profile-banner" />
        <div className="profile-body">
          <Avatar
            size={96}
            src={user.avatar || undefined}
            style={{ backgroundColor: '#1677ff' }}
            className="profile-avatar"
          >
            {getAvatarText(user.nickname || user.username)}
          </Avatar>

          <div className="profile-main">
            <Space align="center" wrap>
              <Title level={2} style={{ margin: 0 }}>
                {user.nickname || user.username}
              </Title>
              {user.role === 'admin' ? (
                <Tag color="gold">管理员</Tag>
              ) : (
                <Tag color="blue">普通用户</Tag>
              )}
            </Space>

            <Text type="secondary" className="profile-username">
              @{user.username}
            </Text>
            <Paragraph className="profile-intro">
              {user.intro || '这个人很神秘，什么也没留下。'}
            </Paragraph>

            <Space wrap>
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={openEditModal}
              >
                编辑资料
              </Button>
              <Button
                icon={<ReadOutlined />}
                onClick={() => navigate('/write')}
              >
                写一篇文章
              </Button>
            </Space>
          </div>

          <div className="profile-stats">
            <Statistic title="我的文章" value={myPosts.length} suffix="篇" />
            <Statistic title="使用标签" value={myTagCount} suffix="个" />
          </div>
        </div>
      </Card>

      <Row gutter={[20, 20]} className="about-grid">
        {/* 详细资料 */}
        <Col xs={24} lg={14}>
          <Card
            title="个人资料"
            variant="borderless"
            className="about-card"
          >
            <Paragraph type="secondary" className="profile-details">
              {user.details || '还没有填写个人简介。'}
            </Paragraph>

            <Descriptions
              column={1}
              size="middle"
              items={[
                {
                  key: 'email',
                  label: (
                    <Space>
                      <MailOutlined /> 邮箱
                    </Space>
                  ),
                  children: user.email || '未设置',
                },
                {
                  key: 'techStack',
                  label: '技术栈',
                  children: user.techStack || '暂无',
                },
                {
                  key: 'interests',
                  label: '兴趣爱好',
                  children: user.interests || '暂无',
                },
                {
                  key: 'github',
                  label: (
                    <Space>
                      <GithubOutlined /> GitHub
                    </Space>
                  ),
                  children: renderLink(
                    user.github,
                    '访问主页',
                    <GithubOutlined />,
                  ),
                },
                {
                  key: 'linkedin',
                  label: (
                    <Space>
                      <LinkedinOutlined /> LinkedIn
                    </Space>
                  ),
                  children: renderLink(
                    user.linkedin,
                    '访问主页',
                    <LinkedinOutlined />,
                  ),
                },
                {
                  key: 'homepage',
                  label: (
                    <Space>
                      <GlobalOutlined /> 个人主页
                    </Space>
                  ),
                  children: renderLink(
                    user.personalHomepage,
                    '访问主页',
                    <GlobalOutlined />,
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        {/* 我的文章 */}
        <Col xs={24} lg={10}>
          <Card
            title={
              <Space>
                <ReadOutlined /> 我的文章
                <Tag color="blue">{myPosts.length}</Tag>
              </Space>
            }
            variant="borderless"
            className="about-card"
          >
            {myPosts.length > 0 ? (
              <List
                itemLayout="horizontal"
                dataSource={myPosts.slice(0, 6)}
                renderItem={(post) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          shape="square"
                          style={{ backgroundColor: '#e6f4ff', color: '#1677ff' }}
                          icon={<ReadOutlined />}
                        />
                      }
                      title={
                        <Link to={`/post/${post.id}`} className="about-post-link">
                          {post.title}
                        </Link>
                      }
                      description={
                        <Space size={8} wrap>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {formatDate(post.date)}
                          </Text>
                          <Tag color="blue" style={{ marginInlineEnd: 0 }}>
                            {post.category}
                          </Tag>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="你还没有发布过文章"
              >
                <Link to="/write">
                  <Button type="primary" icon={<EditOutlined />}>
                    去写第一篇
                  </Button>
                </Link>
              </Empty>
            )}

            {myPosts.length > 6 && (
              <>
                <Divider />
                <Link to="/archive">
                  <Button block>在归档中查看全部</Button>
                </Link>
              </>
            )}
          </Card>
        </Col>
      </Row>

      {/* 编辑资料弹窗 */}
      <Modal
        title="编辑个人资料"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="保存"
        cancelText="取消"
        width={640}
        afterOpenChange={handleModalOpenChange}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          className="profile-form"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="昵称"
                name="nickname"
                rules={[
                  { required: true, message: '请输入昵称' },
                  { max: 20, message: '昵称最多 20 个字符' },
                ]}
              >
                <Input prefix={<UserOutlined />} placeholder="展示在页面上的名字" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="邮箱"
                name="email"
                rules={[{ type: 'email', message: '邮箱格式不正确' }]}
              >
                <Input prefix={<MailOutlined />} placeholder="选填" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="头像地址" name="avatar">
            <Input placeholder="填写图片 URL，留空则显示昵称首字" />
          </Form.Item>

          <Form.Item label="一句话介绍" name="intro">
            <Input placeholder="例如：热爱前端与写作" maxLength={50} showCount />
          </Form.Item>

          <Form.Item label="个人简介" name="details">
            <TextArea rows={3} placeholder="介绍一下自己吧" maxLength={200} showCount />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label="技术栈" name="techStack">
                <Input placeholder="例如：React / JavaScript" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="兴趣爱好" name="interests">
                <Input placeholder="例如：读书、骑行" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item label="GitHub" name="github">
                <Input placeholder="https://github.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item label="LinkedIn" name="linkedin">
                <Input placeholder="https://www.linkedin.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item label="个人主页" name="personalHomepage">
                <Input placeholder="https://..." />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}
