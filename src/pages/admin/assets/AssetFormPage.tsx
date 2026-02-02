import React, { useEffect } from 'react';
import { 
    Form, Input, Button, DatePicker, Select, Card, 
    Typography, Divider, Space, InputNumber, Row, Col, message, Checkbox 
} from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getContractFormData, createAsset, updateAsset, getAssetDetail, getCodesByType, getMemberList, type AssetMasterDTO } from '../../../services/adminService';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

// 주차 선택 컴포넌트
const WeekSelector: React.FC<{ value?: number[]; onChange?: (value: number[]) => void }> = ({ value = [], onChange }) => {
    const allWeeks = [1, 2, 3, 4, 5];
    const isAllSelected = allWeeks.every(w => value.includes(w));

    const onCheckAllChange = (e: any) => {
        onChange?.(e.target.checked ? [0, ...allWeeks] : []);
    };

    const onGroupChange = (checkedValues: number[]) => {
        const sorted = [...checkedValues].sort();
        // 모든 주차가 선택되었는지 확인
        const allChecked = allWeeks.every(w => sorted.includes(w));
        
        if (allChecked) {
            onChange?.([0, ...sorted]);
        } else {
            // 0(매주) 제거
            onChange?.(sorted.filter(v => v !== 0));
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Checkbox checked={isAllSelected} onChange={onCheckAllChange}>
                매주
            </Checkbox>
            <Checkbox.Group 
                options={[
                    { label: '1주차', value: 1 },
                    { label: '2주차', value: 2 },
                    { label: '3주차', value: 3 },
                    { label: '4주차', value: 4 },
                    { label: '5주차', value: 5 },
                ]} 
                value={value.filter(v => v !== 0)} 
                onChange={onGroupChange} 
            />
        </div>
    );
};

// 요일 선택 컴포넌트
const DaySelector: React.FC<{ value?: string[]; onChange?: (value: string[]) => void }> = ({ value = [], onChange }) => {
    const allDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const isAllSelected = allDays.every(d => value.includes(d));

    const onCheckAllChange = (e: any) => {
        onChange?.(e.target.checked ? ['ALL', ...allDays] : []);
    };

    const onGroupChange = (checkedValues: string[]) => {
        // 모든 요일이 선택되었는지 확인
        const allChecked = allDays.every(d => checkedValues.includes(d));
        
        if (allChecked) {
            onChange?.(['ALL', ...checkedValues]);
        } else {
            onChange?.(checkedValues.filter(v => v !== 'ALL'));
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Checkbox checked={isAllSelected} onChange={onCheckAllChange}>
                매일
            </Checkbox>
            <Checkbox.Group 
                options={[
                    { label: '월(MON)', value: 'MON' },
                    { label: '화(TUE)', value: 'TUE' },
                    { label: '수(WED)', value: 'WED' },
                    { label: '목(THU)', value: 'THU' },
                    { label: '금(FRI)', value: 'FRI' },
                    { label: '토(SAT)', value: 'SAT' },
                    { label: '일(SUN)', value: 'SUN' },
                ]} 
                value={value.filter(v => v !== 'ALL')} 
                onChange={onGroupChange} 
            />
        </div>
    );
};

const AssetFormPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const serviceIdParam = queryParams.get('serviceId');
    const assetIdParam = queryParams.get('assetId'); // Add assetId param

    const [form] = Form.useForm();
    const queryClient = useQueryClient(); // Add queryClient
    
    // Fetch Initial Data for Creation (if serviceId exists)
    const { data: initialData } = useQuery({
        queryKey: ['contractFormData', serviceIdParam],
        queryFn: () => getContractFormData(Number(serviceIdParam)),
        enabled: !!serviceIdParam && !assetIdParam, // Disable if assetId exists
        select: (res) => res.data.data
    });

    // Fetch Asset Detail for Edit (if assetId exists)
    const { data: assetDetailData } = useQuery({
        queryKey: ['assetDetail', assetIdParam],
        queryFn: () => getAssetDetail(Number(assetIdParam)),
        enabled: !!assetIdParam,
        select: (res) => res.data.data
    });

    // Fetch Member List
    const { data: memberData } = useQuery({
        queryKey: ['memberList'],
        queryFn: () => getMemberList({}),
        select: (res) => res.data.data
    });

    // Fetch Building Types from Code Table
    const { data: buildingTypes } = useQuery({
        queryKey: ['codes', 'BUILDING_TYPE'],
        queryFn: () => getCodesByType('BUILDING_TYPE'),
        select: (res) => res.data.data
    });

    // Fetch Service Types from Code Table
    const { data: serviceTypes } = useQuery({
        queryKey: ['codes', 'SERVICE_TYPE'],
        queryFn: () => getCodesByType('SERVICE_TYPE'),
        select: (res) => res.data.data
    });

    // Create Mutation
    const createMutation = useMutation({
        mutationFn: (data: AssetMasterDTO) => createAsset(data),
        onSuccess: () => {
            message.success('계약이 성공적으로 등록되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['assetList'] });
            navigate('/admin/assets');
        },
        onError: () => {
            message.error('계약 등록 실패');
        }
    });

    // Update Mutation
    const updateMutation = useMutation({
        mutationFn: (data: AssetMasterDTO) => updateAsset(Number(assetIdParam), data),
        onSuccess: () => {
            message.success('계약이 성공적으로 수정되었습니다.');
            queryClient.invalidateQueries({ queryKey: ['assetList'] });
            navigate('/admin/assets');
        },
        onError: () => {
            message.error('계약 수정 실패');
        }
    });

    // Handle Initial Data for Creation
    useEffect(() => {
        // serviceTypes가 로드된 후(옵션이 준비된 후)에 값을 세팅해야 코드가 아닌 명칭이 보임
        if (initialData?.assetMasterDTO && !assetIdParam && serviceTypes && serviceTypes.length > 0) {
            const data = initialData.assetMasterDTO;
            const rawServiceType = initialData.serviceType;
            
            let parsedServiceTypes: string[] = [];
            try {
                if (rawServiceType && rawServiceType.startsWith('[')) {
                    // JSON 배열 형태인 경우 파싱
                    const parsed = JSON.parse(rawServiceType);
                    parsedServiceTypes = parsed.map((item: any) => String(item.code));
                } else if (rawServiceType) {
                    // 단일 값인 경우
                    parsedServiceTypes = [String(rawServiceType)];
                }
            } catch (e) {
                console.error("Failed to parse serviceType:", e);
                parsedServiceTypes = rawServiceType ? [String(rawServiceType)] : [];
            }
            
            // 서비스 타입 개수만큼 assetDetails 생성
            const assetDetails = parsedServiceTypes.map((code) => ({
                serviceTypeCode: code,
                detailName: '', // 사용자 입력 필요
                cycleType: 'REGULAR', // Default
                billingType: 'MONTHLY', // Default
                personnelCount: 1,    // Default
                serviceCost: 0,
                weekSelections: [0], // Default ALL
                daySelections: [],
                contractStartDate: dayjs(), // Default Today
                contractEndDate: dayjs().add(1, 'year').subtract(1, 'day'), // Default 1 Year
                visitTimeSlot: null // Default
            }));
            
            form.setFieldsValue({
                memberId: data.memberId,
                zipcode: data.zipcode,
                buildingAddress: data.buildingAddress,
                buildingAddressDetail: data.buildingAddressDetail,
                buildingType: data.buildingType,
                buildingName: data.buildingName, 
                assetDetails: assetDetails
            });
        }
    }, [initialData, form, assetIdParam, serviceTypes]);

    // Handle Asset Detail for Edit
    useEffect(() => {
        if (assetDetailData) {
            const data = assetDetailData;
            
            const transformedDetails = data.assetDetails?.map((detail: any) => {
                const serviceDays = detail.serviceDays || [];
                const weekSelections = serviceDays.map((d: any) => d.weekNumber);
                const daySelections = serviceDays.map((d: any) => d.visitDay);
                
                // unique values
                const uniqueWeeks = Array.from(new Set(weekSelections));
                const uniqueDays = Array.from(new Set(daySelections));
                
                return {
                    assetDetailId: detail.assetDetailId, // ID 매핑 추가 (개별 업데이트용)
                    detailName: detail.detailName,
                    contractStartDate: detail.contractStartDate ? dayjs(detail.contractStartDate) : null,
                    contractEndDate: detail.contractEndDate ? dayjs(detail.contractEndDate) : null,
                    serviceTypeCode: String(detail.serviceTypeCode), // Ensure string for Select
                    cycleType: detail.cycleType || 'REGULAR',
                    billingType: detail.billingType,
                    personnelCount: detail.personnelCount,
                    serviceCost: detail.serviceCost,
                    weekSelections: uniqueWeeks.length > 0 ? uniqueWeeks : [],
                    daySelections: uniqueDays.length > 0 ? uniqueDays : [],
                    memo: detail.memo, // 관리자 메모 필드 추가
                    visitTimeSlot: detail.visitTimeSlot, // 희망 방문 시간대 (수정 시)
                };
            });

            form.setFieldsValue({
                memberId: data.memberId,
                zipcode: data.zipcode,
                buildingAddress: data.buildingAddress,
                buildingAddressDetail: data.buildingAddressDetail,
                buildingType: data.buildingType,
                buildingName: data.buildingName,
                // Master contract dates removed
                assetDetails: transformedDetails
            });
        }
    }, [assetDetailData, form]);

    const onFinish = (values: any) => {
        // Transform Form Values to DTO
        const payload: AssetMasterDTO = {
            memberId: values.memberId, // Should be number
            serviceId: serviceIdParam ? Number(serviceIdParam) : undefined,
            buildingType: values.buildingType,
            buildingName: values.buildingName, 
            zipcode: values.zipcode,
            buildingAddress: values.buildingAddress,
            buildingAddressDetail: values.buildingAddressDetail,
            // Master date fields removed
            assetDetails: values.assetDetails.map((d: any) => {
                // 주차와 요일 조합하여 ServiceDays 생성
                const weeks = d.weekSelections || [];
                const days = d.daySelections || [];
                const serviceDays: { weekNumber: number; visitDay: string }[] = [];

                // 0(매주)과 'ALL'(매일) 처리:
                // If 0 is selected, expand to 1..5. If ALL is selected, expand to MON..SUN.
                // Helper defined in Selector component handles UI, but values here are numbers/strings.
                // But wait, the Selector component `onChange` emits `[0, 1, 2, 3, ...]` if Use All is checked.
                // So filtering 0 out is enough. Same for ALL.
                


                let targetWeeks: number[] = weeks.filter((w: number) => w !== 0);
                // If 0 is present, it means ALL weeks were selected, so we should ensure we have 1-5??
                // Actually the Selector logic:
                // onChange([0, ...allWeeks]) -> so values contain 1,2,3,4,5 ALREADY. 
                // We just need to filter out 0.
                
                let targetDays: string[] = days.filter((day: string) => day !== 'ALL');
                // Same for days.

                targetWeeks.forEach((w: number) => {
                    targetDays.forEach((day: string) => {
                        serviceDays.push({ weekNumber: w, visitDay: day });
                    });
                });

                return {
                    assetDetailId: d.assetDetailId, // ID 포함 (개별 업데이트용)
                    detailName: d.detailName, // 상세 명칭
                    contractStartDate: d.contractStartDate ? d.contractStartDate.format('YYYY-MM-DD') : null,
                    contractEndDate: d.contractEndDate ? d.contractEndDate.format('YYYY-MM-DD') : null,
                    serviceTypeCode: Number(d.serviceTypeCode),
                    cycleType: d.cycleType,
                    serviceCost: d.serviceCost,
                    billingType: d.billingType,
                    personnelCount: d.personnelCount,
                    memo: d.memo, // 관리자 메모
                    visitTimeSlot: d.visitTimeSlot, // 희망 방문 시간대
                    serviceDays: serviceDays
                };
            })
        };
        
        if (assetIdParam) {
            updateMutation.mutate(payload);
        } else {
            createMutation.mutate(payload);
        }
    };

    return (
        <Card title={assetIdParam ? "계약 정보 수정" : "신규 계약 등록"}>
            <Form 
                form={form} 
                layout="vertical" 
                onFinish={onFinish}
                initialValues={{ buildingType: 'COMMERCIAL' }}
            >
                <Title level={5}>기본 정보</Title>
                
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item 
                            name="memberId" 
                            label="회원 선택" 
                            rules={[{ required: true, message: '회원을 선택해주세요' }]}
                        >
                            <Select 
                                placeholder="회원을 선택하세요" 
                                showSearch 
                                optionFilterProp="children"
                                disabled={!!serviceIdParam || !!assetIdParam} // 서비스 접수나 수정 모드에서는 변경 불가
                            >
                                {memberData?.memberList?.map((member: any) => (
                                    <Option key={member.memberId} value={member.memberId}>
                                        {member.memberName} ({member.memberLogin})
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item name="buildingType" label="건물 유형" rules={[{ required: true }]}>
                            <Select>
                                {buildingTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                    <Option key={code.codeId} value={String(code.codeId)}>{code.codeName}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={24}>
                        <Form.Item name="buildingName" label="건물명" rules={[{ required: true, message: '건물명을 입력해주세요' }]}>
                            <Input placeholder="건물명을 입력하세요" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={24}>
                        <Form.Item name="buildingName" label="건물명" rules={[{ required: true, message: '건물명을 입력해주세요' }]}>
                            <Input placeholder="건물명을 입력하세요" />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={16}>
                    <Col span={6}>
                        <Form.Item name="zipcode" label="우편번호"><Input /></Form.Item>
                    </Col>
                    <Col span={9}>
                        <Form.Item name="buildingAddress" label="주소"><Input /></Form.Item>
                    </Col>
                    <Col span={9}>
                        <Form.Item name="buildingAddressDetail" label="상세주소"><Input /></Form.Item>
                    </Col>
                </Row>

                <Divider />
                
                {/* Master Contract Period Removed from UI */}

                <Title level={5}>계약 상세 (과업)</Title>
                <Form.List name="assetDetails">
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map(({ key, name, ...restField }) => (
                                <Card 
                                    key={key} 
                                    type="inner" 
                                    title={`서비스 #${name + 1}`} 
                                    extra={<Button danger type="text" onClick={() => remove(name)}>삭제</Button>}
                                    style={{ marginBottom: 16 }}
                                >
                                    <Row gutter={16}>
                                        <Col span={24}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'detailName']}
                                                label="상세 명칭 (예: 1호기, 본관 청소)"
                                                rules={[{ required: true, message: '상세 명칭을 입력해주세요' }]}
                                            >
                                                <Input placeholder="서비스 상세 명칭을 입력하세요" />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'contractStartDate']}
                                                label="계약 시작일"
                                                rules={[{ required: true, message: '시작일을 선택해주세요' }]}
                                            >
                                                <DatePicker style={{ width: '100%' }} />
                                            </Form.Item>
                                        </Col>
                                        <Col span={12}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'contractEndDate']}
                                                label="계약 종료일"
                                                rules={[{ required: true, message: '종료일을 선택해주세요' }]}
                                            >
                                                <DatePicker style={{ width: '100%' }} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row gutter={16}>
                                        <Col span={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'serviceTypeCode']}
                                                label="서비스 타입"
                                                rules={[{ required: true }]}
                                            >
                                                <Select>
                                                    {serviceTypes?.filter((code: any) => code.depth === 2).map((code: any) => (
                                                        <Option key={code.codeId} value={String(code.codeId)}>{code.codeName}</Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'cycleType']}
                                                label="서비스 주기"
                                                initialValue="REGULAR"
                                                rules={[{ required: true }]}
                                            >
                                                <Select>
                                                    <Option value="REGULAR">정기</Option>
                                                    <Option value="ONE_TIME">1회성 (단기)</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'billingType']}
                                                label="과금 방식"
                                                initialValue="MONTHLY"
                                                rules={[{ required: true }]}
                                            >
                                                <Select>
                                                    <Option value="PER_VISIT">방문당</Option>
                                                    <Option value="MONTHLY">월정액</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col span={6}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'personnelCount']}
                                                label="필요 인원"
                                                initialValue={1}
                                                rules={[{ required: true }]}
                                            >
                                                <InputNumber min={1} style={{ width: '100%' }} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'serviceCost']}
                                                label="비용 (월/원)"
                                                rules={[{ required: true }]}
                                            >
                                                <InputNumber 
                                                    style={{ width: '100%' }} 
                                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                />
                                            </Form.Item>
                                        </Col>
                                        <Col span={12}>
                                            <Form.Item
                                                {...restField}
                                                name={[name, 'visitTimeSlot']}
                                                label="희망 방문 시간대"
                                            >
                                                <Select placeholder="시간대 선택 (미지정 시 자동 배정)">
                                                    <Option value="DAWN">새벽 (04:00~09:00)</Option>
                                                    <Option value="MORNING">오전 (09:00~13:00)</Option>
                                                    <Option value="AFTERNOON">오후 (13:00~18:00)</Option>
                                                    <Option value="NIGHT">야간 (18:00~24:00)</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                    </Row>

                                    <Divider dashed />
                                    
                                    <Typography.Text strong>방문 일정 설정</Typography.Text>
                                    <div style={{ marginTop: 8 }}>
                                        <Form.Item
                                            {...restField}
                                            name={[name, 'weekSelections']}
                                            label="주차 선택"
                                        >
                                            <WeekSelector />
                                        </Form.Item>
                                        <Form.Item
                                            {...restField}
                                            name={[name, 'daySelections']}
                                            label="요일 선택"
                                        >
                                             <DaySelector />
                                        </Form.Item>
                                    </div>
                                    <div style={{ marginTop: 8 }}>
                                        <Form.Item
                                            {...restField}
                                            name={[name, 'memo']}
                                            label="관리자 메모"
                                        >
                                            <Input.TextArea rows={2} placeholder="특이사항을 입력하세요." />
                                        </Form.Item>
                                    </div>

                                </Card>
                            ))}
                            <Button type="dashed" onClick={() => add({
                                cycleType: 'REGULAR',
                                billingType: 'MONTHLY',
                                personnelCount: 1,
                                weekSelections: [0], // Default ALL
                                contractStartDate: dayjs(), // Default Today
                                contractEndDate: dayjs().add(1, 'year').subtract(1, 'day') // Default 1 Year
                            })} block>
                                + 서비스 추가
                            </Button>
                        </>
                    )}
                </Form.List>

                <div style={{ marginTop: 24, textAlign: 'center' }}>
                    <Space>
                        <Button onClick={() => navigate(-1)}>취소</Button>
                        <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                            {assetIdParam ? '계약 수정하기' : '계약 등록하기'}
                        </Button>
                    </Space>
                </div>
            </Form>
        </Card>
    );
};

export default AssetFormPage;
