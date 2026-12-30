import { Contact } from 'lucide-react';

const { default: CustomSkeleton } = require('../../CustomSkeleton');

function ContactSkeleton() {
  return (
    <div className="border-brand-primary rounded-3xl border-2 border-dashed p-12 shadow-2xl home-texture">
      <div className="mx-auto max-w-3xl text-center">
        <CustomSkeleton className="mx-auto mb-4 h-8 w-1/2 rounded-md" />
        <CustomSkeleton className="mx-auto mb-8 h-6 w-2/3 rounded-md" />
        <div className="flex flex-col justify-center gap-6 sm:flex-row">
          <CustomSkeleton className="h-12 w-40 rounded-xl" />
          <CustomSkeleton className="h-12 w-60 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
export default ContactSkeleton;
