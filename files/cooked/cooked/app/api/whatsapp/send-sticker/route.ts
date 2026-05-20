import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
        },
      },
    }
  );

  // Verify user is logged in
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { phone, sticker_id } = await request.json();
  if (!phone || !sticker_id) {
    return NextResponse.json({ error: 'Missing phone or sticker_id' }, { status: 400 });
  }

  // Fetch sticker image URL
  const { data: sticker, error: stickerErr } = await supabase
    .from('stickers')
    .select('image_url')
    .eq('id', sticker_id)
    .single();

  if (stickerErr || !sticker) {
    return NextResponse.json({ error: 'Sticker not found' }, { status: 404 });
  }

  // Send via WhatsApp Business API
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const accessToken   = process.env.WHATSAPP_ACCESS_TOKEN!;
  const apiVersion    = process.env.WHATSAPP_API_VERSION ?? 'v19.0';

  const waRes = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'image',
        image: {
          link: sticker.image_url,
          caption: '🔥 Sticker from COOKED — save it!',
        },
      }),
    }
  );

  const waData = await waRes.json();

  if (!waRes.ok) {
    console.error('WhatsApp API error:', waData);
    return NextResponse.json(
      { error: waData.error?.message ?? 'WhatsApp API error' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, message_id: waData.messages?.[0]?.id });
}
