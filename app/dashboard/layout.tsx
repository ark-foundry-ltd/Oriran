// app/dashboard/layout.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/dashboard/sidebar";

async function AuthGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const jar = await cookies();
  if (!jar.get("access_token") && !jar.get("refresh_token")) redirect("/login");
  return <>{children}</>;
}

function ContentSkeleton() {
  return (
    <div className="animate-pulse px-6 py-8 lg:px-10" aria-hidden>
      <div className="h-8 w-64 rounded bg-sec-clr/10" />
      <div className="mt-3 h-4 w-80 rounded bg-sec-clr/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-sec-clr/10" />
        <div className="h-24 rounded-2xl bg-sec-clr/10" />
        <div className="h-24 rounded-2xl bg-sec-clr/10" />
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-tet-clr/40">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Suspense fallback={<ContentSkeleton />}>
          <AuthGate>{children}</AuthGate>
        </Suspense>
      </div>
    </div>
  );
}