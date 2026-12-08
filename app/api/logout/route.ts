import { NextResponse } from 'next/server';

export async function POST(): Promise<NextResponse> {
  try {
    const response = NextResponse.json(
      {
        success: true,
        message: 'Logout berhasil. Sesi Anda telah berakhir.',
      },
      { status: 200 }
    );

    // Hapus cookie sesi dengan mengatur nilai kosong dan maxAge = 0
    response.cookies.set('auth_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[Logout Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memproses logout.' },
      { status: 500 }
    );
  }
}