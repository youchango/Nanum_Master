import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Modal, Form, message, Select, Typography, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FormOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { contentService } from '@/services/admin/support/contentService';
import type { ContentDTO } from '@/services/admin/support/contentService';
import dayjs from 'dayjs';
import TextEditor from '@/components/common/TextEditor';
import CommonTable from '@/components/common/CommonTable';
import TableActionButtons from '@/components/common/TableActionButtons';
import SearchFilterBar from '@/components/common/SearchFilterBar';
import SiteTab from '@/components/common/SiteTab';
import { useAuthStore } from '@/store/useAuthStore';

const { Option } = Select;

const CONTENT_TYPES = [
    { label: '공지사항', value: 'NOTICE' },
    { label: 'FAQ', value: 'FAQ' }
];

const ContentListPage: React.FC = () => {
    const queryClient = useQueryClient();
    const location = useLocation();
    const navigate = useNavigate();
    const { Title } = Typography;
    const { member } = useAuthStore();

    /** URL 경로에 따른 초기 컨텐츠 타입 반환 */
    const getInitialType = () => {
        if (location.pathname.includes('notices')) return 'NOTICE';
        if (location.pathname.includes('faqs')) return 'FAQ';
        return 'NOTICE';
    };

    // UI 상태
    const [inputKeyword, setInputKeyword] = useState('');
    const [inputContentType, setInputContentType] = useState<string>(getInitialType());
    const [activeTab, setActiveTab] = useState<string>(''); // 사이트 탭 상태

    // 검색 적용 상태
    const [queryKeyword, setQueryKeyword] = useState('');
    const [queryContentType, setQueryContentType] = useState<string>(getInitialType());

    // 수정 Modal 상태
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewData, setViewData] = useState<any>(null);
    const [editForm] = Form.useForm();
    const [editingId, setEditingId] = useState<number | null>(null);

    // 페이지네이션
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    // URL 변경 시 타입 동기화
    useEffect(() => {
        const type = getInitialType();
        setInputContentType(type);
        setQueryContentType(type);
        setCurrentPage(1);
    }, [location.pathname]);

    const { data: contentData, isLoading } = useQuery({
        queryKey: ['contentList', queryKeyword, queryContentType, activeTab, currentPage, pageSize],
        queryFn: () => contentService.getList({
            keyword: queryKeyword,
            type: queryContentType, // backend ContentSearchDTO의 'type' 필드와 일치
            siteCd: activeTab || undefined,
            page: currentPage,
            size: pageSize
        }),
        // 백엔드 응답이 Spring Page 객체이므로 content 배열과 totalElements를 추출
        select: (res: any) => {
            const pageData = res.data.data;
            if (pageData && Array.isArray(pageData.content)) {
                // Spring Pageable 응답 구조: { content: [], totalElements: N, ... }
                return { items: pageData.content, total: pageData.totalElements };
            }
            // 단순 배열로 반환되는 경우 (fallback)
            const list = Array.isArray(pageData) ? pageData : [];
            return { items: list, total: list.length };
        }
    });

    // 수정 Mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: Partial<ContentDTO> }) => contentService.update(id, data),
        onSuccess: () => {
            message.success('게시물이 수정되었습니다.');
            setIsEditModalOpen(false);
            editForm.resetFields();
            setEditingId(null);
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
        },
        onError: () => message.error('수정 실패')
    });

    // 삭제 Mutation
    const deleteMutation = useMutation({
        mutationFn: (id: number) => contentService.delete(id),
        onSuccess: () => {
            message.success('게시물이 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['contentList'] });
        },
        onError: () => message.error('삭제 실패')
    });

    const handleUpdate = (values: any) => {
        if (!editingId) return;
        const payload = {
            ...values,
            type: values.contentType
        };
        updateMutation.mutate({ id: editingId, data: payload });
    };

    const openEditModal = (record: any) => {
        setEditingId(record.id || record.contentId);
        editForm.setFieldsValue({
            contentType: record.type,
            subject: record.subject,
            contentBody: record.contentBody,
            siteCd: record.siteCd
        });
        setIsEditModalOpen(true);
    };

    // 검색 및 초기화 핸들러
    const handleSearch = () => {
        setCurrentPage(1);
        setQueryKeyword(inputKeyword);
        setQueryContentType(inputContentType);
    };

    const handleReset = () => {
        setInputKeyword('');
        setInputContentType(getInitialType());
        setQueryKeyword('');
        setQueryContentType(getInitialType());
        setCurrentPage(1);
    };

    /**
     * '게시물 등록' 버튼 클릭 핸들러.
     * - ADMIN: 자신의 siteCd를 자동 적용하여 등록 페이지로 이동
     * - MASTER/SCM: activeTab(선택된 사이트)을 siteCd로 적용하여 이동
     */
    const handleNavigateToCreate = () => {
        const isAdmin = member?.type === 'ADMIN';
        const siteCd = isAdmin ? member?.siteCd : activeTab;

        navigate('/admin/contents/new', {
            state: {
                siteCd,
                contentType: queryContentType || 'NOTICE',
            }
        });
    };

    /**
     * MASTER/SCM 권한일 때 사이트를 선택하지 않으면 등록 버튼 비활성화.
     * ADMIN은 항상 활성화 (자신의 siteCd 사용).
     */
    const isCreateDisabled = () => {
        if (member?.type === 'ADMIN') return false;
        // MASTER/SCM: activeTab이 선택되어야 활성화
        return !activeTab;
    };

    const columns: ColumnsType<any> = [
        {
            title: '구분',
            dataIndex: 'type',
            key: 'type',
            width: 100,
            render: (text) => text === 'NOTICE' ? '공지사항' : 'FAQ'
        },
        {
            title: '제목',
            dataIndex: 'subject',
            key: 'subject',
            render: (text, record) => (
                <Typography.Link 
                    onClick={() => {
                        setViewData(record);
                        setIsViewModalOpen(true);
                    }}
                    style={{ fontWeight: 500 }}
                >
                    {text}
                </Typography.Link>
            )
        },
        {
            title: '작성일',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (val) => dayjs(val).format('YYYY-MM-DD')
        },
        {
            title: '관리',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <TableActionButtons
                    onEdit={() => openEditModal(record)}
                    onDelete={() => deleteMutation.mutate(record.id || record.contentId)}
                    deleteTitle="게시물 삭제"
                    deleteDescription="정말 삭제하시겠습니까?"
                />
            )
        }
    ];

    return (
        <Card
            title={<Title level={2} style={{ margin: 0 }}>게시물 관리</Title>}
            extra={
                <Tooltip
                    title={
                        isCreateDisabled()
                            ? '상단 사이트 탭에서 특정 사이트를 먼저 선택해주세요.'
                            : undefined
                    }
                >
                    <Button
                        type="primary"
                        icon={<FormOutlined />}
                        onClick={handleNavigateToCreate}
                        disabled={isCreateDisabled()}
                    >
                        게시물 등록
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

            {/* 검색 필터 */}
            <SearchFilterBar
                onSearch={handleSearch}
                onReset={handleReset}
                pageSize={pageSize}
                onPageSizeChange={(val) => {
                    setPageSize(val);
                    setCurrentPage(1);
                }}
            >
                <Select
                    value={inputContentType}
                    onChange={(val) => {
                        setInputContentType(val);
                        setQueryContentType(val); // 즉시 쿼리 적용
                        setCurrentPage(1);
                    }}
                    style={{ width: 120 }}
                >
                    <Option value="NOTICE">공지사항</Option>
                    <Option value="FAQ">FAQ</Option>
                </Select>
                <Input
                    placeholder="제목 검색"
                    value={inputKeyword}
                    onChange={(e) => setInputKeyword(e.target.value)}
                    onPressEnter={handleSearch}
                    style={{ width: 200 }}
                    allowClear
                />
            </SearchFilterBar>

            <CommonTable<any>
                columns={columns}
                dataSource={contentData?.items || []}
                rowKey={(record: any) => record.id || record.contentId}
                loading={isLoading}
                currentPage={currentPage}
                pageSize={pageSize}
                totalCount={contentData?.total || 0}
                onPageChange={setCurrentPage}
            />

            {/* 수정 Modal (유지) */}
            <Modal
                title="게시물 수정"
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                footer={null}
                width={800}
            >
                <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="siteCd" hidden>
                        <Input />
                    </Form.Item>
                    <Form.Item name="contentType" label="구분" rules={[{ required: true }]}>
                        <Select>
                            {CONTENT_TYPES.map(type => (
                                <Option key={type.value} value={type.value}>{type.label}</Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item name="subject" label="제목" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="contentBody"
                        label="내용"
                        rules={[{ required: true, message: '내용을 입력해주세요.' }]}
                    >
                        <TextEditor />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block loading={updateMutation.isPending}>
                        수정 저장
                    </Button>
                </Form>
            </Modal>

            {/* View Modal */}
            <Modal
                title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ 
                            padding: '2px 8px', 
                            borderRadius: '4px', 
                            fontSize: '12px',
                            backgroundColor: viewData?.type === 'NOTICE' ? '#e6f7ff' : '#f6ffed',
                            color: viewData?.type === 'NOTICE' ? '#1890ff' : '#52c41a',
                            border: `1px solid ${viewData?.type === 'NOTICE' ? '#91d5ff' : '#b7eb8f'}`
                        }}>
                            {viewData?.type === 'NOTICE' ? '공지사항' : 'FAQ'}
                        </span>
                        <span>내용 상세보기</span>
                    </div>
                }
                open={isViewModalOpen}
                onCancel={() => setIsViewModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsViewModalOpen(false)}>
                        닫기
                    </Button>
                ]}
                width={800}
                centered
            >
                {viewData && (
                    <div style={{ padding: '10px 0' }}>
                        <Typography.Title level={4} style={{ marginBottom: 8 }}>{viewData.subject}</Typography.Title>
                        <div style={{ color: '#8c8c8c', marginBottom: 16, fontSize: '13px' }}>
                            <span>작성일: {dayjs(viewData.createdAt).format('YYYY-MM-DD HH:mm')}</span>
                            <span style={{ marginLeft: 16 }}>작성자: {viewData.createdBy || '관리자'}</span>
                        </div>
                        <div 
                            style={{ 
                                borderTop: '1px solid #f0f0f0', 
                                paddingTop: 20,
                                minHeight: '300px',
                                maxHeight: '60vh',
                                overflowY: 'auto'
                            }}
                        >
                            <div 
                                className="content-render"
                                dangerouslySetInnerHTML={{ __html: viewData.contentBody }} 
                            />
                        </div>
                    </div>
                )}
            </Modal>
        </Card>
    );
};

export default ContentListPage;
