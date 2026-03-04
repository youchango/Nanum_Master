import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, App } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import apiClient from '@/services/apiClient';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      // API call
      const response = await apiClient.post('/admin/auth/login', {
        id: values.loginId,
        password: values.password
      });
      const { accessToken, manager } = response.data; // ManagerDTO.LoginResponse structure

      // Mock Login (Removed)
      // await new Promise(resolve => setTimeout(resolve, 1000));
      // ...

      // Store manager info instead of memberInfo
      login(accessToken, manager);
      message.success('로그인 성공');

      // Redirect based on manager type
      if (manager.type === 'MASTER' || manager.type === 'ADMIN' || manager.type === 'SCM') {
        navigate('/admin/dashboard');
      } else {
        message.error('접근 권한이 없습니다.');
        navigate('/');
      }

    } catch (error) {
      message.error('로그인 실패: 아이디 또는 비밀번호를 확인하세요');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#f0f2f5'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ color: '#1890ff' }}>NANUM</Title>
          <Text type="secondary">쇼핑몰 관리자</Text>
        </div>

        <Form
          name="login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="loginId"
            rules={[{ required: true, message: '아이디를 입력해주세요.' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="아이디" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '비밀번호를 입력해주세요.' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="비밀번호" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              로그인
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center' }}>
            <Button type="link" onClick={() => navigate('/signup/scm')}>
              SCM 파트너 회원가입
            </Button>
            {/* <Button type="link" onClick={() => navigate('/join')}>
              회원가입
            </Button> */}
            <Button type="link">
              비밀번호 찾기
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
