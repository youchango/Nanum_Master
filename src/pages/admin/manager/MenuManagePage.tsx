import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Tag, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { MenuInfo } from '@/services/admin/manager/menuService';
import { getMenus, createMenu, updateMenu, deleteMenu } from '@/services/admin/manager/menuService';

const MenuManagePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MenuInfo[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<MenuInfo | null>(null);
  const [parentMenu, setParentMenu] = useState<MenuInfo | null>(null);
  const [form] = Form.useForm();

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const menus = await getMenus();
      setData(menus);
    } catch (error) {
      message.error('메뉴 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleCreateRoot = () => {
    setSelectedMenu(null);
    setParentMenu(null);
    form.resetFields();
    form.setFieldsValue({ displayYn: 'Y', displayOrder: 1, parentMenuSeq: null });
    setIsModalOpen(true);
  };

  const handleCreateSub = (parent: MenuInfo) => {
    setSelectedMenu(null);
    setParentMenu(parent);
    form.resetFields();
    form.setFieldsValue({ displayYn: 'Y', displayOrder: 1, parentMenuSeq: parent.menuSeq });
    setIsModalOpen(true);
  };

  const handleEdit = (record: MenuInfo) => {
    setSelectedMenu(record);
    setParentMenu(null); // 수정할 때는 부모 변경 불가 정책
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = (seq: number) => {
    Modal.confirm({
      title: '삭제 확인',
      content: '이 메뉴를 삭제하시겠습니까? (Soft Delete)',
      onOk: async () => {
        try {
          await deleteMenu(seq);
          message.success('메뉴가 삭제되었습니다.');
          fetchMenus();
        } catch (error) {
          message.error('삭제 중 오류가 발생했습니다.');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (selectedMenu) {
        await updateMenu({ ...values, menuSeq: selectedMenu.menuSeq, parentMenuSeq: selectedMenu.parentMenuSeq });
        message.success('메뉴가 수정되었습니다.');
      } else {
        await createMenu(values);
        message.success('메뉴가 등록되었습니다.');
      }
      setIsModalOpen(false);
      fetchMenus();
    } catch (error) {
      // Validation error
    }
  };

  const columns = [
    { title: '메뉴명', dataIndex: 'menuName', key: 'menuName' },
    { title: 'URL', dataIndex: 'menuUrl', key: 'menuUrl' },
    { title: '순서', dataIndex: 'displayOrder', key: 'displayOrder', width: 80 },
    { 
      title: '노출', 
      dataIndex: 'displayYn', 
      key: 'displayYn',
      width: 80,
      render: (yn: string) => <Tag color={yn === 'Y' ? 'blue' : 'orange'}>{yn}</Tag>
    },
    {
      title: '관리',
      key: 'action',
      width: 300,
      render: (_: any, record: MenuInfo) => (
        <Space size="small">
          <Button size="small" icon={<PlusOutlined />} onClick={() => handleCreateSub(record)}>하위 추가</Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>수정</Button>
          <Button size="small" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.menuSeq)}>삭제</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>메뉴 관리</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateRoot}>
          1차 메뉴 추가
        </Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="menuSeq" 
        loading={loading}
        pagination={false}
        expandable={{ defaultExpandAllRows: true }}
      />

      <Modal
        title={selectedMenu ? '메뉴 수정' : (parentMenu ? `[${parentMenu.menuName}] 하위 메뉴 등록` : '1차 메뉴 등록')}
        open={isModalOpen}
        onOk={handleModalOk}
        onCancel={() => setIsModalOpen(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item name="parentMenuSeq" hidden><Input /></Form.Item>
          
          <Form.Item
            name="menuName"
            label="메뉴명"
            rules={[{ required: true, message: '메뉴명을 입력해주세요.' }]}
          >
            <Input placeholder="메뉴명을 입력하세요" />
          </Form.Item>
          <Form.Item
            name="menuUrl"
            label="메뉴 URL"
          >
            <Input placeholder="/admin/..." />
          </Form.Item>
          <Form.Item
            name="displayOrder"
            label="표시 순서"
            rules={[{ required: true }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="displayYn"
            label="노출여부"
            initialValue="Y"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="Y">노출</Select.Option>
              <Select.Option value="N">미노출</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="menuParameter"
            label="파라미터"
          >
            <Input placeholder="key=value&..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MenuManagePage;
