import Image from 'next/image';

function HomeLoading() {
  return (
    <div className="background-loading">
      <div className="flex-center flex-col gap-[10px]">
        <div className="z-10 h-full w-[200px]">
          <Image
            src={'/assets/img/logo/logo3.png'}
            alt="logo"
            width={500}
            height={400}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="progress-container">
          <div className="progress-bar left-[50%]"></div>
          <div className="progress-bar progress-bar-right"></div>
        </div>
      </div>
    </div>
  );
}

export default HomeLoading;
