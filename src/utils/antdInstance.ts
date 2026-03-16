import { message, notification, Modal } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import type { NotificationInstance } from 'antd/es/notification/interface';
import type { ModalStaticFunctions } from 'antd/es/modal/confirm';

/**
 * Ant Design의 App 컴포넌트 내부에서 생성된 인스턴스를
 * 외부(apiClient 등)에서도 사용할 수 있도록 공유하는 유틸리티입니다.
 */
class AntdInstance {
    public message: MessageInstance = message;
    public notification: NotificationInstance = notification;
    public modal: Omit<ModalStaticFunctions, 'warn'> = Modal;

    public setInstances(
        messageApi: MessageInstance,
        notificationApi: NotificationInstance,
        modalApi: Omit<ModalStaticFunctions, 'warn'>
    ) {
        this.message = messageApi;
        this.notification = notificationApi;
        this.modal = modalApi;
    }
}

export const antdInstance = new AntdInstance();
