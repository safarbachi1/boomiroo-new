import { useState } from 'react';
import { DottedDropzone } from '@/components/ui/dropzone';

function UploadImagesForms({ setFiles, files }) {
  const [count, setCount] = useState(4);

  return (
    <div className="grid-cols- 1 grid w-full items-start justify-center gap-[21px] lg:grid-cols-2 lg:justify-start">
      <div className="grid w-full grid-cols-1 gap-[21px]">
        <p className="text-[16px] font-[600] text-[#111928]">
          آپلود تصویر اصلی
          <span className="text-[14px] leading-[24px] font-[500] text-[#E60B2F]">*</span>
        </p>
        <DottedDropzone setFiles={setFiles} files={files} index={0} />
      </div>
      <div className="grid grid-cols-1 gap-[21px]">
        <p className="text-[16px] font-[600] text-[#111928]">
          آپلود تصویر
          <span className="text-[14px] leading-[24px] font-[500] text-[#E60B2F]">*</span>
        </p>
        <div className="grid w-full grid-cols-2 items-center justify-center gap-x-[24px] gap-y-[23px]">
          {Array.from({ length: count }).map((item, index) => (
            <DottedDropzone
              key={index}
              className="h-[93px]"
              setFiles={setFiles}
              files={files}
              index={index + 1}
            />
          ))}
          <button
            className="group flex-center cursor-pointer duration-300 outline-none"
            onClick={() => setCount(prevState => prevState + 1)}
          >
            <svg
              className="stroke-brand-primary group-active:stroke-brand-primary/50 fill-none duration-300 group-active:duration-0 hover:rotate-90"
              viewBox="0 0 24 24"
              height="50px"
              width="50px"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeWidth="1.5"
                d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z"
              ></path>
              <path strokeWidth="1.5" d="M8 12H16"></path>
              <path strokeWidth="1.5" d="M12 16V8"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default UploadImagesForms;
