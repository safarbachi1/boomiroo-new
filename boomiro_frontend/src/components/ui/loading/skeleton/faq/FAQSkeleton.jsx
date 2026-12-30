const { default: CustomSkeleton } = require("../../CustomSkeleton");

function FAQSkeleton() {
  return (
    <div className="rounded-2xl border border-green-200/50 bg-white/70 p-8 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <CustomSkeleton className="h-6 w-1/3 rounded-md" />
            <CustomSkeleton className="h-4 w-full rounded-md" />
            <CustomSkeleton className="h-4 w-2/3 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
export default FAQSkeleton;