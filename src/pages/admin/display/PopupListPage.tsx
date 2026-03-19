import React, { useState, useEffect } from 'react';
import { App, Card, Button, Input, Modal, Form, Select, Upload, Image, InputNumber, DatePicker, Switch, Space, Tag, Typography, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { UploadOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { popupService, type PopupDTO } from '@/services/admin/display/popupService';
import dayjs from 'dayjs';
import TableActionButtons from '@/components/common/TableActionButtons';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import SiteTab from '@/components/common/SiteTab';
import { useAuthStore } from '@/store/useAuthStore';
import { shopService } from '@/services/admin/shop/shopService';
import type { ShopDTO } from '@/services/admin/shop/shopService';

const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

const PopupListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;
    const { member } = useAuthStore();
    const { message } = App.useApp(); // 정적 message 대신 동적 테마 컨텍스트 지원

    // 샵 목록 (activeTab의 shopName 조회에 사용)
    const [shopList, setShopList] = useState<ShopDTO[]>([]);
    const [activeTab, setActiveTab] = useState<string>(''); // 사이트 탭 상태

    useEffect(() => {
        const load = async () => {
            try {
                const res = await shopService.getList();
                const list = res.data?.data?.data || res.data?.data || res.data;
                if (Array.isArray(list)) setShopList(list);
            } catch {}
        };
        load();
    }, []);

    const [inputDateRange, setInputDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [inputUseYn, setInputUseYn] = useState<string>('ALL');
    const [inputType, setInputType] = useState<string>('title');
    const [inputKeyword, setInputKeyword] = useState<string>('');

    // Query States
    const [queryDateRange, setQueryDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
    const [queryUseYn, setQueryUseYn] = useState<string>('ALL');
    const [queryType, setQueryType] = useState<string>('title');
    const [queryKeyword, setQueryKeyword] = useState<string>('');

    const [pageSize, setPageSize] = useState<number>(20);
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Create Mode
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [fileList, setFileList] = useState<any[]>([]);

    // Edit Mode
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm] = Form.useForm();
    const [editFileList, setEditFileList] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingImageUrl, setEditingImageUrl] = useState<string | null>(null); // 수정 시 기존 이미지 URL

    const { data: popupData, isLoading } = useQuery({
        queryKey: ['popupList', currentPage, pageSize, queryDateRange, queryUseYn, queryType, queryKeyword, activeTab],
        queryFn: () => popupService.getList({
            page: currentPage,
            size: pageSize,
            searchStartDate: queryDateRange?.[0] ? queryDateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryDateRange?.[1] ? queryDateRange[1].format('YYYY-MM-DD') : undefined,
            searchUseYn: queryUseYn,
            searchType: queryType,
            searchKeyword: queryKeyword,
            siteCd: activeTab || undefined // 사이트 탭 필터뿼
        }),
        select: (res: any) => {
            // 백엔드가 List<PopupDTO.Response>를 직접 배열로 반환함
            const rawData = res.data.data;
            const list = Array.isArray(rawData) ? rawData : (rawData?.popupList || []);
            return { popupList: list, totalCount: list.length };
        }
    });

    const onSearch = () => {
        setCurrentPage(1);
        setQueryDateRange(inputDateRange);
        setQueryUseYn(inputUseYn);
        setQueryType(inputType);
        setQueryKeyword(inputKeyword);
    };

    const onReset = () => {
        setInputDateRange(null);
        setInputUseYn('ALL');
        setInputType('title');
        setInputKeyword('');

        setQueryDateRange(null);
        setQueryUseYn('ALL');
        setQueryType('title');
        setQueryKeyword('');

        setCurrentPage(1);
    };

    // Create Mutation
    const createMutation = useMutation({
        mutationFn: (formData: FormData) => popupService.create(formData),
        onSuccess: () => {
            message.success('팝업이 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            setFileList([]);
            queryClient.invalidateQueries({ queryKey: ['popupList'] });
        },
        onError: () => message.error('등록 실패')
    });

    // Update Mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: FormData }) => popupService.update(id, formData),
        onSuccess: () => {
            message.success('팝업이 수정되었습니다.');
            setIsEditModalOpen(false);
            editForm.resetFields();
            setEditFileList([]);
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ['popupList'] });
        },
        onError: () => message.error('수정 실패')
    });

    // Delete Mutation
    const deleteMutation = useMutation({
        mutationFn: (id: number) => popupService.delete(id),
        onSuccess: () => {
            message.success('삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['popupList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    const handleCreate = (values: any) => {
        // siteCd 결정: ADMIN은 member.siteCd, MASTER/SCM은 선택된 탭
        const siteCd = member?.type === 'ADMIN' ? member.siteCd : activeTab;

        const formData = new FormData();
        formData.append('title', values.title);
        if (siteCd) formData.append('siteCd', siteCd); // 사이트 코드 추가
        formData.append('width', values.width.toString());
        formData.append('height', values.height.toString());
        formData.append('posX', values.posX.toString());
        formData.append('posY', values.posY.toString());
        formData.append('closeType', values.closeType);
        formData.append('deviceType', 'ALL');
        formData.append('useYn', values.useYn ? 'Y' : 'N');
        formData.append('linkType', 'URL');
        formData.append('linkUrl', values.linkUrl || '');

        if (values.noticePeriod) {
            formData.append('startDatetime', values.noticePeriod[0].format('YYYY-MM-DDTHH:mm'));
            formData.append('endDatetime', values.noticePeriod[1].format('YYYY-MM-DDTHH:mm'));
        }

        if (fileList.length > 0) {
            formData.append('imageFile', fileList[0].originFileObj);
        } else if (values.contentHtml) {
            formData.append('contentHtml', values.contentHtml);
        }

        createMutation.mutate(formData);
    };

    const handleUpdate = (values: any) => {
        if (!editingId) return;

        const formData = new FormData();
        formData.append('title', values.title);
        formData.append('width', values.width.toString());
        formData.append('height', values.height.toString());
        formData.append('posX', values.posX.toString());
        formData.append('posY', values.posY.toString());
        formData.append('closeType', values.closeType);
        // formData.append('deviceType', 'ALL'); // Remove per request
        formData.append('useYn', values.useYn ? 'Y' : 'N');
        formData.append('linkType', 'URL');
        formData.append('linkUrl', values.linkUrl || '');

        if (values.noticePeriod) {
            formData.append('startDatetime', values.noticePeriod[0].format('YYYY-MM-DDTHH:mm'));
            formData.append('endDatetime', values.noticePeriod[1].format('YYYY-MM-DDTHH:mm'));
        }

        if (values.siteCd) {
            formData.append('siteCd', values.siteCd);
        }

        if (editFileList.length > 0 && editFileList[0].originFileObj) {
            formData.append('imageFile', editFileList[0].originFileObj);
        } else if (values.contentHtml) {
            formData.append('contentHtml', values.contentHtml);
        }

        updateMutation.mutate({ id: editingId, formData });
    };

    const openEditModal = (record: PopupDTO) => {
        setEditingId(record.id ?? null);
        setEditingImageUrl(record.imageUrl || null); // 기존 이미지 URL 저장
        setEditFileList([]); // 새 파일 목록 초기화
        editForm.setFieldsValue({
            title: record.title,
            width: record.width,
            height: record.height,
            posX: record.posX,
            posY: record.posY,
            closeType: record.closeType,
            useYn: record.useYn === 'Y',
            linkUrl: record.linkUrl,
            contentHtml: record.contentHtml,
            noticePeriod: [dayjs(record.startDatetime), dayjs(record.endDatetime)],
            siteCd: record.siteCd
        });
        setIsEditModalOpen(true);
    };

    const columns: ColumnsType<PopupDTO> = [
        {
            title: 'No',
            key: 'no',
            render: (_, __, index) => (currentPage - 1) * pageSize + index + 1
        },
        {
            title: '제목',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: '기간',
            key: 'period',
            render: (_, record) => (
                <div style={{ fontSize: '13px' }}>
                    {dayjs(record.startDatetime).format('YYYY-MM-DD HH:mm')} ~ <br />
                    {dayjs(record.endDatetime).format('YYYY-MM-DD HH:mm')}
                </div>
            )
        },
        {
            title: '이동구분',
            dataIndex: 'linkType',
            key: 'linkType',
            render: () => 'URL' // Fixed for now as we hardcode URL type
        },
        {
            title: '이동경로',
            dataIndex: 'linkUrl',
            key: 'linkUrl',
            ellipsis: true,
        },
        {
            title: '위치(X,Y)',
            key: 'pos',
            render: (_, record) => `${record.posX}, ${record.posY}`
        },
        {
            title: '이미지',
            key: 'image',
            width: 100,
            render: (_, record) => (
                record.contentImage ? (
                    <Image width={80} src={record.contentImage} />
                ) : <Tag color="orange">HTML</Tag>
            )
        },
        {
            title: '사용유무',
            dataIndex: 'useYn',
            key: 'useYn',
            render: (val) => val === 'Y' ? <span style={{ color: 'blue' }}>사용</span> : <span style={{ color: 'red' }}>미사용</span>
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (val) => val ? dayjs(val).format('YYYY-MM-DD') : '-'
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => openEditModal(record)}
                    onDelete={() => deleteMutation.mutate(record.id)}
                    deleteTitle="팝업 삭제"
                />
            )
        }
    ];

    /**
     * 현재 선택된 사이트 탭의 shopName 반환
     */
    const getActiveShopName = (): string => {
        if (member?.type === 'ADMIN') {
            const shop = shopList.find(s => s.siteCd === member.siteCd);
            return shop?.shopName || member.siteCd || '';
        }
        const shop = shopList.find(s => s.siteCd === activeTab);
        return shop?.shopName || activeTab || '';
    };

    /**
     * 전체보기(activeTab이 빈값)이고 MASTER/SCM이면 등록 불가
     */
    const isCreateDisabled = () => {
        if (member?.type === 'ADMIN') return false;
        return !activeTab;
    };

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>팝업 관리</Title>}
            extra={
                <Tooltip title={isCreateDisabled() ? '사이트 탭에서 특정 사이트를 먼저 선택해주세요.' : undefined}>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setIsModalOpen(true)}
                        disabled={isCreateDisabled()}
                    >
                        팝업 등록
                    </Button>
                </Tooltip>
            }
        >
            <SiteTab
                value={activeTab}
                onChange={(key) => {
                    setActiveTab(key);
                    setCurrentPage(1);
                }}
            />

            <SearchFilterBar
                onSearch={onSearch}
                onReset={onReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <RangePicker
                    value={inputDateRange}
                    onChange={setInputDateRange}
                    placeholder={['시작일', '종료일']}
                />
                <Select value={inputUseYn} onChange={setInputUseYn} style={{ width: 120 }}>
                    <Option value="ALL">전체</Option>
                    <Option value="Y">사용</Option>
                    <Option value="N">미사용</Option>
                </Select>
                <Select
                    value={inputType}
                    onChange={setInputType}
                    style={{ width: 120 }}
                >
                    <Option value="title">제목</Option>
                </Select>
                <Input
                    placeholder="검색어를 입력하세요"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={onSearch}
                    style={{ width: 200 }}
                />
            </SearchFilterBar>

            <CommonTable
                columns={columns}
                dataSource={popupData?.popupList || []}
                rowKey="id"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={popupData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            {/* Create Modal */}
            <Modal
                title={`${getActiveShopName()} 팝업 등록`}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={700}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreate}
                    initialValues={{
                        width: 400,
                        height: 500,
                        posX: 0,
                        posY: 0,
                        closeType: 'DAY',
                        useYn: true
                    }}
                >
                    <Form.Item name="title" label="팝업 제목" rules={[{ required: true, message: '제목을 입력해주세요' }]}>
                        <Input placeholder="관리용 제목을 입력하세요" />
                    </Form.Item>

                    <Space size="large">
                        <Form.Item name="width" label="가로(W)" rules={[{ required: true }]}>
                            <InputNumber min={100} />
                        </Form.Item>
                        <Form.Item name="height" label="세로(H)" rules={[{ required: true }]}>
                            <InputNumber min={100} />
                        </Form.Item>
                        <Form.Item name="posX" label="위치(X)" rules={[{ required: true }]}>
                            <InputNumber min={0} />
                        </Form.Item>
                        <Form.Item name="posY" label="위치(Y)" rules={[{ required: true }]}>
                            <InputNumber min={0} />
                        </Form.Item>
                    </Space>

                    <Form.Item name="noticePeriod" label="노출 기간" rules={[{ required: true, message: '기간을 선택해주세요' }]}>
                        <RangePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} />
                    </Form.Item>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        {/* Device Type Removed */}
                        <Form.Item name="closeType" label="닫기 유형" style={{ flex: 1 }}>
                            <Select>
                                <Option value="DAY">오늘 하루 보지 않기</Option>
                                <Option value="ONCE">한 번만 보기</Option>
                                <Option value="NEVER">다시 보지 않기</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="useYn" label="사용 여부" valuePropName="checked">
                            <Switch />
                        </Form.Item>
                    </div>

                    <Form.Item name="linkUrl" label="클릭 시 이동 URL (선택)">
                        <Input placeholder="https://..." />
                    </Form.Item>

                    <Form.Item label="이미지 첨부 (이미지형일 경우)">
                        <Upload
                            listType="picture"
                            maxCount={1}
                            fileList={fileList}
                            onChange={({ fileList }) => setFileList(fileList)}
                            beforeUpload={() => false}
                        >
                            <Button icon={<UploadOutlined />}>이미지 선택</Button>
                        </Upload>
                    </Form.Item>

                    <Form.Item name="contentHtml" label="HTML 본문 (이미지 없을 경우)">
                        <TextArea rows={4} placeholder="HTML 태그를 직접 입력할 수 있습니다." />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={createMutation.isPending} size="large">
                        등록 완료
                    </Button>
                </Form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                title={`${getActiveShopName()} 팝업 수정`}
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                footer={null}
                width={700}
            >
                <Form
                    form={editForm}
                    layout="vertical"
                    onFinish={handleUpdate}
                >
                    <Form.Item name="siteCd" hidden>
                        <Input />
                    </Form.Item>
                    <Form.Item name="title" label="팝업 제목" rules={[{ required: true, message: '제목을 입력해주세요' }]}>
                        <Input placeholder="관리용 제목을 입력하세요" />
                    </Form.Item>

                    <Space size="large">
                        <Form.Item name="width" label="가로(W)" rules={[{ required: true }]}>
                            <InputNumber min={100} />
                        </Form.Item>
                        <Form.Item name="height" label="세로(H)" rules={[{ required: true }]}>
                            <InputNumber min={100} />
                        </Form.Item>
                        <Form.Item name="posX" label="위치(X)" rules={[{ required: true }]}>
                            <InputNumber min={0} />
                        </Form.Item>
                        <Form.Item name="posY" label="위치(Y)" rules={[{ required: true }]}>
                            <InputNumber min={0} />
                        </Form.Item>
                    </Space>

                    <Form.Item name="noticePeriod" label="노출 기간" rules={[{ required: true, message: '기간을 선택해주세요' }]}>
                        <RangePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} />
                    </Form.Item>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        {/* Device Type Removed */}
                        <Form.Item name="closeType" label="닫기 유형" style={{ flex: 1 }}>
                            <Select>
                                <Option value="DAY">오늘 하루 보지 않기</Option>
                                <Option value="ONCE">한 번만 보기</Option>
                                <Option value="NEVER">다시 보지 않기</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="useYn" label="사용 여부" valuePropName="checked">
                            <Switch />
                        </Form.Item>
                    </div>

                    <Form.Item name="linkUrl" label="클릭 시 이동 URL (선택)">
                        <Input placeholder="https://..." />
                    </Form.Item>

                    <Form.Item label="이미지 변경 (선택)">
                        {/* 기존 이미지 미리보기 */}
                        {editingImageUrl && editFileList.length === 0 && (
                            <div style={{ marginBottom: 8 }}>
                                <p style={{ marginBottom: 4, color: '#666', fontSize: 12 }}>현재 이미지:</p>
                                <Image
                                    width={160}
                                    src={editingImageUrl}
                                    style={{ border: '1px solid #d9d9d9', borderRadius: 4 }}
                                />
                            </div>
                        )}
                        <Upload
                            listType="picture"
                            maxCount={1}
                            fileList={editFileList}
                            onChange={({ fileList }) => setEditFileList(fileList)}
                            beforeUpload={() => false}
                        >
                            <Button icon={<UploadOutlined />}>
                                {editingImageUrl ? '이미지 교체' : '이미지 선택'}
                            </Button>
                        </Upload>
                    </Form.Item>

                    <Form.Item name="contentHtml" label="HTML 본문 (이미지 없을 경우)">
                        <TextArea rows={4} placeholder="HTML 태그를 직접 입력할 수 있습니다." />
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={updateMutation.isPending} size="large">
                        수정 저장
                    </Button>
                </Form>
            </Modal>
        </Card>
    );
};

export default PopupListPage;
