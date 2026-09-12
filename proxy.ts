// proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  // Ваш поточний код обробки сесії Supabase або редиректів
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};