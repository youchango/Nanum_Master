import React, { useMemo } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Ensure this path is correct

interface SitePolicyEditorProps {
    value: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
}

const SitePolicyEditor: React.FC<SitePolicyEditorProps> = ({ value, onChange, readOnly = false }) => {

    const modules = useMemo(() => ({
        toolbar: readOnly ? false : [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['link', 'image'],
            ['clean']
        ],
    }), [readOnly]);

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike', 'blockquote',
        'list', 'bullet',
        'link', 'image'
    ];

    return (
        <div style={{ marginBottom: '50px' }}>
            <ReactQuill
                theme="snow"
                value={value || ''}
                onChange={onChange}
                modules={modules}
                formats={formats}
                readOnly={readOnly}
                style={{ height: '400px' }}
            />
        </div>
    );
};

export default SitePolicyEditor;
