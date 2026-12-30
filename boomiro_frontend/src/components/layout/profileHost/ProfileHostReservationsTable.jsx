'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/shadcn/table';
import Icon from '@/components/ui/icon';
import { BuildingIcon, SquareMoreIcon } from '@/icons';
import { CustomDialog } from '@/components/ui/dialog';
import { Fragment, useState } from 'react';
import ProfileHostReservationRow from './ProfileHostReservationRow';

function ProfileHostReservationsTable({ tableReservations }) {
  // Derive a safe guests array from incoming data

  return tableReservations?.length > 0 ? (
    <div className="overflow-hidden rounded-[8px] border border-gray-200">
      {/* Table header */}
      <Table className="min-w-full">
        <TableHeader className="h-[55px] w-full bg-[#B7E8E7]">
          <TableRow className="w-full !border-0 hover:bg-transparent">
            <TableHead className="text-brand-primary p-[10px] text-right text-[14px] font-[600]">
              مشخصات کاربر
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              نوع کاربر
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              موضوع
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              تاریخ ثبت
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              وضعیت رزرو
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              مدیریت رزرو
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[14px] font-[600]">
              جزئیات
            </TableHead>
          </TableRow>
        </TableHeader>

        {/* Scrollable body */}
        <TableBody>
          {tableReservations?.map((item, index) => (
            <ProfileHostReservationRow key={index} index={index} item={item} />
          ))}
        </TableBody>
      </Table>
    </div>
  ) : (
    <div className="flex h-full items-center justify-center">
      <p className="text-gray-500">هیچ رزروی یافت نشد</p>
    </div>
  );
}

export default ProfileHostReservationsTable;
