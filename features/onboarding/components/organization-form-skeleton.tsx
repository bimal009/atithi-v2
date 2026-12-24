import { Logo } from "@/components/shared/logo";
import { Skeleton } from "@/components/ui/skeleton";

export function OrganizationFormSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-svh flex-col gap-8 bg-muted p-4 md:p-10"
    >
      <header>
        <Logo />
      </header>

      <main className="m-auto grid w-full max-w-md overflow-hidden rounded-3xl bg-card lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-3 p-6 md:p-10">
          <span className="sr-only" role="status">
            Loading
          </span>
          <div className="mb-3">
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-1.5 h-4 w-24" />
          </div>

          <Skeleton className="h-[58px] rounded-2xl" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-[58px] rounded-2xl" />
            <Skeleton className="h-[58px] rounded-2xl" />
          </div>
          <Skeleton className="h-[58px] rounded-2xl" />

          <div className="mt-2">
            <Skeleton className="mb-3 h-4 w-56" />
            <div className="grid grid-cols-3 gap-2">
              <Skeleton className="h-11 rounded-full" />
              <Skeleton className="h-11 rounded-full" />
              <Skeleton className="h-11 rounded-full" />
            </div>
          </div>

          <Skeleton className="mt-5 h-12 rounded-full" />
        </div>

        <div
          aria-hidden
          className="relative overflow-hidden bg-primary/10 max-lg:hidden"
        >
          <div className="absolute top-14 right-0 bottom-0 left-14 flex overflow-hidden rounded-tl-3xl bg-card">
            <div className="flex w-16 flex-col items-center gap-5 pt-6">
              <Skeleton className="size-7" />
              {[0, 1, 2, 3].map((item) => (
                <Skeleton key={item} className="size-4 rounded-sm" />
              ))}
            </div>
            <div className="flex-1 rounded-tl-2xl bg-primary/5 p-6">
              <Skeleton className="h-3 w-24 rounded-full bg-primary/15" />
              <div className="mt-6 rounded-2xl bg-card p-7">
                <Skeleton className="size-14 rounded-full bg-primary/15" />
                <Skeleton className="mt-8 h-8 w-3/5" />
                <Skeleton className="mt-3 h-4 w-2/5" />
              </div>
              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-primary/15 p-6">
                <Skeleton className="h-3 w-28 rounded-full bg-primary/15" />
                <Skeleton className="h-16 rounded-xl bg-card/70" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="flex items-end justify-between gap-4">
        <div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-1.5 h-4 w-52" />
        </div>
        <Skeleton className="h-9 w-24 rounded-full" />
      </footer>
    </div>
  );
}
