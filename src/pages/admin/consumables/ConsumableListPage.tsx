import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, Select, message, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getConsumables, createConsumable, updateConsumable, deleteConsumable, type Consumable } from '../../../services/consumableService';
import CommonTable from '../../../components/common/CommonTable';
import TableActionButtons from '../../../components/common/TableActionButtons';
import SearchFilterBar from '../../../components/common/SearchFilterBar';

const { Option } = Select;

const ConsumableListPage: React.FC = () => {
    const queryClient = useQueryClient();
    
    // UI States
    const [inputKeyword, setInputKeyword] = useState('');
    const [queryKeyword, setQueryKeyword] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingConsumable, setEditingConsumable] = useState<Consumable | null>(null);
    const [form] = Form.useForm();
    
    // Pagination
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    // Query
    const { data: consumableData, isLoading } = useQuery({
        queryKey: ['consumables', queryKeyword],
        queryFn: getConsumables,
        select: (res) => {
            const list = res.data || [];
            // 클라이언트 사이드 필터링
            const filtered = queryKeyword
                ? list.filter((c: Consumable) =>
                      c.consumableName.includes(queryKeyword) ||
                      c.consumableCode.includes(queryKeyword)
                  )
                : list;
            return {
                list: filtered,
                totalCount: filtered.length
            };
        }
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: (data: Consumable) => createConsumable(data),
        onSuccess: () => {
            message.success('소모품이 생성되었습니다.');
            closeModal();
            queryClient.invalidateQueries({ queryKey: ['consumables'] });
        },
        onError: () => {
            message.error('소모품 생성에 실패했습니다.');
        }
    });

    const updateMutation = useMutation({
        mutationFn: (data: Consumable) => updateConsumable(data.consumableId!, data),
        onSuccess: () => {
            message.success('소모품이 수정되었습니다.');
            closeModal();
            queryClient.invalidateQueries({ queryKey: ['consumables'] });
        },
        onError: () => {
            message.error('소모품 수정에 실패했습니다.');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteConsumable(id),
        onSuccess: () => {
            message.success('소모품이 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['consumables'] });
        },
        onError: () => {
            message.error('소모품 삭제에 실패했습니다.');
        }
    });

    // Handlers
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingConsumable(null);
        form.resetFields();
    };

    const handleEdit = (record: Consumable) => {
        setEditingConsumable(record);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
    };

    const handleReset = () => {
        setInputKeyword('');
        setQueryKeyword('');
        setCurrentPage(1);
    };

    const onFinish = (values: any) => {
        if (editingConsumable) {
            updateMutation.mutate({ ...editingConsumable, ...values });
        } else {
            createMutation.mutate(values);
        }
    };

    // Table Columns
    const columns: ColumnsType<Consumable> = [
        {
            title: '소모품 코드',
            dataIndex: 'consumableCode',
            key: 'consumableCode',
            width: 150,
        },
        {
            title: '소모품명',
            dataIndex: 'consumableName',
            key: 'consumableName',
        },
        {
            title: '단위',
            dataIndex: 'unit',
            key: 'unit',
            width: 80,
        },
        {
            title: '기본 소모품',
            dataIndex: 'isDefault',
            key: 'isDefault',
            width: 120,
            render: (val) => (
                <Tag color={val === 'Y' ? 'blue' : 'default'}>
                    {val === 'Y' ? '기본' : '매핑 필요'}
                </Tag>
            )
        },
        {
            title: '사용 여부',
            dataIndex: 'useYn',
            key: 'useYn',
            width: 100,
            render: (val) => <Tag color={val === 'Y' ? 'green' : 'red'}>{val}</Tag>
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => handleEdit(record)}
                    onDelete={() => deleteMutation.mutate(record.consumableId!)}
                    deleteTitle="소모품 삭제"
                />
            )
        }
    ];

    return (
        <Card 
            title="소모품 관리" 
            extra={
                <Button 
                    type="primary" 
                    icon={<PlusOutlined />} 
                    onClick={() => setIsModalOpen(true)}
                >
                    소모품 등록
                </Button>
            }
        >
            <SearchFilterBar 
                onSearch={handleSearch} 
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Input 
                    placeholder="소모품명/코드 검색" 
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }} 
                    allowClear
                />
            </SearchFilterBar>
            
            <CommonTable 
                columns={columns} 
                dataSource={consumableData?.list || []} 
                rowKey="consumableId"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={consumableData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            <Modal
                title={editingConsumable ? "소모품 수정" : "소모품 등록"}
                open={isModalOpen}
                onCancel={closeModal}
                footer={null}
                width={500}
            >
                <Form 
                    form={form} 
                    layout="vertical" 
                    onFinish={onFinish} 
                    initialValues={{ useYn: 'Y', isDefault: 'N', unit: '개' }}
                >
                    <Form.Item 
                        name="consumableCode" 
                        label="소모품 코드" 
                        rules={[{ required: true, message: '소모품 코드를 입력하세요' }]}
                    >
                        <Input 
                            disabled={!!editingConsumable} 
                            placeholder="예: TISSUE" 
                        />
                    </Form.Item>
                    
                    <Form.Item 
                        name="consumableName" 
                        label="소모품명" 
                        rules={[{ required: true, message: '소모품명을 입력하세요' }]}
                    >
                        <Input placeholder="예: 휴지" />
                    </Form.Item>
                    
                    <Form.Item 
                        name="unit" 
                        label="단위"
                        rules={[{ required: true, message: '단위를 입력하세요' }]}
                    >
                        <Input placeholder="예: 개, L, 박스" />
                    </Form.Item>
                    
                    <Form.Item 
                        name="isDefault" 
                        label="기본 소모품 여부"
                        tooltip="기본 소모품은 매핑 없이도 모든 시설에서 사용 가능합니다"
                    >
                        <Select>
                            <Option value="Y">기본 소모품 (항상 표시)</Option>
                            <Option value="N">매핑 필요 (특정 시설만)</Option>
                        </Select>
                    </Form.Item>
                    
                    <Form.Item name="useYn" label="사용 여부">
                        <Select>
                            <Option value="Y">사용 (Y)</Option>
                            <Option value="N">미사용 (N)</Option>
                        </Select>
                    </Form.Item>
                    
                    <Button 
                        type="primary" 
                        htmlType="submit" 
                        block 
                        loading={createMutation.isPending || updateMutation.isPending}
                    >
                        {editingConsumable ? '수정' : '등록'}
                    </Button>
                </Form>
            </Modal>
        </Card>
    );
};

export default ConsumableListPage;
