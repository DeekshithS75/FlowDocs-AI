import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";

export default async function DashboardLayout({ children }) {
  await auth.protect();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-gray-200 bg-white md:block">
          <div className="flex h-16 items-center border-b border-gray-200 px-6">
            <Link href="/dashboard" className="text-xl font-bold text-gray-900">
              FlowDocs AI
            </Link>
          </div>

          <nav className="p-4">
            <div className="space-y-1">
              <Link
                href="/dashboard"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Dashboard
              </Link>

              <Link
                href="/dashboard/documents"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Documents
              </Link>

              <Link
                href="/dashboard/workflows"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Workflows
              </Link>

              <Link
                href="/dashboard/approvals"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Approvals
              </Link>

              <Link
                href="/dashboard/analytics"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Analytics
              </Link>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-4">
              <Link
                href="/dashboard/settings"
                className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                Settings
              </Link>
            </div>
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
            <OrganizationSwitcher
              hidePersonal
              createOrganizationUrl="/create-organization"
              createOrganizationMode="navigation"
              afterCreateOrganizationUrl="/onboarding"
            />

            <UserButton />
          </header>

          <main className="flex-1 p-6 text-gray-900 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
