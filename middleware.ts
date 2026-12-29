import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: ['/pindayu'],
};

export function middleware(req: NextRequest) {
  const authHeader = req.headers.get('authorization');

  if (authHeader) {
    const base64 = authHeader.split(' ')[1];
    const [user, pass] = atob(base64).split(':');

    if (
      user === process.env.PINDA_USER &&
      pass === process.env.PINDA_PASSWORD
    ) {
      return NextResponse.next();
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