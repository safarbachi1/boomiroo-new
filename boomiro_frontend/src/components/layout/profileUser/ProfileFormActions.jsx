import { Button } from '@/components/ui/button';
import { SpinLoading } from '@/components/ui/loading';

function ProfileFormActions({ loading, onSubmit, onCancel }) {
  return (
    <div className="flex w-full flex-row gap-2 sm:gap-4 lg:justify-end">
      <Button
        className="!h-[48px] flex-1 text-sm lg:w-auto lg:max-w-[160px] lg:min-w-[160px] lg:flex-none lg:text-base"
        onClick={onSubmit}
      >
        {loading ? (
          <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[30px] md:!w-[30px] lg:!h-[32px] lg:!w-[32px] lg:border-4" />
        ) : (
          'ثبت اطلاعات'
        )}
      </Button>
      <Button
        variant="outlined"
        className="text-txt-400 !h-[48px] flex-1 border-[#98A2B3] text-sm transition-all duration-100 hover:opacity-70 lg:w-auto lg:max-w-[120px] lg:min-w-[120px] lg:flex-none lg:text-base"
        onClick={onCancel}
      >
        پاک کردن
      </Button>
    </div>
  );
}

export default ProfileFormActions;
