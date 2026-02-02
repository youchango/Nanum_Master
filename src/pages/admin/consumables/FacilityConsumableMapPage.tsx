import React, { useState, useEffect } from 'react';
import { Card, Select, Button, Table, Checkbox, message, Space } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
    getAssetList, 
    getFacilityConsumableMappings, 
    saveFacilityConsumableMappings,
    type AssetMasterDTO,
    type FacilityConsumableMappingDTO
} from '../../../services/adminService';
import { getConsumables, type Consumable } from '../../../services/consumableService';
import type { ColumnsType } from 'antd/es/table';

const { Option } = Select;
// const { Title } = Typography; // Removed unused Title

const FacilityConsumableMapPage: React.FC = () => {
    const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
    const [mappings, setMappings] = useState<FacilityConsumableMappingDTO[]>([]);

    // 1. Fetch Assets
    const { data: assetData } = useQuery({
        queryKey: ['assets', 'all'], // simplified
        queryFn: () => getAssetList({ page: 1, recordSize: 1000 }), // Fetch enough
        select: (res) => (res.data.data.assetList as AssetMasterDTO[])
    });

    // 2. Fetch Consumables
    const { data: consumableList } = useQuery({
        queryKey: ['consumables', 'all'],
        queryFn: getConsumables,
        select: (res) => (res.data as Consumable[] || []).filter(c => c.useYn === 'Y')
    });

    // 3. Fetch Mappings (when asset selected)
    const { data: fetchMappingsData, isFetching } = useQuery({
        queryKey: ['facilityConsumables', selectedAssetId],
        queryFn: () => getFacilityConsumableMappings(selectedAssetId!),
        enabled: !!selectedAssetId,
        select: (res) => res.data.data as FacilityConsumableMappingDTO[]
    });

    // Sync state when data loaded
    useEffect(() => {
        if (fetchMappingsData) {
            setMappings(JSON.parse(JSON.stringify(fetchMappingsData)));
        }
    }, [fetchMappingsData]);

    const handleAssetChange = (val: number) => {
        setSelectedAssetId(val);
        setMappings([]);
    };

    // Update local state on checkbox change
    const onCheckChange = (facilityId: number, consumableId: number, checked: boolean) => {
        setMappings(prev => prev.map(m => {
            if (m.facilityId === facilityId) {
                const currentIds = m.consumableIds || [];
                let newIds;
                if (checked) {
                    newIds = [...currentIds, consumableId];
                } else {
                    newIds = currentIds.filter(id => id !== consumableId);
                }
                return { ...m, consumableIds: newIds };
            }
            return m;
        }));
    };

    // Save Mutation
    const saveMutation = useMutation({
        mutationFn: saveFacilityConsumableMappings,
        onSuccess: () => {
            message.success('저장되었습니다.');
        },
        onError: () => {
            message.error('저장 중 오류가 발생했습니다.');
        }
    });

    const handleSave = () => {
        if (!mappings || mappings.length === 0) return;
        saveMutation.mutate(mappings);
    };

    // Columns
    const columns: ColumnsType<FacilityConsumableMappingDTO> = [
        {
            title: '시설명',
            dataIndex: 'facilityName',
            key: 'facilityName',
            width: 200,
            render: (_, record) => (
                <span style={{ paddingLeft: (record.depth || 1) * 15 }}>
                    {record.facilityName}
                </span>
            )
        },
        // Dynamic columns for consumables can be too many. 
        // Better to have one column "Consumables" with checkboxes wrapped?
        // Or if consumables are few (e.g. < 10), columns are fine.
        // Let's assume few for now or use a scrollable area.
        ...(consumableList?.map(c => ({
            title: c.consumableName,
            key: `consumable_${c.consumableId}`,
            width: 100,
            align: 'center' as const,
            render: (_: any, record: FacilityConsumableMappingDTO) => {
                const checked = record.consumableIds?.includes(c.consumableId!);
                return (
                    <Checkbox 
                        checked={checked}
                        onChange={(e) => onCheckChange(record.facilityId, c.consumableId!, e.target.checked)}
                    />
                );
            }
        })) || [])
    ];

    return (
        <Card title="시설-소모품 매핑 관리" extra={
            <Button 
                type="primary" 
                icon={<SaveOutlined />} 
                onClick={handleSave}
                disabled={!selectedAssetId || mappings.length === 0}
                loading={saveMutation.isPending}
            >
                저장
            </Button>
        }>
            <Space style={{ marginBottom: 16 }}>
                <span style={{ fontWeight: 'bold' }}>건물 선택:</span>
                <Select 
                    style={{ width: 300 }} 
                    placeholder="건물(계약)을 선택하세요"
                    onChange={handleAssetChange}
                    value={selectedAssetId}
                    showSearch
                    optionFilterProp="children"
                >
                    {assetData?.map(asset => (
                        <Option key={asset.assetMasterId} value={asset.assetMasterId}>
                            {asset.buildingAddress} {asset.buildingAddressDetail}
                        </Option>
                    ))}
                </Select>
            </Space>

            <Table 
                columns={columns}
                dataSource={mappings}
                rowKey="facilityId"
                pagination={false}
                loading={isFetching}
                scroll={{ x: 'max-content', y: 600 }}
                size="middle"
                bordered
            />
        </Card>
    );
};

export default FacilityConsumableMapPage;
