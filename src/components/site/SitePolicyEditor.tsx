import React from 'react';
import TextEditor from '@/components/common/TextEditor';
interface SitePolicyEditorProps {
    value: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
}

const SitePolicyEditor: React.FC<SitePolicyEditorProps> = ({ value, onChange, readOnly = false }) => {
    // Tiptap 기반 TextEditor는 readOnly 속성을 직접 지원하지 않으므로 (현재 props 기준)
    // 읽기 전용 상태일 경우 포인터 이벤트를 막거나 시각적 스타일로 제어합니다.
    return (
        <div style={{ marginBottom: '50px', pointerEvents: readOnly ? 'none' : 'auto', opacity: readOnly ? 0.7 : 1 }}>
            <TextEditor
                value={value || ''}
                onChange={onChange}
                placeholder={readOnly ? "권한이 없습니다." : "정책 내용을 입력하세요..."}
            />
        </div>
    );
};

export default SitePolicyEditor;
