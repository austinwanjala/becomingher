import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/utils/supabase/server';
import { getUserRole, isAdminRole } from '@/lib/auth/roles';

export const dynamic = 'force-dynamic';

const ALLOWED_FOLDERS = new Set(['programmes', 'services', 'books', 'images']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
};

function getSafeExtension(file: File): string {
  const nameExt = file.name.includes('.')
    ? file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '')
    : '';
  if (nameExt && nameExt.length <= 5) {
    return nameExt === 'jpeg' ? 'jpg' : nameExt;
  }
  return MIME_TO_EXT[file.type.toLowerCase()] || 'jpg';
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate caller and verify admin privileges
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized. Please sign in as an administrator.' }, { status: 401 });
    }

    const role = await getUserRole(user, supabase);
    if (!isAdminRole(role)) {
      return NextResponse.json({ error: 'Forbidden. Administrator privileges required.' }, { status: 403 });
    }

    // 2. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = String(formData.get('folder') || 'programmes').trim().toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'programmes';

    // 3. Validate file
    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!file.type || !file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Invalid file type. Please upload an image file (PNG, JPG, WebP, GIF, AVIF).' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: 'Image is too large. Maximum allowed size is 10 MB.' }, { status: 400 });
    }

    // 4. Prepare buffer and safe storage path
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = getSafeExtension(file);
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const adminSupabase = await createAdminClient();

    // 5. Try uploading to `materials` bucket first
    const { error: materialsError } = await adminSupabase.storage
      .from('materials')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (!materialsError) {
      const { data: publicUrlData } = adminSupabase.storage
        .from('materials')
        .getPublicUrl(filePath);

      return NextResponse.json({
        success: true,
        url: publicUrlData.publicUrl,
        path: filePath,
      });
    }

    console.warn('Upload to "materials" bucket failed, attempting fallback to "images" bucket:', materialsError.message);

    // 6. Fallback: ensure public `images` bucket exists and upload there
    const { error: bucketError } = await adminSupabase.storage.createBucket('images', {
      public: true,
    });
    if (bucketError && !/already exists/i.test(bucketError.message)) {
      console.warn('createBucket("images") notice:', bucketError.message);
    }

    const { error: imagesError } = await adminSupabase.storage
      .from('images')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (imagesError) {
      console.error('Fallback upload to "images" bucket failed:', imagesError);
      return NextResponse.json(
        { error: imagesError.message || materialsError.message || 'Failed to upload image.' },
        { status: 500 }
      );
    }

    const { data: fallbackPublicUrlData } = adminSupabase.storage
      .from('images')
      .getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      url: fallbackPublicUrlData.publicUrl,
      path: filePath,
    });
  } catch (err: any) {
    console.error('Unexpected error in POST /api/admin/upload:', err);
    return NextResponse.json({ error: err?.message || 'Unexpected error while uploading image.' }, { status: 500 });
  }
}
