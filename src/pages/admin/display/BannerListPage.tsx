import React, { useState, useEffect } from 'react';
import { App, Card, Button, Input, Modal, Form, Select, Upload, Image, DatePicker, Radio, Row, Col, Typography, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PictureOutlined, UploadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bannerService, type BannerDTO } from '@/services/admin/display/bannerService';
import dayjs from 'dayjs';
import TableActionButtons from '@/components/common/TableActionButtons';
import CommonTable from '@/components/common/CommonTable';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import { useAuthStore } from '@/store/useAuthStore';
import SiteTab from '@/components/common/SiteTab';
import { shopService } from '@/services/admin/shop/shopService';
import type { ShopDTO } from '@/services/admin/shop/shopService';

const { Option } = Select;
const { RangePicker } = DatePicker;

const BannerListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { Title } = Typography;
    const { member } = useAuthStore();
    const { message } = App.useApp(); // 정적 message 대신 동적 테마 컨텍스트 지원

    // 샵 목록 (activeTab의 shopName 조회에 사용)
    const [shopList, setShopList] = useState<ShopDTO[]>([]);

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
    const [activeTab, setActiveTab] = useState<string>(''); // 사이트 탭 상태 추가 (전체: "")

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

    const { data: bannerData, isLoading } = useQuery({
        queryKey: ['bannerList', currentPage, pageSize, queryDateRange, queryUseYn, queryType, queryKeyword, activeTab],
        queryFn: () => bannerService.getList({
            page: currentPage,
            size: pageSize,
            searchStartDate: queryDateRange?.[0] ? queryDateRange[0].format('YYYY-MM-DD') : undefined,
            searchEndDate: queryDateRange?.[1] ? queryDateRange[1].format('YYYY-MM-DD') : undefined,
            searchUseYn: queryUseYn,
            searchType: queryType,
            searchKeyword: queryKeyword,
            siteCd: activeTab || undefined
        }),
        select: (res) => {
            // 백엔드가 List<BannerDTO.Response>를 직접 배열로 반환함
            const rawData = res.data.data;
            const list = Array.isArray(rawData) ? rawData : (rawData?.bannerList || []);
            return { bannerList: list, totalCount: list.length };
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
        mutationFn: (formData: FormData) => bannerService.create(formData),
        onSuccess: () => {
            message.success('배너가 등록되었습니다.');
            setIsModalOpen(false);
            form.resetFields();
            setFileList([]);
            queryClient.invalidateQueries({ queryKey: ['bannerList'] });
        },
        onError: () => message.error('등록 실패')
    });

    // Update Mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: FormData }) => bannerService.update(id, formData),
        onSuccess: () => {
            message.success('배너가 수정되었습니다.');
            setIsEditModalOpen(false);
            editForm.resetFields();
            setEditFileList([]);
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ['bannerList'] });
        },
        onError: () => message.error('수정 실패')
    });

    // Delete Mutation
    const deleteMutation = useMutation({
        mutationFn: (id: number) => bannerService.delete(id),
        onSuccess: () => {
            message.success('배너가 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['bannerList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    const handleCreate = (values: any) => {
        if (fileList.length === 0) {
            message.error('이미지 파일을 선택해주세요.');
            return;
        }

        // siteCd 결정 로직
        let siteCd = member?.siteCd;
        if ((member?.type === 'MASTER' || member?.type === 'SCM') && activeTab) {
            siteCd = activeTab;
        }

        if (!siteCd && !activeTab) {
            message.error('전체 탭에서는 등록할 수 없습니다. 사이트 탭을 선택해주세요.');
            return;
        }

        const formData = new FormData();
        formData.append('title', values.title || '');
        formData.append('type', values.bannerType || 'MAIN_TOP'); // 백엔드 BannerDTO.Request의 필드명 'type'과 일치
        formData.append('linkType', 'URL');
        formData.append('linkUrl', values.linkUrl || '');
        formData.append('deviceType', 'ALL');
        formData.append('sortOrder', (values.sortOrder || 1).toString());
        formData.append('siteCd', siteCd || '');

        formData.append('startDatetime', dayjs(values.period[0]).format('YYYY-MM-DDTHH:mm'));
        formData.append('endDatetime', dayjs(values.period[1]).format('YYYY-MM-DDTHH:mm'));
        formData.append('useYn', values.useYn || 'Y');

        if (fileList[0].originFileObj) {
            formData.append('imageFile', fileList[0].originFileObj);
        } else {
            formData.append('imageFile', fileList[0]);
        }

        createMutation.mutate(formData);
    };

    const handleUpdate = (values: any) => {
        if (!editingId) return;

        const formData = new FormData();
        formData.append('title', values.title || '');
        formData.append('type', values.bannerType || 'MAIN_TOP'); // 백엔드 BannerDTO.Request의 필드명 'type'과 일치
        formData.append('linkType', 'URL');
        formData.append('linkUrl', values.linkUrl || '');
        formData.append('sortOrder', (values.sortOrder || 1).toString());
        formData.append('deviceType', 'ALL');

        // siteCd 유지 (수정 시에는 기존 레코드의 siteCd를 그대로 사용)
        if (values.siteCd) {
            formData.append('siteCd', values.siteCd);
        }

        if (values.period) {
            formData.append('startDatetime', dayjs(values.period[0]).format('YYYY-MM-DDTHH:mm'));
            formData.append('endDatetime', dayjs(values.period[1]).format('YYYY-MM-DDTHH:mm'));
        }

        formData.append('useYn', values.useYn || 'Y');

        if (editFileList.length > 0) {
            if (editFileList[0].originFileObj) {
                formData.append('imageFile', editFileList[0].originFileObj);
            }
        }

        updateMutation.mutate({ id: editingId, formData });
    };

    const openEditModal = (record: BannerDTO) => {
        setEditingId(record.id ?? null);
        setEditingImageUrl(record.imageUrl || null); // 기존 이미지 URL 저장
        setEditFileList([]); // 새 파일 목록 초기화
        editForm.setFieldsValue({
            title: record.title,
            bannerType: record.type || record.bannerType, // 백엔드는 type 필드로 전달
            linkUrl: record.linkUrl,
            sortOrder: record.sortOrder,
            useYn: record.useYn,
            period: [dayjs(record.startDatetime), dayjs(record.endDatetime)],
            siteCd: record.siteCd
        });
        setIsEditModalOpen(true);
    };



    const columns: ColumnsType<BannerDTO> = [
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
            title: '배너타입',
            dataIndex: 'type',
            key: 'type',
            render: (value, record) => {
                const type = value || record.bannerType;
                const typeMap: Record<string, string> = {
                    'MAIN_TOP': '메인 상단',
                    'MAIN_MID': '메인 중간',
                    'MAIN_BOTTOM': '메인 하단',
                    'SUB_LEFT': '서브 좌측',
                    'SUB_RIGHT': '서브 우측'
                };
                return typeMap[type] || type;
            }
        },
        {
            title: '노출순서',
            dataIndex: 'sortOrder',
            key: 'sortOrder',
            align: 'center',
            width: 100,
        },
        {
            title: '기간',
            key: 'period',
            render: (_, record) => (
                <span style={{ fontSize: '13px' }}>
                    {dayjs(record.startDatetime).format('YYYY-MM-DD HH:mm')} ~ <br />
                    {dayjs(record.endDatetime).format('YYYY-MM-DD HH:mm')}
                </span>
            )
        },
        {
            title: '이동경로',
            dataIndex: 'linkUrl',
            key: 'linkUrl',
            ellipsis: true,
        },
        {
            title: '이미지',
            key: 'image',
            render: (_, record) => (
                <Image
                    width={80}
                    src={record.imageUrl || 'https://via.placeholder.com/80x40?text=No+Image'}
                />
            )
        },
        {
            title: '사용유무',
            dataIndex: 'useYn',
            key: 'useYn',
            render: (value) => value === 'Y' ? <span style={{ color: 'blue' }}>사용</span> : <span style={{ color: 'red' }}>미사용</span>
        },
        {
            title: '등록일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (value) => value ? dayjs(value).format('YYYY-MM-DD') : '-'
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => openEditModal(record)}
                    onDelete={() => deleteMutation.mutate(record.id)}
                    deleteTitle="배너 삭제"
                />
            )
        }
    ];

    /**
     * 현재 선택된 사이트 탭의 shopName 반환.
     * - ADMIN: member.siteCd 기반으로 조회
     * - MASTER/SCM: activeTab 기반으로 조회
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
     * 전체보기(activeTab이 빈 문자열)이고 MASTER/SCM이면 등록 불가.
     * ADMIN은 항상 등록 가능.
     */
    const isCreateDisabled = () => {
        if (member?.type === 'ADMIN') return false;
        return !activeTab;
    };

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>배너 관리</Title>}
            extra={
                <Tooltip title={isCreateDisabled() ? '사이트 탭에서 특정 사이트를 먼저 선택해주세요.' : undefined}>
                    <Button
                        type="primary"
                        icon={<PictureOutlined />}
                        onClick={() => setIsModalOpen(true)}
                        disabled={isCreateDisabled()}
                    >
                        배너 등록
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

            {/* Search Filter Area */}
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
                dataSource={bannerData?.bannerList || []}
                rowKey="id"
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={bannerData?.totalCount || 0}
                onPageChange={setCurrentPage}
            />

            {/* Create Modal */}
            <Modal
                title={`${getActiveShopName()} 배너 등록`}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ sortOrder: 1, useYn: 'Y', bannerType: 'MAIN_TOP' }}>
                    <Form.Item name="title" label="제목" rules={[{ required: true, message: '제목을 입력해주세요' }]}>
                        <Input placeholder="배너 제목 입력" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="bannerType" label="배너 타입" rules={[{ required: true }]}>
                                <Select placeholder="타입 선택">
                                    <Option value="MAIN_TOP">메인 상단</Option>
                                    <Option value="MAIN_MID">메인 중간</Option>
                                    <Option value="MAIN_BOTTOM">메인 하단</Option>
                                    <Option value="SUB_LEFT">서브 좌측</Option>
                                    <Option value="SUB_RIGHT">서브 우측</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="useYn" label="사용 여부">
                                <Radio.Group>
                                    <Radio value="Y">사용</Radio>
                                    <Radio value="N">미사용</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="period" label="게시 기간" rules={[{ required: true, message: '게시 기간을 선택해주세요' }]}>
                        <RangePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item name="linkUrl" label="링크 URL (선택)">
                        <Input placeholder="https://..." />
                    </Form.Item>

                    <Form.Item name="sortOrder" label="노출 순서">
                        <Input type="number" />
                    </Form.Item>

                    <Form.Item label="이미지 첨부" required>
                        <Upload
                            listType="picture"
                            maxCount={1}
                            fileList={fileList}
                            onChange={({ fileList }) => setFileList(fileList)}
                            beforeUpload={() => false}
                        >
                            <Button icon={<UploadOutlined />}>파일 선택</Button>
                        </Upload>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={createMutation.isPending}>
                        등록
                    </Button>
                </Form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                title={`${getActiveShopName()} 배너 수정`}
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                footer={null}
                width={600}
            >
                <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="siteCd" hidden>
                        <Input />
                    </Form.Item>
                    <Form.Item name="title" label="제목" rules={[{ required: true, message: '제목을 입력해주세요' }]}>
                        <Input placeholder="배너 제목 입력" />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="bannerType" label="배너 타입" rules={[{ required: true }]}>
                                <Select placeholder="타입 선택">
                                    <Option value="MAIN_TOP">메인 상단</Option>
                                    <Option value="MAIN_MID">메인 중간</Option>
                                    <Option value="MAIN_BOTTOM">메인 하단</Option>
                                    <Option value="SUB_LEFT">서브 좌측</Option>
                                    <Option value="SUB_RIGHT">서브 우측</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="useYn" label="사용 여부">
                                <Radio.Group>
                                    <Radio value="Y">사용</Radio>
                                    <Radio value="N">미사용</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="period" label="게시 기간" rules={[{ required: true, message: '게시 기간을 선택해주세요' }]}>
                        <RangePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item name="linkUrl" label="링크 URL (선택)">
                        <Input placeholder="https://..." />
                    </Form.Item>

                    <Form.Item name="sortOrder" label="노출 순서">
                        <Input type="number" />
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
                                {editingImageUrl ? '이미지 교체' : '파일 선택'}
                            </Button>
                        </Upload>
                    </Form.Item>

                    <Button type="primary" htmlType="submit" block loading={updateMutation.isPending}>
                        수정 저장
                    </Button>
                </Form>
            </Modal>
        </Card>
    );
};

export default BannerListPage;
