import React from 'react';
import { Input, type InputProps } from 'antd';

interface PhoneNumberInputProps extends Omit<InputProps, 'onChange'> {
    value?: string;
    onChange?: (value: string) => void;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({ value, onChange, ...props }) => {
    
    const formatPhoneNumber = (input: string) => {
        const cleanInput = input.replace(/[^0-9]/g, '');
        let formatted = cleanInput;

        if (cleanInput.length > 3 && cleanInput.length <= 7) {
            formatted = `${cleanInput.slice(0, 3)}-${cleanInput.slice(3)}`;
        } else if (cleanInput.length > 7) {
            formatted = `${cleanInput.slice(0, 3)}-${cleanInput.slice(3, 7)}-${cleanInput.slice(7, 11)}`;
        }

        return formatted;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        const formatted = formatPhoneNumber(val);
        // If backspace was pressed and it deleted a hyphen, we might need special handling? 
        // Simple formatting usually works fine for standard Korean mobile numbers.
        onChange?.(formatted);
    };

    return (
        <Input
            {...props}
            value={value}
            onChange={handleChange}
            maxLength={13} // 010-1234-5678 is 13 chars
            placeholder={props.placeholder || "010-1234-5678"}
        />
    );
};

export default PhoneNumberInput;
