import React from 'react';
import { Typography, Divider, Space } from 'antd';

const { Title } = Typography;

interface PageHeaderProps {
    title: string;
    subTitle?: string;
    extra?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subTitle, extra }) => {
    return (
        <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title level={2} style={{ margin: 0 }}>
                    {title}
                    {subTitle && <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#888', marginLeft: '12px' }}>{subTitle}</span>}
                </Title>
                {extra && <Space>{extra}</Space>}
            </div>
            <Divider style={{ margin: '16px 0 24px' }} />
        </div>
    );
};

export default PageHeader;
