import React from 'react';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface CommonTableProps<T> {
    columns: ColumnsType<T>;
    dataSource: T[];
    rowKey: string | ((record: T) => string);
    loading?: boolean;
    currentPage: number;
    pageSize: number;
    totalCount: number;
    onPageChange: (page: number) => void;
    onRow?: (record: T) => React.HTMLAttributes<HTMLElement>;
    scroll?: { x?: number | string | true; y?: number | string };
    rowSelection?: any;
    expandable?: any;
}

const CommonTable = <T extends object>({
    columns,
    dataSource,
    rowKey,
    loading = false,
    currentPage,
    pageSize,
    totalCount,
    onPageChange,
    onRow,
    scroll = { x: 'max-content' }, // Default to horizontal scroll for responsiveness
    rowSelection,
    expandable
}: CommonTableProps<T>) => {
    // 모든 컬럼에 ellipsis 자동 적용 (이미 설정된 경우 유지)
    const enhancedColumns = columns.map(col => ({
        ...col,
        ellipsis: col.ellipsis !== undefined ? col.ellipsis : {
            showTitle: true, // 호버 시 기본 브라우저 툴팁 표시
        }
    }));

    return (
        <Table<T>
            columns={enhancedColumns}
            dataSource={dataSource}
            rowKey={rowKey}
            loading={loading}
            rowSelection={rowSelection}
            pagination={{
                current: currentPage,
                pageSize: pageSize,
                total: totalCount,
                onChange: onPageChange,
                showSizeChanger: false, // Page size handled externally in current design
                placement: ['bottomCenter'],
                showTotal: (total) => `Total ${total} items`
            }}
            onRow={onRow}
            expandable={expandable}
            bordered
            size="middle"
            scroll={scroll}
        />
    );
};

export default CommonTable;
