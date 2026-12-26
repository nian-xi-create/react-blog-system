/**
 * 登录 / 注册页面（阶段二）
 * ------------------------------------------------------------
 * 使用 Ant Design Form 完成表单与校验，登录成功后写入 Context
 * 和 localStorage；若来自路由守卫，会跳回原本想访问的页面。
 */
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  App as AntApp,
  Button,
  Card,
  Form,
  Input,
  Result,
  Space,
  Tabs,
  Typography,
} from 'antd';
import {
  LockOutlined,
  MailOutlined,
  SmileOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import './index.css';

const { Title, Text } = Typography;

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, register } = useAuth();
  const { message } = AntApp.useApp();

  // 从页眉“注册”按钮进入时，直接打开注册标签
  const [activeTab, setActiveTab] = useState(
    location.state?.tab === 'register' ? 'register' : 'login',
  );

  // 已经登录时不重复展示表单
  if (user) {
    return (
      <div className="auth-page">
        <Result
          status="success"
          title={`你已登录：${user.nickname || user.username}`}
          subTitle="可以直接去写文章，或者回到首页继续浏览。"
          extra={
            <Space wrap>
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

  /** 登录提交 */
  const handleLogin = (values) => {
    const result = login(values.username, values.password);
    if (!result.ok) {
      message.error(result.message);
      return;
    }

    message.success(`欢迎回来，${result.user.nickname || result.user.username}`);
    const from = location.state?.from;
    const target = from ? `${from.pathname}${from.search || ''}` : '/';
    navigate(target, { replace: true });
  };

  /** 注册提交：会先请求 mockAPI，成功后再自动登录 */
  const handleRegister = async (values) => {
    const result = await register(values);
    if (!result.ok) {
      message.error(result.message);
      return;
    }

    message.success(result.offline ? result.message : '注册成功，已自动登录');
    navigate('/', { replace: true });
  };

  const loginForm = (
    <Form
      name="login"
      layout="vertical"
      size="large"
      onFinish={handleLogin}
      autoComplete="off"
    >
      <Form.Item
        label="用户名"
        name="username"
        rules={[{ required: true, message: '请输入用户名' }]}
      >
        <Input
          prefix={<UserOutlined />}
          placeholder="请输入用户名"
          allowClear
        />
      </Form.Item>

      <Form.Item
        label="密码"
        name="password"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码至少 6 位' },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="请输入密码"
        />
      </Form.Item>

      <Form.Item style={{ marginBottom: 12 }}>
        <Button type="primary" htmlType="submit" block>
          登 录
        </Button>
      </Form.Item>

      <Text type="secondary" className="auth-switch-tip">
        还没有账号？
        <Button type="link" onClick={() => setActiveTab('register')}>
          立即注册
        </Button>
      </Text>
    </Form>
  );

  const registerForm = (
    <Form
      name="register"
      layout="vertical"
      size="large"
      onFinish={handleRegister}
      autoComplete="off"
    >
      <Form.Item
        label="用户名"
        name="username"
        rules={[
          { required: true, message: '请输入用户名' },
          { min: 3, max: 16, message: '用户名长度为 3-16 个字符' },
          {
            pattern: /^[a-zA-Z0-9_]+$/,
            message: '只能包含字母、数字和下划线',
          },
        ]}
      >
        <Input prefix={<UserOutlined />} placeholder="登录时使用，3-16 位" />
      </Form.Item>

      <Form.Item
        label="昵称"
        name="nickname"
        rules={[
          { required: true, message: '请输入昵称' },
          { max: 20, message: '昵称最多 20 个字符' },
        ]}
      >
        <Input prefix={<SmileOutlined />} placeholder="页面上展示的名字" />
      </Form.Item>

      <Form.Item
        label="邮箱"
        name="email"
        rules={[{ type: 'email', message: '邮箱格式不正确' }]}
      >
        <Input prefix={<MailOutlined />} placeholder="选填，用于展示在个人主页" />
      </Form.Item>

      <Form.Item
        label="密码"
        name="password"
        rules={[
          { required: true, message: '请输入密码' },
          { min: 6, message: '密码至少 6 位' },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="至少 6 位" />
      </Form.Item>

      <Form.Item
        label="确认密码"
        name="confirm"
        dependencies={['password']}
        rules={[
          { required: true, message: '请再次输入密码' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('两次输入的密码不一致'));
            },
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="再次输入密码" />
      </Form.Item>

      <Form.Item style={{ marginBottom: 12 }}>
        <Button type="primary" htmlType="submit" block>
          注 册
        </Button>
      </Form.Item>

      <Text type="secondary" className="auth-switch-tip">
        已有账号？
        <Button type="link" onClick={() => setActiveTab('login')}>
          去登录
        </Button>
      </Text>
    </Form>
  );

  return (
    <div className="auth-page">
      <Card className="auth-card" variant="borderless">
        <div className="auth-brand">
          <span className="auth-logo">B</span>
          <Title level={2} style={{ margin: 0 }}>
            My Blog
          </Title>
          <Text type="secondary">登录后即可发布文章、查看归档</Text>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          items={[
            { key: 'login', label: '登录', children: loginForm },
            { key: 'register', label: '注册', children: registerForm },
          ]}
        />

        <Alert
          className="demo-account"
          type="info"
          showIcon
          message="演示账号"
          description={
            <div>
              <div>管理员：admin / admin123</div>
              <div>普通用户：pigStar / 123456</div>
              <div>普通用户：xiaotian / 123456</div>
            </div>
          }
        />
      </Card>
    </div>
  );
}
