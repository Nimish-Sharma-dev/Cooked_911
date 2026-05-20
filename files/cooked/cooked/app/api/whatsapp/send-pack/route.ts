import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

async function sendWhatsAppImage(
  phone: string,
  imageUrl: string,
  caption: string,
  phoneNumberId: string,
  accessToken: string,
  apiVersion: string
) {
  const res = await fetch(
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
        image: { link: imageUrl, caption },
      }),
    }
  );
  return res.json();
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { phone, pack_id } = await request.json();
  if (!phone || !pack_id) {
    return NextResponse.json({ error: 'Missing phone or pack_id' }, { status: 400 });
  }

  // Fetch pack info
  const { data: pack, error: packErr } = await supabase
    .from('sticker_packs')
    .select('name, theme')
    .eq('id', pack_id)
    .single();

  if (packErr || !pack) {
    return NextResponse.json({ error: 'Pack not found' }, { status: 404 });
  }

  // Fetch all stickers in pack
  const { data: stickers, error: stickersErr } = await supabase
    .from('stickers')
    .select('id, image_url')
    .eq('pack_id', pack_id);

  if (stickersErr || !stickers || stickers.length === 0) {
    return NextResponse.json({ error: 'No stickers in pack' }, { status: 404 });
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  const accessToken   = process.env.WHATSAPP_ACCESS_TOKEN!;
  const apiVersion    = process.env.WHATSAPP_API_VERSION ?? 'v19.0';

  // Send intro message
  await fetch(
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
        type: 'text',
        text: { body: `🔥 *${pack.name}* pack from COOKED — ${stickers.length} stickers incoming!` },
      }),
    }
  );

  // Send each sticker with a small delay to avoid rate limits
  const errors: string[] = [];
  for (let i = 0; i < stickers.length; i++) {
    const s = stickers[i];
    const caption = `${pack.name} · ${i + 1}/${stickers.length}`;
    try {
      await sendWhatsAppImage(phone, s.image_url, caption, phoneNumberId, accessToken, apiVersion);
    } catch (err) {
      errors.push(s.id);
    }
    // 300ms between messages to avoid rate limiting
    if (i < stickers.length - 1) await sleep(300);
  }

  if (errors.length > 0) {
    return NextResponse.json({
      success: true,
      sent: stickers.length - errors.length,
      failed: errors.length,
      message: `${stickers.length - errors.length}/${stickers.length} stickers sent`,
    });
  }

  return NextResponse.json({ success: true, sent: stickers.length });
}
