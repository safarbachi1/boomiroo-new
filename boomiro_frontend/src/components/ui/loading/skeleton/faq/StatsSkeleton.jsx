import CustomSkeleton from "../../CustomSkeleton";

function StatsSkeleton() {
  return (
    <div className="my-16 grid grid-cols-1 gap-8 md:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-white p-8 text-center shadow-lg">
          <CustomSkeleton className="mx-auto mb-2 h-10 w-20 rounded-md" />
          <CustomSkeleton className="mx-auto h-4 w-24 rounded-md" />
        </div>
      ))}
    </div>
  );
}
export default StatsSkeleton;