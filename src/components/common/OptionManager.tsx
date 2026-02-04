import React from 'react';
import { Form, Input, InputNumber, Button, Table } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const OptionManager: React.FC = () => {
    return (
        <Form.List name="options">
            {(fields, { add, remove }) => {
                const columns = [
                    {
                        title: '옵션명',
                        dataIndex: 'name',
                        key: 'name',
                        render: (_: any, field: any) => (
                            <Form.Item
                                {...field}
                                name={[field.name, 'name']}
                                fieldKey={[field.fieldKey, 'name']}
                                rules={[{ required: true, message: '옵션명을 입력하세요' }]}
                                noStyle
                            >
                                <Input placeholder="옵션명 (예: Red, XL)" />
                            </Form.Item>
                        ),
                    },
                    {
                        title: '추가 금액',
                        dataIndex: 'extraPrice',
                        key: 'extraPrice',
                        render: (_: any, field: any) => (
                            <Form.Item
                                {...field}
                                name={[field.name, 'extraPrice']}
                                fieldKey={[field.fieldKey, 'extraPrice']}
                                initialValue={0}
                                noStyle
                            >
                                <InputNumber formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} parser={value => value!.replace(/\$\s?|(,*)/g, '')} style={{ width: '100%' }} />
                            </Form.Item>
                        ),
                    },
                    {
                        title: '재고 수량',
                        dataIndex: 'stockQuantity',
                        key: 'stockQuantity',
                        render: (_: any, field: any) => (
                            <Form.Item
                                {...field}
                                name={[field.name, 'stockQuantity']}
                                fieldKey={[field.fieldKey, 'stockQuantity']}
                                initialValue={0}
                                noStyle
                            >
                                <InputNumber style={{ width: '100%' }} />
                            </Form.Item>
                        ),
                    },
                    {
                        title: '삭제',
                        key: 'action',
                        render: (_: any, field: any) => (
                            <MinusCircleOutlined
                                className="dynamic-delete-button"
                                onClick={() => remove(field.name)}
                            />
                        ),
                        width: 60,
                        align: 'center' as const,
                    },
                ];

                return (
                    <div>
                        <Table
                            dataSource={fields}
                            columns={columns}
                            pagination={false}
                            rowKey="key"
                            footer={() => (
                                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                    옵션 추가
                                </Button>
                            )}
                        />
                    </div>
                );
            }}
        </Form.List>
    );
};

export default OptionManager;
