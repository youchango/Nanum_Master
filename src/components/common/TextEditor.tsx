import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import { Button, Space, message } from 'antd';
import {
    BoldOutlined,
    ItalicOutlined,
    StrikethroughOutlined,
    UnorderedListOutlined,
    OrderedListOutlined,
    PictureOutlined
} from '@ant-design/icons';
import './TextEditor.css'; // We will create this for basic styling

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const UPLOAD_ENDPOINT = `${BASE_URL}/common/upload`;

interface TextEditorProps {
    value?: string;
    onChange?: (data: string) => void;
    placeholder?: string;
}

const MenuBar = ({ editor }: { editor: any }) => {
    if (!editor) {
        return null;
    }

    const handleImageUpload = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e: any) => {
            const file = e.target.files[0];
            if (file) {
                const formData = new FormData();
                formData.append('upload', file);
                formData.append('type', 'editor');

                try {
                    const token = localStorage.getItem('accessToken');
                    const headers: HeadersInit = {};
                    if (token) {
                        headers['Authorization'] = `Bearer ${token}`;
                    }

                    const response = await fetch(UPLOAD_ENDPOINT, {
                        method: 'POST',
                        headers,
                        body: formData,
                    });

                    const data = await response.json();
                    if (response.ok && data.url) {
                        editor.chain().focus().setImage({ src: data.url }).run();
                    } else {
                        message.error('이미지 업로드에 실패했습니다.');
                    }
                } catch (error) {
                    console.error('Upload Error:', error);
                    message.error('이미지 업로드 중 오류가 발생했습니다.');
                }
            }
        };
        input.click();
    };

    return (
        <Space wrap style={{ padding: '8px', borderBottom: '1px solid #d9d9d9', backgroundColor: '#fafafa', width: '100%' }}>
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleBold().run()}
                type={editor.isActive('bold') ? 'primary' : 'default'}
                icon={<BoldOutlined />}
            />
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                type={editor.isActive('italic') ? 'primary' : 'default'}
                icon={<ItalicOutlined />}
            />
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                type={editor.isActive('strike') ? 'primary' : 'default'}
                icon={<StrikethroughOutlined />}
            />
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                type={editor.isActive('heading', { level: 2 }) ? 'primary' : 'default'}
            >
                H1
            </Button>
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                type={editor.isActive('heading', { level: 3 }) ? 'primary' : 'default'}
            >
                H2
            </Button>
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                type={editor.isActive('bulletList') ? 'primary' : 'default'}
                icon={<UnorderedListOutlined />}
            />
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                type={editor.isActive('orderedList') ? 'primary' : 'default'}
                icon={<OrderedListOutlined />}
            />
            <Button
                size="small"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                type={editor.isActive('blockquote') ? 'primary' : 'default'}
            >
                인용
            </Button>
            <Button size="small" onClick={handleImageUpload} icon={<PictureOutlined />}>
                이미지 삽입
            </Button>
        </Space>
    );
};

const TextEditor: React.FC<TextEditorProps> = ({ value, onChange, placeholder }) => {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Image,
            Placeholder.configure({
                placeholder: placeholder || '내용을 입력하세요...',
            }),
        ],
        content: value || '',
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            onChange?.(html);
        },
    });

    // Update editor content when value prop changes externally (e.g. form reset or initial load)
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            // Prevent recursive updates by checking if content actually differs
            // Empty value handling
            if (!value && editor.getHTML() === '<p></p>') {
                return;
            }
            editor.commands.setContent(value || '');
        }
    }, [value, editor]);

    return (
        <div className="tiptap-editor-wrapper" style={{ border: '1px solid #d9d9d9', borderRadius: '6px', overflow: 'hidden' }}>
            <MenuBar editor={editor} />
            <EditorContent editor={editor} className="tiptap-content" />
        </div>
    );
};

export default TextEditor;
