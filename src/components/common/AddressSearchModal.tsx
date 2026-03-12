import React from 'react';
import { Modal } from 'antd';
import DaumPostcodeEmbed from 'react-daum-postcode';

interface AddressSearchModalProps {
    open: boolean;
    onCancel: () => void;
    onComplete: (data: { zipcode: string; address: string }) => void;
}

const AddressSearchModal: React.FC<AddressSearchModalProps> = ({ open, onCancel, onComplete }) => {
    
    const handleComplete = (data: any) => {
        let fullAddress = data.address;
        let extraAddress = '';

        if (data.addressType === 'R') {
            if (data.bname !== '') {
                extraAddress += data.bname;
            }
            if (data.buildingName !== '') {
                extraAddress += (extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName);
            }
            fullAddress += (extraAddress !== '' ? ` (${extraAddress})` : '');
        }

        onComplete({
            zipcode: data.zonecode,
            address: fullAddress
        });
        onCancel();
    };

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            footer={null}
            title="주소 검색"
            width={500}
            destroyOnHidden
        >
            <DaumPostcodeEmbed onComplete={handleComplete} style={{ height: '450px' }} />
        </Modal>
    );
};

export default AddressSearchModal;
