import { DiscountButton } from '../button';

function Receipt({ groupedNights, totalCount, totalSum, payBank, payable, extra, discounts }) {
  return (
    <div className="flex-start mt-[12px] w-[90%] flex-col gap-[12px]">
      <div className="flex-center w-full flex-col gap-[12px] rounded-[4px] bg-[#F5F8FC] p-[12px]">
        {Object.entries(groupedNights).map(([price, info], index) => {
          const subtotal = Number(price) * info.count;
          return (
            <div key={index} className="flex-between w-full">
              <p className="text-txt-900 text-right text-[14px]">
                {info.count} شب * {Number(price).toLocaleString()} تومان
              </p>
              <p className="text-txt-900 text-right text-[14px]">
                {subtotal.toLocaleString()} تومان
              </p>
            </div>
          );
        })}
      </div>
      {discounts?.length
        ? discounts.map((dis, index) => (
            <div
              className="flex-center bg-error-100 w-full flex-col gap-[12px] rounded-[4px] p-[12px]"
              key={index}
            >
              <div className="flex-between w-full">
                <p className="text-txt-900 text-right text-[14px]">
                  <span className="text-error-400 pl-1 text-[14px]">%</span>
                  {dis.description}
                </p>
                <p className="text-txt-900 text-right text-[14px]">
                  {Number(dis.amount).toLocaleString('fa-IR')} تومان
                </p>
              </div>
            </div>
          ))
        : null}
      <div className="flex-start border-input w-full flex-col gap-[12px] border-b border-dashed pb-[20px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px]">مجموعه اجاره بها _ {totalCount} شب</p>
          <p className="text-txt-900 text-right text-[14px]">
            {Number(totalSum).toLocaleString('fa-IR')} تومان
          </p>
        </div>
        {extra > 0 ? (
          <div className="flex-between w-full">
            <p className="text-txt-900 text-right text-[14px]">هزینه نفرات اضافه</p>
            <p className="text-txt-900 text-right text-[14px]">
              {Number(extra).toLocaleString('fa-IR')} تومان
            </p>
          </div>
        ) : null}
      </div>
      <div className="flex-center border-b-input w-full flex-col gap-[12px] border-b border-dashed p-[12px] pb-[20px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px]">مبلغ صورتحساب</p>
          <p className="text-txt-900 text-right text-[14px]">
            {Number(payBank).toLocaleString('fa-IR')} تومان
          </p>
        </div>
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px]">مبلغ قابل پرداخت</p>
          <p className="text-txt-900 text-right text-[14px]">
            {Number(payable).toLocaleString('fa-IR')} تومان
          </p>
        </div>
      </div>
    </div>
  );
}

export default Receipt;
