import React, { type ReactNode } from 'react';
import { Card, Button, Select } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';

const { Option } = Select;

/**
 * 공통 검색 필터 바 컴포넌트
 * 스케줄관리 페이지의 검색란 구조를 기반으로 만든 반응형 검색 필터 바
 * n개씩 보기 셀렉트박스 기능 포함
 */
interface SearchFilterBarProps {
    /** 검색 필터 요소들 (Input, Select, DatePicker 등) */
    children: ReactNode;
    /** 검색 버튼 클릭 핸들러 */
    onSearch?: () => void;
    /** 초기화 버튼 클릭 핸들러 */
    onReset?: () => void;
    /** 검색 버튼 표시 여부 (기본: true) */
    showSearchButton?: boolean;
    /** 초기화 버튼 표시 여부 (기본: true) */
    showResetButton?: boolean;
    /** 페이지 크기 (n개씩 보기) */
    pageSize?: number;
    /** 페이지 크기 변경 핸들러 */
    onPageSizeChange?: (size: number) => void;
    /** 페이지 크기 옵션 (기본: [10, 20, 50, 100]) */
    pageSizeOptions?: number[];
    /** 페이지 크기 셀렉트박스 표시 여부 (기본: true) */
    showPageSize?: boolean;
    /** 추가 스타일 */
    style?: React.CSSProperties;
}

const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
    children,
    onSearch,
    onReset,
    showSearchButton = true,
    showResetButton = true,
    pageSize,
    onPageSizeChange,
    pageSizeOptions = [10, 20, 50, 100],
    showPageSize = true,
    style
}) => {
    return (
        <Card 
            type="inner" 
            style={{ marginBottom: 16, ...style }} 
            bodyStyle={{ padding: '12px 24px' }}
        >
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                gap: '16px',
            }}>
                {/* 왼쪽: 검색 필터들 + 버튼들 */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1, alignItems: 'center' }}>
                    {children}
                    
                    {showSearchButton && onSearch && (
                        <Button 
                            type="primary" 
                            icon={<SearchOutlined />}
                            onClick={onSearch}
                        >
                            검색
                        </Button>
                    )}
                    {showResetButton && onReset && (
                        <Button 
                            icon={<ReloadOutlined />}
                            onClick={onReset}
                        >
                            초기화
                        </Button>
                    )}
                </div>
                
                {/* 오른쪽: n개씩 보기만 */}
                {showPageSize && pageSize && onPageSizeChange && (
                    <Select 
                        value={pageSize} 
                        onChange={onPageSizeChange}
                        style={{ width: 110, flexShrink: 0 }}
                    >
                        {pageSizeOptions.map(size => (
                            <Option key={size} value={size}>{size}개 보기</Option>
                        ))}
                    </Select>
                )}
            </div>
        </Card>
    );
};

export default SearchFilterBar;
