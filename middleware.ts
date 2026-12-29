import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/pindayu'],
};

export function middleware(req: NextRequest) {
  const userEnv = process.env.PINDA_USER?.trim();
  const passEnv = process.env.PINDA_PASSWORD?.trim();

  if (!userEnv || !passEnv) {
    return new NextResponse('Auth env vars missing', { status: 500 });
  }

  const authHeader = req.headers.get('authorization') || '';
  const [scheme, encoded] = authHeader.split(' ');

  if (scheme === 'Basic' && encoded) {
    try {
      const decoded = Buffer.from(encoded, 'base64').toString('utf8');
      const colonIdx = decoded.indexOf(':');
      if (colonIdx !== -1) {
        const user = decoded.slice(0, colonIdx);
        const pass = decoded.slice(colonIdx + 1);
        if (user === userEnv && pass === passEnv) {
          return NextResponse.next();
        }
      }
    } catch {
      // Fall through to 401
    }
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Mauksh Private"',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}