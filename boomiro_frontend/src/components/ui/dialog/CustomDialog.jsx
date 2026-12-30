import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../shadcn/dialog';
import { CloseCircleIcon } from '@/icons';
import { cn } from '@/lib/utils';
import Icon from '../icon';

function CustomDialog({
  open,
  setOpen,
  dialogTrigger,
  className,
  headerIcon,
  title,
  hasCloseIcon = true,
  children,
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {dialogTrigger && <DialogTrigger asChild>{dialogTrigger}</DialogTrigger>}

      <DialogContent
        className={cn(
          'mt-[10px] flex max-h-[1030px] w-[80%] max-w-[887px] min-w-[80%] flex-col rounded-[16px] py-[10px] md:w-[50%] md:min-w-[50%]',
          className,
        )}
      >
        <DialogHeader className="flex-center">
          <DialogTitle className="hidden"></DialogTitle>
          <div className="masked-icon absolute top-[-30px] h-[70px] w-[70px]">
            <Icon name={headerIcon} className="icon-login icon-white" />
          </div>
        </DialogHeader>

        <div
          className={`${title ? 'flex-between w-[90%] border-b border-b-[#D9D9D9] pb-[20px]' : 'flex-end w-full'} mt-0`}
        >
          {title && (
            <h2 className="w-full pb-[10px] text-right text-[20px] font-[600] text-[#353535]">
              {title}
            </h2>
          )}
          {hasCloseIcon && (
            <button
              className="flex-center masked-icon h-[35px] w-[40px] cursor-pointer self-end"
              onClick={() => setOpen(false)}
            >
              <Icon name={CloseCircleIcon} />
            </button>
          )}
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default CustomDialog;
