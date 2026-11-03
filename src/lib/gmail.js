import { google } from "googleapis";
import { prisma } from "@/lib/prisma";
import { decryptToken, encryptToken } from "@/lib/token-encryption";
export async function getGmailClient(organizationId) {
  const connection = await prisma.gmailConnection.findUnique({
    where: {
      organizationId,
    },
  });

  if (!connection) {
    throw new Error("Gmail account is not connected");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );

  oauth2Client.setCredentials({
    access_token: decryptToken(connection.accessToken),
    refresh_token: decryptToken(connection.refreshToken),
    expiry_date: connection.expiresAt.getTime(),
  });

  oauth2Client.on("tokens", async (tokens) => {
    const updateData = {};

    if (tokens.access_token) {
      updateData.accessToken = encryptToken(tokens.access_token);
    }

    if (tokens.refresh_token) {
      updateData.refreshToken = encryptToken(tokens.refresh_token);
    }

    if (tokens.expiry_date) {
      updateData.expiresAt = new Date(tokens.expiry_date);
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.gmailConnection.update({
        where: { organizationId },
        data: updateData,
      });
    }
  });

  return google.gmail({
    version: "v1",
    auth: oauth2Client,
  });
}

export async function fetchGmailAttachments(gmail) {
  const response = await gmail.users.messages.list({
    userId: "me",
    q: "has:attachment newer_than:30d",
    maxResults: 50,
  });

  const messages = response.data.messages || [];
  const attachments = [];

  for (const message of messages) {
    const email = await gmail.users.messages.get({
      userId: "me",
      id: message.id,
      format: "full",
    });

    const parts = email.data.payload?.parts || [];

    for (const part of parts) {
      if (!part.filename) {
        continue;
      }

      let fileData;

      if (part.body?.attachmentId) {
        const attachment = await gmail.users.messages.attachments.get({
          userId: "me",
          messageId: message.id,
          id: part.body.attachmentId,
        });

        fileData = Buffer.from(attachment.data.data, "base64url");
      } else if (part.body?.data) {
        fileData = Buffer.from(part.body.data, "base64url");
      }

      if (!fileData) {
        continue;
      }

      attachments.push({
        messageId: message.id,
        attachmentId: part.body?.attachmentId || part.partId,
        filename: part.filename,
        mimeType: part.mimeType,
        size: fileData.length,
        data: fileData,
      });
    }
  }

  return attachments;
}

export async function isDuplicateAttachment(
  organizationId,
  messageId,
  attachmentId,
) {
  const existingDocument = await prisma.document.findFirst({
    where: {
      organizationId,
      gmailMessageId: messageId,
      gmailAttachmentId: attachmentId,
    },
    select: {
      id: true,
    },
  });

  return Boolean(existingDocument);
}

export async function filterNewAttachments(organizationId, attachments) {
  const newAttachments = [];

  for (const attachment of attachments) {
    const duplicate = await isDuplicateAttachment(
      organizationId,
      attachment.messageId,
      attachment.attachmentId,
    );

    if (!duplicate) {
      newAttachments.push(attachment);
    }
  }

  return newAttachments;
}
