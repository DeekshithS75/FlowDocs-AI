import { CreateOrganization } from "@clerk/nextjs";

export default function CreateOrganizationPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <CreateOrganization afterCreateOrganizationUrl="/onboarding" />
    </main>
  );
}
