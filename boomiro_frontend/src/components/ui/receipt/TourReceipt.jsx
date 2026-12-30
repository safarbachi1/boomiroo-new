function TourReceipt({ adultsCount, babysCount, tourBasePricePerPerson, tourData, discounts }) {
  const formatNumber = num => Number(num).toLocaleString('fa-IR');
  const tourTotalCount = Number(adultsCount) + Number(babysCount);

  // Use API data if available, otherwise fallback to calculated values
  const pricePerGuest = tourData?.price_per_guest || tourBasePricePerPerson;
  const totalPrice = tourData?.total_price;   
  console.log('TOUR DATA :', tourData);

  return (
    <div className="flex-start mt-[12px] w-full flex-col gap-[12px]">
      {/* Tour Information */}
      {/* {tourData && (
        <div className="w-full space-y-2 rounded-[4px] bg-[#E8F4FD] p-[12px] text-[12px]">
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">عنوان تور:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.tour_title}</p>
          </div>
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">مبدا:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.origin_city}</p>
          </div>
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">مقصد:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.destination_cities}</p>
          </div>
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">تاریخ حرکت:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.departure_at}</p>
          </div>
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">تاریخ بازگشت:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.return_at}</p>
          </div>
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px] font-medium">مدت سفر:</p>
            <p className="text-txt-900 text-right text-[12px]">{tourData.days} روز، {tourData.nights} شب</p>
          </div>
          {tourData.tour_leader && (
            <div className="flex-between w-full">
              <p className="text-txt-700 text-right text-[12px] font-medium">تورلیدر:</p>
              <p className="text-txt-900 text-right text-[12px]">{tourData.tour_leader.full_name}</p>
            </div>
          )}
        </div>
      )} */}

      {/* Price Calculation */}
      <div className="w-full space-y-2 rounded-[4px] bg-[#F5F8FC] p-[12px] text-[14px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px]">
            {tourTotalCount} نفر × {formatNumber(pricePerGuest)} تومان
          </p>
          <p className="text-txt-900 text-right text-[14px]">{formatNumber(totalPrice)} تومان</p>
        </div>
        {adultsCount > 0 && (
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px]"> {adultsCount} بزرگسال </p>
            <p className="text-txt-700 text-[12px text-right">
              {formatNumber(tourData?.adult_price)} تومان
            </p>
          </div>
        )}
        {babysCount > 0 && (
          <div className="flex-between w-full">
            <p className="text-txt-700 text-right text-[12px]"> {babysCount} خردسال </p>
            <p className="text-txt-700 text-right text-[12px]">
              {formatNumber(tourData?.child_price)} تومان
            </p>
          </div>
        )}
        {/* {adultsCount > 0 && <p className="text-txt-700 text-[12px]">{adultsCount} بزرگسال</p>} */}
        {/* {babysCount > 0 && <p className="text-txt-700 text-[12px]">{babysCount} خردسال</p>} */}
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
      <div className="border-b-input w-full border-b border-dashed"></div>

      {/* Total Amount */}
      <div className="flex-center border-b-input w-full flex-col gap-[12px] border-b border-dashed p-[12px] pb-[20px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px]">مبلغ صورتحساب</p>
          <p className="text-txt-900 text-right text-[14px]">{formatNumber(totalPrice)} تومان</p>
        </div>
        <div className="flex-between w-full">
          <p className="text-txt-900 text-right text-[14px] font-semibold">مبلغ قابل پرداخت</p>
          <p className="text-txt-900 text-right text-[14px] font-semibold">
            {formatNumber(totalPrice)} تومان
          </p>
        </div>
      </div>
    </div>
  );
}

export default TourReceipt;
