import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Tag } from 'antd';
import { PlusOutlined, EditOutlined, SettingOutlined, DeleteOutlined } from '@ant-design/icons';
import type { 
  AuthGroup
} from '@/services/admin/manager/authGroupService';
import { 
  getAuthGroups, 
  createAuthGroup, 
  updateAuthGroup, 
  deleteAuthGroup
} from '@/services/admin/manager/authGroupService';
import PermissionSettingModal from '@/pages/admin/manager/PermissionSettingModal';

const AuthGroupListPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AuthGroup[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<AuthGroup | null>(null);
  const [form] = Form.useForm();

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const groups = await getAuthGroups();
      setData(groups);
    } catch (error) {
      message.error('권한 그룹 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreate = () => {
    setSelectedGroup(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record: AuthGroup) => {
    setSelectedGroup(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = (seq: number) => {
    Modal.confirm({
      title: '삭제 확인',
      content: '이 권한 그룹을 삭제하시겠습니까?',
      onOk: async () => {
        try {
          await deleteAuthGroup(seq);
          message.success('권한 그룹이 삭제되었습니다.');
          fetchGroups();
        } catch (error) {
          message.error('삭제 중 오류가 발생했습니다.');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (selectedGroup) {
        await updateAuthGroup({ ...values, authGroupSeq: selectedGroup.authGroupSeq });
        message.success('권한 그룹이 수정되었습니다.');
      } else {
        await createAuthGroup(values);
        message.success('권한 그룹이 등록되었습니다.');
      }
      setIsModalOpen(false);
      fetchGroups();
    } catch (error) {
      // Validation error
    }
  };

  const openPermissionModal = (record: AuthGroup) => {
    setSelectedGroup(record);
    setIsPermissionModalOpen(true);
  };

  const columns = [
    { title: 'SEQ', dataIndex: 'authGroupSeq', key: 'authGroupSeq', width: 80 },
    { title: '권한그룹명', dataIndex: 'authGroupName', key: 'authGroupName' },
    { 
      title: '사용여부', 
      dataIndex: 'useYn', 
      key: 'useYn',
      render: (useYn: string) => (
        <Tag color={useYn === 'Y' ? 'blue' : 'gray'}>{useYn === 'Y' ? '사용' : '미사용'}</Tag>
      )
    },
    { title: '생성일자', dataIndex: 'createdAt', key: 'createdAt', render: (date: string) => date?.substring(0, 10) },
    {
      title: '관리',
      key: 'action',
      render: (_: any, record: AuthGroup) => (
        <Space size="middle">
          <Button icon={<SettingOutlined />} onClick={() => openPermissionModal(record)}>권한 설정</Button>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)}>수정</Button>
          <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.authGroupSeq)}>삭제</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>권한 관리</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          권한 등록
        </Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="authGroupSeq" 
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={selectedGroup ? '권한 수정' : '권한 등록'}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => setIsModalOpen(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="authGroupName"
            label="권한그룹명"
            rules={[{ required: true, message: '권한그룹명을 입력해주세요.' }]}
          >
            <Input placeholder="권한그룹명을 입력하세요" />
          </Form.Item>
          <Form.Item
            name="useYn"
            label="사용여부"
            initialValue="Y"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="Y">사용</Select.Option>
              <Select.Option value="N">미사용</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {selectedGroup && (
        <PermissionSettingModal
          visible={isPermissionModalOpen}
          authGroup={selectedGroup}
          onClose={() => setIsPermissionModalOpen(false)}
        />
      )}
    </div>
  );
};

export default AuthGroupListPage;
