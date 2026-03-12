import React, { useState, useEffect } from 'react';
import { Modal, Tree, message, Spin } from 'antd';
import type { AuthGroup } from '@/services/admin/manager/authGroupService';
import { getAssignedMenuSeqs, updateAuthGroupMenus } from '@/services/admin/manager/authGroupService';
import type { MenuInfo } from '@/services/admin/manager/menuService';
import { getMenus } from '@/services/admin/manager/menuService';

interface Props {
  visible: boolean;
  authGroup: AuthGroup;
  onClose: () => void;
}

const PermissionSettingModal: React.FC<Props> = ({ visible, authGroup, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [menuTree, setMenuTree] = useState<any[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);

  const fetchMenuData = async () => {
    setLoading(true);
    try {
      const [allMenus, assignedMenuSeqs] = await Promise.all([
        getMenus(),
        getAssignedMenuSeqs(authGroup.authGroupSeq)
      ]);

      const formatTreeData = (menus: MenuInfo[]): any[] => {
        return menus.map(menu => ({
          title: menu.menuName,
          key: menu.menuSeq,
          children: menu.children && menu.children.length > 0 ? formatTreeData(menu.children) : undefined
        }));
      };

      setMenuTree(formatTreeData(allMenus));
      // Ant Design Tree expects keys as strings or numbers. 
      // The API returns numbers, so we keep them as is.
      setCheckedKeys(assignedMenuSeqs);
    } catch (error) {
      message.error('메뉴 정보를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible && authGroup) {
      fetchMenuData();
    }
  }, [visible, authGroup]);

  const handleOk = async () => {
    setLoading(true);
    try {
      // checkedKeys can be an array of numbers or { checked: Key[], halfChecked: Key[] }
      // In our simple case, it's a flat array.
      const menuSeqs = (checkedKeys as number[]);
      await updateAuthGroupMenus(authGroup.authGroupSeq, menuSeqs);
      message.success('권한 설정이 저장되었습니다.');
      onClose();
    } catch (error) {
      message.error('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const onCheck = (checkedKeysValue: any) => {
    // If checkStrictly is false (default), it's a flat array of keys
    setCheckedKeys(checkedKeysValue);
  };

  return (
    <Modal
      title={`[${authGroup.authGroupName}] 권한 설정`}
      open={visible}
      onOk={handleOk}
      onCancel={onClose}
      confirmLoading={loading}
      width={400}
      destroyOnHidden
    >
      <Spin spinning={loading}>
        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
          <Tree
            checkable
            onCheck={onCheck}
            checkedKeys={checkedKeys}
            treeData={menuTree}
            defaultExpandAll
          />
        </div>
      </Spin>
    </Modal>
  );
};

export default PermissionSettingModal;
