import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { HOME_CACHE_TAGS } from '@/lib/cache/home';

const ALLOWED_TAGS = new Set([...Object.values(HOME_CACHE_TAGS), 'home-supplemental']);

export async function POST(request) {
  const secret = request.nextUrl.searchParams.get('secret');

  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const tag = request.nextUrl.searchParams.get('tag') || HOME_CACHE_TAGS.all;

  if (!ALLOWED_TAGS.has(tag)) {
    return NextResponse.json({ message: 'Invalid tag' }, { status: 400 });
  }

  revalidateTag(tag);

  return NextResponse.json({
    revalidated: true,
    tag,
    now: Date.now(),
  });
}
