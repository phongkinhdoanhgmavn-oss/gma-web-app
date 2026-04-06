
import { clarifyPolicy } from '@/ai/flows/policy-clarifier-flow';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await clarifyPolicy(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('AI Flow Error:', error);
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 });
  }
}
