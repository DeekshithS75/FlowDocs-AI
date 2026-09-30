import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";

export default async function DashboardLayout({ children }) {
  await auth.protect();
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r bg-white md:block">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/dashboard" className="text-xl font-bold">
              FlowDocs AI
            </Link>
          </div>

          <nav className="p-4">
            <div className="space-y-1">
              <Link
                href="/dashboard"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Dashboard
              </Link>

              <Link
                href="/dashboard/documents"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Documents
              </Link>

              <Link
                href="/dashboard/workflows"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Workflows
              </Link>

              <Link
                href="/dashboard/approvals"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Approvals
              </Link>

              <Link
                href="/dashboard/analytics"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Analytics
              </Link>
            </div>

            <div className="mt-8 border-t pt-4">
              <Link
                href="/dashboard/settings"
                className="block rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Settings
              </Link>
            </div>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b bg-white px-6">
            <OrganizationSwitcher
              hidePersonal
              createOrganizationUrl="/create-organization"
              afterCreateOrganizationUrl="/dashboard"
            />

            <UserButton />
          </header>

          <main className="flex-1 p-6 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
