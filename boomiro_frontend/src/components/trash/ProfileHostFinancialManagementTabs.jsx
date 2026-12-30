'use client';

import ProfileHostTransactionsTable from '@/components/layout/profileHost/ProfileHostTransactionsTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { useState } from 'react';

const myTransactions = Array.from({ length: 30 }).map((_, i) => ({
  row: i + 1,
  amount: `${(Math.random() * 10_000_000).toFixed(0)}`,
  type: i % 2 === 0 ? 'برداشت' : 'شارژ کیف پول',
  date: `1403/05/${(10 - (i % 10)).toString().padStart(2, '0')}`,
}));

const otherTransactions = Array.from({ length: 30 }).map((_, i) => ({
  row: i + 1,
  amount: `${(Math.random() * 5_000_000).toFixed(0)}`,
  type: i % 3 === 0 ? 'پرداخت برای رزرو' : i % 3 === 1 ? 'استرداد مبلغ' : 'پرداخت اضافه',
  date: `1403/04/${(25 - (i % 15)).toString().padStart(2, '0')}`,
}));

function ProfileHostFinancialManagementTabs({ transactions }) {
  const [tabValue, setTabValue] = useState('my-transactions');

  console.log('Tab value :', tabValue);

  return (
    <Tabs className="w-full" value={tabValue} onValueChange={setTabValue}>
      <TabsList className="flex-center gap-[8px] bg-transparent">
        <TabsTrigger
          value="others-transactions"
          className="data-[state=active]:bg-brand-primary text-brand-primary border-brand-primary flex-center data-[state=active]:hover:bg-brand-primary/98 h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] !shadow-none !ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
        >
          تراکنش های مسافران
        </TabsTrigger>

        <TabsTrigger
          value="my-transactions"
          className="data-[state=active]:bg-brand-primary text-brand-primary border-brand-primary flex-center data-[state=active]:hover:bg-brand-primary/98 h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] !shadow-none !ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
        >
          تراکنش های من
        </TabsTrigger>
      </TabsList>

      <TabsContent
        value="my-transactions"
        className="custom-scrollbar mt-[25px] max-h-[400px] overflow-auto"
        dir="rtl"
      >
        <ProfileHostTransactionsTable transactions={myTransactions} />
      </TabsContent>

      <TabsContent
        value="others-transactions"
        className="custom-scrollbar mt-[25px] max-h-[400px] overflow-auto"
        dir="rtl"
      >
        <ProfileHostTransactionsTable transactions={otherTransactions} />
      </TabsContent>
    </Tabs>
  );
}

export default ProfileHostFinancialManagementTabs;
