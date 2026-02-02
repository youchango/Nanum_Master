import React from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

// API Upload Endpoint
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const UPLOAD_ENDPOINT = `${BASE_URL}/common/upload`;

interface TextEditorProps {
    value: string;
    onChange: (data: string) => void;
    placeholder?: string;
}

class MyUploadAdapter {
    loader: any;

    constructor(loader: any) {
        // The file loader instance to use during the upload.
        this.loader = loader;
    }

    // Starts the upload process.
    upload() {
        return this.loader.file
            .then((file: File) => new Promise((resolve, reject) => {
                this._initRequest();
                this._initListeners(resolve, reject, file);
                this._sendRequest(file);
            }));
    }

    // Aborts the upload process.
    abort() {
        if (this.xhr) {
            this.xhr.abort();
        }
    }

    xhr: any;

    // Initializes the XMLHttpRequest object using the URL passed to the constructor.
    _initRequest() {
        const xhr = this.xhr = new XMLHttpRequest();

        xhr.open('POST', UPLOAD_ENDPOINT, true);
        xhr.responseType = 'json';
        
        // Add Authorization header if token exists
        const token = localStorage.getItem('accessToken');
        if (token) {
            xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
    }

    // Initializes XMLHttpRequest listeners.
    _initListeners(resolve: any, reject: any, file: File) {
        const xhr = this.xhr;
        const loader = this.loader;
        const genericErrorText = `Couldn't upload file: ${file.name}.`;

        xhr.addEventListener('error', () => reject(genericErrorText));
        xhr.addEventListener('abort', () => reject());
        xhr.addEventListener('load', () => {
            const response = xhr.response;

            if (!response || response.error) {
                return reject(response && response.error ? response.error.message : genericErrorText);
            }

            // If the upload is successful, resolve the upload promise with an object containing
            // at least the "default" URL, pointing to the image on the server.
            resolve({
                default: response.url
            });
        });

        if (xhr.upload) {
            xhr.upload.addEventListener('progress', (evt: any) => {
                if (evt.lengthComputable) {
                    loader.uploadTotal = evt.total;
                    loader.uploaded = evt.loaded;
                }
            });
        }
    }

    // Prepares the data and sends the request.
    _sendRequest(file: File) {
        // Prepare the form data.
        const data = new FormData();

        data.append('upload', file);
        data.append('type', 'editor'); // Optional type param

        // Send the request.
        this.xhr.send(data);
    }
}

function MyCustomUploadAdapterPlugin(editor: any) {
    editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => {
        // Configure the URL to the upload script in your back-end here!
        return new MyUploadAdapter(loader);
    };
}

const TextEditor: React.FC<TextEditorProps> = ({ value, onChange, placeholder }) => {
    return (
        <div className="ck-content">
            <CKEditor
                editor={ClassicEditor as any}
                data={value || ''}
                config={{
                    placeholder: placeholder,
                    extraPlugins: [MyCustomUploadAdapterPlugin],
                    // Customize toolbar as needed
                    toolbar: [
                        'heading', '|',
                        'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                        'imageUpload', 'insertTable', 'mediaEmbed', '|',
                        'undo', 'redo'
                    ]
                }}
                onChange={(_, editor) => {
                    const data = editor.getData();
                    onChange(data);
                }}
            />
            <style>{`
                .ck-editor__editable_inline {
                    min-height: 300px;
                }
            `}</style>
        </div>
    );
};

export default TextEditor;
