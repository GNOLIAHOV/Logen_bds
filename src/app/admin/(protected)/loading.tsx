export default function AdminSectionLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải dữ liệu quản trị">
      <div className="space-y-2 rounded-3xl bg-[var(--surface-card)] p-6 shadow-sm">
        <div className="h-6 w-48 rounded-xl bg-[var(--surface-muted)]" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-[var(--surface-muted)]" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-28 rounded-3xl bg-[var(--surface-card)] p-5 shadow-sm"
          >
            <div className="h-4 w-24 rounded-lg bg-[var(--surface-muted)]" />
            <div className="mt-4 h-7 w-16 rounded-lg bg-[var(--surface-muted)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
