function Features() {
  const features = [
    {
      title: 'خوش آب و هوا',
    },
    {
      title: 'منظره دریا',
    },
  ];
  return (
    <section
      id="rules"
      className="mt-[44px] flex h-full w-full flex-col items-start justify-center gap-[22px] rounded-[12px] border border-[#E0E6F2] bg-white p-[30px]"
    >
      <div className="flex flex-col items-start justify-start gap-[20px]">
        <h2 className="text-txt-900 self-stretch text-right text-[16px] font-[600]">ویژگی ها :</h2>
        <div className="flex flex-col items-start justify-start gap-[4px]">
          {features.map((item, index) => (
            <p
              key={index}
              className="before:text-txt-900 text-txt-900 relative text-right text-[16px] before:absolute before:top-[-2px] before:right-[-12px] before:text-[16px] before:content-['•']"
            >
              {item.title}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
