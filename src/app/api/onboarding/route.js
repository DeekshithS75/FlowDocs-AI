import { auth, clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

const companyTypes = [
  "technology",
  "finance",
  "healthcare",
  "education",
  "retail",
  "other",
];

const teamSizes = ["1-5", "6-20", "21-100", "100+"];

const documentTypes = ["Invoices", "Receipts", "Contracts", "Purchase Orders"];

export async function POST(request) {
  try {
    const { userId, orgId } = await auth();

    if (!userId) {
      return Response.json({ error: "Please sign in first." }, { status: 401 });
    }

    if (!orgId) {
      return Response.json(
        { error: "Create or select an organization first." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { companyType, teamSize, documentTypes: selectedTypes } = body;

    if (
      !companyTypes.includes(companyType) ||
      !teamSizes.includes(teamSize) ||
      !Array.isArray(selectedTypes) ||
      selectedTypes.length === 0 ||
      !selectedTypes.every((type) => documentTypes.includes(type))
    ) {
      return Response.json(
        { error: "Please provide valid onboarding details." },
        { status: 400 },
      );
    }

    const client = await clerkClient();
    const clerkOrganization = await client.organizations.getOrganization({
      organizationId: orgId,
    });

    const organization = await prisma.organization.upsert({
      where: { clerkOrgId: orgId },
      create: {
        clerkOrgId: orgId,
        name: clerkOrganization.name,
        companyType,
        teamSize,
        documentTypes: selectedTypes,
      },
      update: {
        companyType,
        teamSize,
        documentTypes: selectedTypes,
      },
    });

    return Response.json({
      success: true,
      organizationId: organization.id,
    });
  } catch (error) {
    console.error("Onboarding failed:", error);

    return Response.json(
      { error: "Unable to save onboarding details." },
      { status: 500 },
    );
  }
}
