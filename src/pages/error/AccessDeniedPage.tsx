import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

const AccessDeniedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#f0f2f5'
    }}>
      <Result
        status="403"
        title="403"
        subTitle="죄송합니다. 이 페이지에 접근할 수 있는 권한이 없습니다."
        extra={
          <Button type="primary" onClick={() => navigate('/admin/dashboard')}>
            대시보드로 돌아가기
          </Button>
        }
      />
    </div>
  );
};

export default AccessDeniedPage;
