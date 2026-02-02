import React, { useState, useMemo } from 'react';
import { Card, Row, Col, Tree, Button, Form, Input, Select, message, Empty, Modal, Space, InputNumber, Tag } from 'antd';
import { 
    PlusOutlined, SearchOutlined, ReloadOutlined,
    HomeOutlined, ApartmentOutlined, GatewayOutlined 
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    getFacilityList, addFacility, updateFacility, deleteFacility, getAssetDetails,
    type FacilityDTO, type AssetDetailDTO 
} from '../../../services/adminService';
import type { DataNode } from 'antd/es/tree';
import CommonTable from '../../../components/common/CommonTable';
import TableActionButtons from '../../../components/common/TableActionButtons';

const { Option } = Select;

const FacilityManagePage: React.FC = () => {
    const { id: assetId } = useParams<{ id: string }>(); // Assuming this page is /assets/:id/facilities ?
    // Wait, route is /assets/:id/facilities in App.tsx
    // But if "Facility Management" is global, maybe no ID?
    // User request: "Facility Management".
    // If global, assetId might be null.
    // Logic below assumes assetId exists. If distinct global page, we might need to fetch ALL facilities or select Asset first.
    // For now, adhering to existing pattern (Asset -> Facility).
    
    // Actually, "Facility Management" in sidebar usually links to Global Facility List or specific.
    // Route in App.tsx: /admin/assets/:id/facilities
    // User probably navigates from Asset List -> Manage Facilities.
    
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [form] = Form.useForm();

    const [selectedKey, setSelectedKey] = useState<React.Key | null>(null);
    const [selectedNode, setSelectedNode] = useState<FacilityDTO | null>(null);
    
    // UI States
    const [inputCode, setInputCode] = useState('');
    const [inputName, setInputName] = useState('');
    const [inputInspectionYn, setInputInspectionYn] = useState('ALL');

    // Filter States
    const [filterCode, setFilterCode] = useState('');
    const [filterName, setFilterName] = useState('');
    const [filterInspectionYn, setFilterInspectionYn] = useState('ALL');

    // Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
    
    // Pagination (Client-side)
    const [currentPage, setCurrentPage] = useState<number>(1);

    // Fetch List
    const { data: facilityList } = useQuery({
        queryKey: ['facilityList', assetId],
        queryFn: () => getFacilityList(Number(assetId || 0)), // 0 if global?
        select: (res) => res.data.data as FacilityDTO[]
    });

    const { data: assetDetails } = useQuery({
        queryKey: ['assetDetails', assetId],
        queryFn: () => getAssetDetails(Number(assetId || 0)),
        enabled: !!assetId,
        select: (res) => res.data.data as AssetDetailDTO[]
    });

    // Filtering Logic
    // Filtering Logic
    const filteredList = useMemo(() => {
        // Flatten helper
        const flatten = (nodes: FacilityDTO[]): FacilityDTO[] => {
            let flat: FacilityDTO[] = [];
            nodes.forEach(node => {
                flat.push(node);
                if (node.children) {
                    flat = flat.concat(flatten(node.children));
                }
            });
            return flat;
        };

        const hasSearch = filterCode || filterName || (filterInspectionYn !== 'ALL');
        let list: FacilityDTO[] = facilityList || [];

        if (hasSearch) {
            // Global search: flatten everything
            let flatList = flatten(list);
            if (filterCode) flatList = flatList.filter((item) => String(item.facilityId).includes(filterCode));
            if (filterName) flatList = flatList.filter((item) => item.facilityName.includes(filterName));
            if (filterInspectionYn !== 'ALL') flatList = flatList.filter((item) => item.inspectionYn === filterInspectionYn);
            return flatList;
        } else {
            // No search: Tree navigation
            if (selectedNode) {
                return selectedNode.children || [];
            } else {
                 // Show roots
                return list;
            }
        }
    }, [facilityList, filterCode, filterName, filterInspectionYn, selectedNode]);

    const handleSearch = () => {
        setCurrentPage(1);
        setFilterCode(inputCode);
        setFilterName(inputName);
        setFilterInspectionYn(inputInspectionYn);
    };

    const handleReset = () => {
        setInputCode('');
        setInputName('');
        setInputInspectionYn('ALL');
        
        setFilterCode('');
        setFilterName('');
        setFilterInspectionYn('ALL');
        
        setCurrentPage(1);
    };

    // Tree Data Builder
    const treeData = useMemo(() => {
        // If facilityList is Tree
        const convert = (nodes: FacilityDTO[]): DataNode[] => nodes.map(item => ({
             title: item.facilityName,
             key: item.facilityId!,
             icon: item.depth === 1 ? <HomeOutlined /> : item.depth === 2 ? <ApartmentOutlined /> : <GatewayOutlined />,
             children: item.children ? convert(item.children) : [],
             data: item
        }));
        return convert(facilityList || []);
    }, [facilityList]);

    // Mutations
    const addMutation = useMutation({
        mutationFn: addFacility,
        onSuccess: () => {
            message.success('시설이 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['facilityList'] });
            setIsModalOpen(false);
            form.resetFields();
        }
    });

    const updateMutation = useMutation({
        mutationFn: updateFacility,
        onSuccess: () => {
             message.success('시설이 수정되었습니다.');
             queryClient.invalidateQueries({ queryKey: ['facilityList'] });
             setIsModalOpen(false);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: deleteFacility,
        onSuccess: () => {
            message.success('시설이 삭제되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['facilityList'] });
        }
    });

    const handleCreate = () => {
        // Check if adding to root or child
        // If selectedNode exists, add child to it.
        // If no selection, add Root? Or ask user?
        // Usually "Add" button in Right panel adds to current list context.
        // If Root view, Add Root. If Child view, Add Child.
        
        setModalMode('CREATE');
        form.resetFields();
        
        const upperId = selectedNode ? selectedNode.facilityId : null;
        const upperName = selectedNode ? selectedNode.facilityName : '최상위(ROOT)';
        const depth = selectedNode ? selectedNode.depth + 1 : 1;
        
        form.setFieldsValue({
            upperName: upperName,
            upper: upperId,
            depth: depth,
            inspectionYn: 'Y',
            sortOrder: 0
        });
        setIsModalOpen(true);
    };

    const handleEdit = (record: FacilityDTO) => {
        setModalMode('EDIT');
        // Find parent name?? record.upperName should be present or looked up.
        // If not compatible, can show ID.
        form.setFieldsValue({
            ...record,
            upperName: record.upperName || (record.upper ? `ID: ${record.upper}` : '최상위(ROOT)')
        });
        setIsModalOpen(true);
    };



    const onModalSubmit = (values: any) => {
        if (modalMode === 'CREATE') {
             addMutation.mutate({
                 assetMasterId: Number(assetId), // or from context
                 ...values,
                 upper: selectedNode ? selectedNode.facilityId : undefined, // Inherit form logic?
                 // Form values: upperName (ignored), upper (hidden), sortOrder, inspectionYn, facilityName
                 // Actually form has upper.
             });
        } else {
             // Edit
             const id = form.getFieldValue('facilityId');
             updateMutation.mutate({
                 ...values,
                 facilityId: id,
                 assetMasterId: Number(assetId)
             });
        }
    };

    const onTreeSelect = (keys: React.Key[], info: any) => {
        if (keys.length > 0) {
            setSelectedKey(keys[0]);
            setSelectedNode(info.node.data);
        } else {
            setSelectedKey(null);
            setSelectedNode(null);
        }
        // Clear search to show children of selected
        setInputCode('');
        setInputName('');
        setInputInspectionYn('ALL');
        
        setFilterCode('');
        setFilterName('');
        setFilterInspectionYn('ALL');
    };

    const columns: ColumnsType<FacilityDTO> = [
        {
            title: 'No',
            render: (_, __, index) => filteredList.length - index,
            width: 60,
        },
        {
             title: '시설코드',
             dataIndex: 'facilityId',
             key: 'facilityId',
        },
        {
             title: '시설명',
             dataIndex: 'facilityName',
             key: 'facilityName',
        },
        {
             title: 'Depth',
             dataIndex: 'depth',
             key: 'depth',
             width: 80,
        },
        {
             title: '상위시설',
             dataIndex: 'upper', // or upperName if available
             key: 'upper',
             render: (val, record) => record.upperName || (val || '-')
        },
        {
             title: '점검대상',
             dataIndex: 'inspectionYn',
             key: 'inspectionYn',
             render: (val) => <Tag color={val === 'Y' ? 'green' : 'default'}>{val}</Tag>
        },
        {
             title: '정렬순서',
             dataIndex: 'sortOrder',
             key: 'sortOrder',
        },
        {
             title: '관리',
             key: 'manage',
             render: (_, record) => (
                 <TableActionButtons
                     onEdit={() => handleEdit(record)}
                     onDelete={() => deleteMutation.mutate(record.facilityId!)}
                     deleteTitle="시설 삭제"
                     deleteDescription="정말 삭제하시겠습니까? 하위 시설도 함께 삭제될 수 있습니다."
                 />
             )
        }
    ];

    return (
        <Card title="시설(자산) 구조 관리" extra={<Button onClick={() => navigate('/admin/assets')}>목록으로</Button>}>
            <Row gutter={24} style={{ height: 'calc(100vh - 200px)' }}>
                {/* Left Tree */}
                <Col span={6} style={{ height: '100%', borderRight: '1px solid #f0f0f0', overflowY: 'auto' }}>
                     <div style={{ marginBottom: 10, padding: 8, background: '#fafafa', borderRadius: 4 }}>
                        <span style={{ fontWeight: 'bold' }}>시설 트리</span>
                        {selectedNode && <Tag style={{ marginLeft: 8 }} color="blue">{selectedNode.facilityName}</Tag>}
                         <Button size="small" type="text" onClick={() => { setSelectedKey(null); setSelectedNode(null); }}>전체보기</Button>
                     </div>
                     {treeData.length > 0 ? (
                        <Tree
                            showIcon
                            defaultExpandAll
                            onSelect={onTreeSelect}
                            treeData={treeData}
                            selectedKeys={selectedKey ? [selectedKey] : []}
                        />
                     ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
                </Col>

                {/* Right List */}
                <Col span={18} style={{ height: '100%', overflowY: 'auto' }}>
                     {/* Search Filter */}
                     <Card size="small" style={{ marginBottom: 16 }}>
                        <Space wrap>
                            <Input 
                                placeholder="시설코드" 
                                style={{ width: 120 }} 
                                value={inputCode}
                                onChange={e => setInputCode(e.target.value)}
                                onPressEnter={handleSearch}
                            />
                            <Input 
                                placeholder="시설명" 
                                style={{ width: 150 }} 
                                value={inputName}
                                onChange={e => setInputName(e.target.value)}
                                onPressEnter={handleSearch}
                            />
                            <Select 
                                value={inputInspectionYn} 
                                onChange={setInputInspectionYn}
                                style={{ width: 120 }}
                            >
                                <Option value="ALL">점검여부(전체)</Option>
                                <Option value="Y">대상(Y)</Option>
                                <Option value="N">미대상(N)</Option>
                            </Select>
                            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} />
                            <Button icon={<ReloadOutlined />} onClick={handleReset} />
                        </Space>
                     </Card>

                     <div style={{ marginBottom: 16, textAlign: 'right' }}>
                         <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                             {selectedNode ? '하실 등록' : '최상위 등록'}
                         </Button>
                     </div>

                     <CommonTable 
                        columns={columns}
                        dataSource={filteredList}
                        rowKey="facilityId"
                        currentPage={currentPage}
                        pageSize={20}
                        totalCount={filteredList.length}
                        onPageChange={setCurrentPage}
                     />
                </Col>
            </Row>

            {/* Create/Edit Modal */}
            <Modal
                title={modalMode === 'CREATE' ? '시설 등록' : '시설 수정'}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={form.submit}
            >
                <Form form={form} layout="vertical" onFinish={onModalSubmit}>
                    <Form.Item name="facilityId" hidden><Input /></Form.Item>
                    <Form.Item name="upper" hidden><Input /></Form.Item>
                    
                    <Form.Item label="상위 시설">
                        <Input name="upperName" value={form.getFieldValue('upperName')} disabled />
                    </Form.Item>
                    
                    <Form.Item name="facilityName" label="시설명" rules={[{ required: true, message: '시설명을 입력하세요' }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="assetDetailId" label="계약(서비스) 선택" rules={[{ required: true, message: '계약을 선택하세요' }]}>
                        <Select placeholder="계약을 선택하세요">
                            {assetDetails?.map(detail => (
                                <Option key={detail.assetDetailId} value={detail.assetDetailId}>
                                    {detail.detailName ? `${detail.detailName} / ${detail.serviceTypeName || '서비스'}` : (detail.serviceTypeName || `계약 #${detail.assetDetailId}`)} ({detail.billingType})
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    
                    <Row gutter={16}>
                        <Col span={12}>
                             <Form.Item name="inspectionYn" label="점검 대상 여부" initialValue="Y">
                                <Select>
                                    <Option value="Y">대상 (Y)</Option>
                                    <Option value="N">미대상 (N)</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="sortOrder" label="정렬 순서" initialValue={0}>
                                <InputNumber style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    
                    <Form.Item name="depth" label="Depth" hidden>
                         <InputNumber />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default FacilityManagePage;
