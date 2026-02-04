import React from 'react';
import { Switch, type SwitchProps } from 'antd';

export interface StatusSwitchProps extends Omit<SwitchProps, 'checked' | 'onChange'> {
    checked: boolean;
    onChange: (checked: boolean) => void;
    activeText?: string;
    inactiveText?: string;
}

const StatusSwitch: React.FC<StatusSwitchProps> = ({
    checked,
    onChange,
    activeText = '사용',
    inactiveText = '미사용',
    ...props
}) => {
    return (
        <Switch
            checked={checked}
            onChange={onChange}
            checkedChildren={activeText}
            unCheckedChildren={inactiveText}
            {...props}
        />
    );
};

export default StatusSwitch;
