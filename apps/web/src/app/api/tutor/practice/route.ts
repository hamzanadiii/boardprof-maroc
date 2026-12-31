import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json(
    {
      ok: false,
      message: "Not implemented yet. This endpoint will return a similar practice exercise.",
      received: body,
    },
    { status: 501 }
  );
}
