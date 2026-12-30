'use client';

import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/shadcn/dropdown-menu';
import { usePublicStore } from '@/app/store/publicStore';
import { SaveActiveRole } from '@/lib/server/actions/cookies';

// تعریف نقش‌های کاربری
const roles = {
  boombaan: {
    id: 'boombaan',
    name: 'بومبان',
    description: 'میزبان اقامتگاه',
    color: 'text-brand-primary',
  },
  tourleader: {
    id: 'tourleader',
    name: 'تورلیدر',
    description: 'راهنمای تور',
    color: 'text-success-500',
  },
};

function RoleSwitcher({ 
  children, 
  align = "start", 
  currentRole, 
  onRoleChange,
  className = "w-64 overflow-hidden rounded-xl border-0 p-2 shadow-lg"
}) {
  const activeRole = usePublicStore(state => state.activeRole);
  const setActiveRole = usePublicStore(state => state.setActiveRole);

  // استفاده از نقش محلی یا نقش از store
  const displayRole = currentRole || activeRole;

  // تابع تغییر نقش
  const handleRoleChange = async roleId => {
    try {
      // ابتدا در کوکی ذخیره می‌کنیم
      await SaveActiveRole(roleId);
      console.log('Role changed to:', roleId);
      
      // اگر callback خارجی وجود دارد، آن را فراخوانی کن
      if (onRoleChange) {
        onRoleChange(roleId);
      }
      
      // رفرش کردن صفحه برای اعمال تغییرات نقش جدید
      window.location.reload();
    } catch (error) {
      console.error('Failed to save role to cookies:', error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className={className}
        sideOffset={8}
      >
        <div className="bg-white">
          <div className="p-2">
            <h3 className="mb-2 text-sm font-semibold text-gray-900">تغییر نقش کاربری</h3>
            {Object.values(roles).map(role => (
              <DropdownMenuItem
                key={role.id}
                onClick={() => handleRoleChange(role.id)}
                className={`mb-1 cursor-pointer rounded-lg p-3 transition-colors ${
                  displayRole === role.id
                    ? 'bg-brand-primary/10 border-brand-primary/20 border'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex flex-col items-start">
                    <span className={`font-medium ${role.color}`}>{role.name}</span>
                    <span className="text-xs text-gray-500">{role.description}</span>
                  </div>
                  {displayRole === role.id && (
                    <div className="bg-brand-primary h-2 w-2 rounded-full"></div>
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Export کردن roles برای استفاده در کامپوننت‌های دیگر
export { roles };
export default RoleSwitcher;
