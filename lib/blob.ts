import "server-only";
import { put, del } from "@vercel/blob";

export type UploadResult = {
  fileId: string;
  url: string;
  filePath: string;
  name: string;
  size: number;
  mimeType: string;
  width?: number;
  height?: number;
};

function cleanSegment(s: string): string {
  return (
    s
      .trim()
      .replace(/[\\/]+/g, "-")
      .replace(/[\u0000-\u001F?%#&*|"<>]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "item"
  );
}

export function buildFolderPath(section: string, entityName: string): string {
  return `dolphinpark/${cleanSegment(section)}/${cleanSegment(entityName)}`;
}

export async function uploadToImageKit(
  data: Buffer,
  fileName: string,
  mimeType: string,
  folder: string
): Promise<UploadResult> {
  const safeName = fileName.replace(/[\\/]+/g, "-").replace(/[\u0000-\u001F]/g, "").trim() || "upload";
  const pathname = `${folder.replace(/^\/+/, "")}/${Date.now()}-${safeName}`;
  const blob = await put(pathname, data, {
    access: "public",
    contentType: mimeType || "application/octet-stream",
    addRandomSuffix: true,
  });
  return {
    fileId: blob.url,
    url: blob.url,
    filePath: blob.pathname,
    name: safeName,
    size: data.length,
    mimeType: mimeType || "application/octet-stream",
  };
}

export async function deleteFromImageKit(fileId: string): Promise<void> {
  if (!fileId) return;
  await del(fileId);
}
