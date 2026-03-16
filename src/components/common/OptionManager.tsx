import React, { useState } from 'react';
import { Form, Input, InputNumber, Button, Table, Space, Card, Tag, message } from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

const OptionManager: React.FC = () => {
    const form = Form.useFormInstance();

    // 동적 생성기 상태 관리 (최대 3뎁스)
    const [titles, setTitles] = useState<string[]>(['']);
    const [values, setValues] = useState<string[]>(['']);

    const handleAddDepth = () => {
        if (titles.length < 3) {
            setTitles([...titles, '']);
            setValues([...values, '']);
        }
    };

    const handleGenerate = () => {
        // 타이틀과 값이 빈 칸이 아닌 유효한 Depth만 필터링
        const validDepths = titles.map((t, i) => ({
            title: t.trim(),
            names: values[i].split(',').map(v => v.trim()).filter(v => v)
        })).filter(d => d.title && d.names.length > 0);

        if (validDepths.length === 0) {
            message.warning('최소 1개 이상의 유효한 옵션분류와 값을 입력해 주세요.');
            return;
        }

        // 조합 (Cartesian Product)
        let combinations: any[][] = [[]];
        for (const depth of validDepths) {
            const nextCombinations: any[][] = [];
            for (const comb of combinations) {
                for (const item of depth.names) {
                    nextCombinations.push([...comb, { title: depth.title, name: item }]);
                }
            }
            combinations = nextCombinations;
        }

        // 폼 데이터에 삽입
        const currentOptions = form.getFieldValue('options') || [];
        const newOptions = combinations.map(comb => {
            const opt: any = { extraPrice: 0, stockQuantity: 0 };
            comb.forEach((c, idx) => {
                opt[`title${idx + 1}`] = c.title;
                opt[`name${idx + 1}`] = c.name;
            });
            return opt;
        });

        form.setFieldsValue({ options: [...currentOptions, ...newOptions] });
    };

    return (
        <div>
            {/* 옵션 조합 생성기 */}
            <Card title="옵션 목록 자동 생성기" size="small" style={{ marginBottom: 16 }}>
                {titles.map((title, i) => (
                    <Space key={`opt-gen-${i}`} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                        <Input
                            placeholder={`옵션명 (예: 색상)`}
                            value={title}
                            onChange={(e) => {
                                const newT = [...titles];
                                newT[i] = e.target.value;
                                setTitles(newT);
                            }}
                            style={{ width: 120 }}
                        />
                        <Input
                            placeholder={`옵션값 (콤마로 구분, 예: Red, Blue)`}
                            value={values[i]}
                            onChange={(e) => {
                                const newV = [...values];
                                newV[i] = e.target.value;
                                setValues(newV);
                            }}
                            style={{ width: 300 }}
                        />
                        {i === titles.length - 1 && titles.length < 3 && (
                            <Button type="dashed" onClick={handleAddDepth} icon={<PlusOutlined />} />
                        )}
                    </Space>
                ))}
                <div style={{ marginTop: 8 }}>
                    <Button type="primary" onClick={handleGenerate}>입력한 조합으로 옵션 리스트 생성</Button>
                    <Tag color="volcano" style={{ marginLeft: 8 }}>옵션 생성기 사용 시 기존 수기 목록 아래에 덧붙여집니다.</Tag>
                </div>
            </Card>

            <Form.List name="options">
                {(fields, { add, remove }) => {
                    const columns = [
                        {
                            title: '옵션분류1',
                            key: 'title1',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`title1-${key}`} {...restField} name={[name, 'title1']} noStyle>
                                    <Input placeholder="분류1" style={{ width: 80 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '옵션값1',
                            key: 'name1',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`name1-${key}`} {...restField} name={[name, 'name1']} noStyle>
                                    <Input placeholder="값1" style={{ width: 100 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '옵션분류2',
                            key: 'title2',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`title2-${key}`} {...restField} name={[name, 'title2']} noStyle>
                                    <Input placeholder="분류2" style={{ width: 80 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '옵션값2',
                            key: 'name2',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`name2-${key}`} {...restField} name={[name, 'name2']} noStyle>
                                    <Input placeholder="값2" style={{ width: 100 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '옵션분류3',
                            key: 'title3',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`title3-${key}`} {...restField} name={[name, 'title3']} noStyle>
                                    <Input placeholder="분류3" style={{ width: 80 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '옵션값3',
                            key: 'name3',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`name3-${key}`} {...restField} name={[name, 'name3']} noStyle>
                                    <Input placeholder="값3" style={{ width: 100 }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '추가 금액',
                            key: 'extraPrice',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`price-${key}`} {...restField} name={[name, 'extraPrice']} initialValue={0} noStyle>
                                    <InputNumber style={{ width: '100%' }} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '재고',
                            key: 'stockQuantity',
                            render: (_: any, { key, name, ...restField }: any) => (
                                <Form.Item key={`stock-${key}`} {...restField} name={[name, 'stockQuantity']} initialValue={0} noStyle>
                                    <InputNumber style={{ width: 60 }} disabled={true} />
                                </Form.Item>
                            ),
                        },
                        {
                            title: '관리',
                            key: 'action',
                            render: (_: any, { key, name, ...restField }: any) => {
                                return (
                                    <Space>
                                        {/* 백엔드로 넘길 옵션 고유 ID 유지 (기존 옵션인 경우) */}
                                        <Form.Item key={`optid-${key}`} {...restField} name={[name, 'optionId']} noStyle>
                                            <Input type="hidden" />
                                        </Form.Item>
                                        <Button size="small" danger icon={<MinusCircleOutlined />} onClick={() => remove(name)} />
                                    </Space>
                                );
                            },
                        },
                    ];

                    return (
                        <div>
                            <Table
                                dataSource={fields}
                                columns={columns}
                                pagination={false}
                                rowKey="key"
                                size="small"
                                scroll={{ x: 800 }}
                                footer={() => (
                                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                        수동 단일 옵션 추가
                                    </Button>
                                )}
                            />
                        </div>
                    );
                }}
            </Form.List>
        </div>
    );
};

export default OptionManager;
