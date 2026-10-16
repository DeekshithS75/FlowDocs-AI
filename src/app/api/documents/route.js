import { v2 as cloudinary } from "cloudinary";
import { prisma } from "@/lib/prisma";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export async function POST(request) {
  let uploadedPublicId;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const organizationId = formData.get("organizationId");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "A document file is required." },
        { status: 400 },
      );
    }

    if (typeof organizationId !== "string" || !organizationId.trim()) {
      return Response.json(
        { error: "An organization ID is required." },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES[file.type]) {
      return Response.json(
        { error: "Only PDF, JPEG, and PNG files are allowed." },
        { status: 415 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: "The file must be smaller than 10 MB and not empty." },
        { status: 400 },
      );
    }

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true },
    });

    if (!organization) {
      return Response.json(
        { error: "Organization not found." },
        { status: 404 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: "raw",
          folder: `flowdocs/${organizationId}`,
          public_id: `${crypto.randomUUID()}.${ALLOWED_TYPES[file.type]}`,
          allowed_formats: Object.values(ALLOWED_TYPES),
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );

      stream.end(bytes);
    });

    uploadedPublicId = uploadResult.public_id;

    const document = await prisma.document.create({
      data: {
        organizationId,
        name: file.name,
        originalName: file.name,
        type: "OTHER",
        status: "RECEIVED",
        storageUrl: uploadResult.secure_url,
        mimeType: file.type,
        fileSize: file.size,
        source: "api",
      },
    });

    return Response.json(
      {
        success: true,
        document: {
          id: document.id,
          name: document.name,
          status: document.status,
          receivedAt: document.receivedAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, {
          resource_type: "raw",
        });
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    console.error("Document ingestion failed:", error);

    return Response.json(
      { error: "Unable to ingest the document." },
      { status: 500 },
    );
  }
}
