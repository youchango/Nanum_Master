import React, { useState } from 'react';
import { Upload, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';

interface ImageUploaderProps {
    value?: UploadFile[];
    onChange?: (fileList: UploadFile[]) => void;
    maxCount?: number;
    referenceType?: string;
    referenceId?: string;
}

const getBase64 = (file: RcFile): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
    value = [], 
    onChange, 
    maxCount = 5,
    referenceType = 'PRODUCT',
    referenceId = 'TEMP'
}) => {
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [previewTitle, setPreviewTitle] = useState('');

    const handleCancel = () => setPreviewOpen(false);

    const handlePreview = async (file: UploadFile) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj as RcFile);
        }
        setPreviewImage(file.url || (file.preview as string));
        setPreviewOpen(true);
        setPreviewTitle(file.name || file.url!.substring(file.url!.lastIndexOf('/') + 1));
    };

    const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
        // 업로드 성공 시 반환된 fileId를 uid로 설정
        const processedList = newFileList.map(file => {
            if (file.status === 'done' && file.response && file.response.data) {
                return {
                    ...file,
                    uid: file.response.data.fileId,
                    url: file.response.data.path // 또는 풀 URL
                };
            }
            return file;
        });
        onChange?.(processedList);
    };

    const uploadButton = (
        <div>
            <PlusOutlined />
            <div style={{ marginTop: 8 }}>Upload</div>
        </div>
    );

    return (
        <>
            <Upload
                action="/api/v1/files/upload"
                data={{
                    referenceType,
                    referenceId
                }}
                name="file"
                listType="picture-card"
                fileList={value}
                onPreview={handlePreview}
                onChange={handleChange}
                maxCount={maxCount}
                withCredentials={true}
            >
                {value.length >= maxCount ? null : uploadButton}
            </Upload>
            <Modal open={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel}>
                <img alt="example" style={{ width: '100%' }} src={previewImage} />
            </Modal>
        </>
    );
};

export default ImageUploader;
