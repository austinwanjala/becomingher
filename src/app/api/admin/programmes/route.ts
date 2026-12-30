import { NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { store } from '@/lib/store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const supabase = await createAdminClient();
    const { data: programmes, error } = await supabase
      .from('programmes')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ programmes });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { programme } = body;

    if (!programme || !programme.id) {
      return NextResponse.json({ error: 'Programme data with valid ID is required.' }, { status: 400 });
    }

    const supabase = await createAdminClient();

    const payload = {
      id: programme.id,
      service_id: programme.service_id,
      title: programme.title,
      subtitle: programme.subtitle,
      description: programme.description,
      overview: programme.overview,
      image_url: programme.image_url,
      is_published: programme.is_published ?? true,
      book: programme.book || null,
      modules: Array.isArray(programme.modules) ? programme.modules : [],
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('programmes')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      console.error('Error in upserting programme:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Sync image_url back to linked service row
    if (data?.service_id && data?.image_url) {
      const { error: svcSyncErr } = await supabase
        .from('services')
        .update({ image_url: data.image_url, updated_at: new Date().toISOString() })
        .eq('id', data.service_id);
      if (svcSyncErr) {
        console.warn('Non-fatal: failed syncing image_url to services:', svcSyncErr.message);
      } else {
        const existingSvc = store.getServiceById(data.service_id);
        if (existingSvc) {
          store.updateService({ ...existingSvc, image_url: data.image_url });
        }
      }
    }

    // Comprehensive cache invalidation across public frontend & dashboard
    try {
      revalidatePath('/', 'layout');
      revalidatePath('/services/guided-coaching');
      revalidatePath('/services/interpersonal-coaching');
      revalidatePath('/services/custom-coaching');
      revalidatePath('/services');
      revalidatePath('/dashboard/programmes');
      revalidatePath('/dashboard/programmes/[id]', 'page');
      revalidatePath('/admin/services');
      revalidatePath('/checkout/[serviceId]', 'page');
      revalidatePath('/pricing');
      revalidatePath('/');
    } catch (revErr) {
      console.warn('Cache revalidation notice:', revErr);
    }

    return NextResponse.json({ success: true, programme: data });
  } catch (err: any) {
    console.error('Unexpected error in POST /api/admin/programmes:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch (_) {}
    }

    if (!id) {
      return NextResponse.json({ error: 'Programme ID is required.' }, { status: 400 });
    }

    const supabase = await createAdminClient();
    const { error } = await supabase
      .from('programmes')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting programme:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Comprehensive cache invalidation
    try {
      revalidatePath('/', 'layout');
      revalidatePath('/services/guided-coaching');
      revalidatePath('/services');
      revalidatePath('/dashboard/programmes');
      revalidatePath('/pricing');
      revalidatePath('/');
    } catch (revErr) {
      console.warn('Cache revalidation notice:', revErr);
    }

    return NextResponse.json({ success: true, message: `Programme ${id} deleted successfully.` });
  } catch (err: any) {
    console.error('Unexpected error in DELETE /api/admin/programmes:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
