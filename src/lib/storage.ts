import { supabase } from "@/integrations/supabase/client";

export type Bucket = "student-photos" | "teacher-photos" | "org-assets" | "student-documents";

/** Uploads a file and returns its storage path. Buckets are private; read via signedUrl(). */
export async function uploadTo(bucket: Bucket, file: File | Blob, name: string) {
  const ext = name.includes(".") ? name.split(".").pop() : "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file instanceof File ? file.type : "image/jpeg",
  });
  if (error) throw error;
  return `${bucket}/${path}`;
}

/** Turns a stored "bucket/path" reference into a temporary readable URL. */
export async function signedUrl(reference: string | null | undefined, expiresIn = 3600) {
  if (!reference) return null;
  const slash = reference.indexOf("/");
  if (slash < 0) return null;
  const bucket = reference.slice(0, slash);
  const path = reference.slice(slash + 1);
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) return null;
  return data?.signedUrl ?? null;
}

export async function removeStored(reference: string | null | undefined) {
  if (!reference) return;
  const slash = reference.indexOf("/");
  if (slash < 0) return;
  await supabase.storage.from(reference.slice(0, slash)).remove([reference.slice(slash + 1)]);
}
