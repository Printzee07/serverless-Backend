import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, {
        status: 400,
        headers: CORS_HEADERS,
      });
    }

    const type = file.type || '';

    // ✅ Handle PDFs
    if (type === 'application/pdf') {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      return NextResponse.json({ pages: pageCount }, { status: 200, headers: CORS_HEADERS });
    }

    // ✅ Handle images (JPG, PNG)
    if (type.startsWith('image/')) {
      return NextResponse.json({ pages: 1 }, { status: 200, headers: CORS_HEADERS });
    }

    // ❌ Unsupported file
    return NextResponse.json({ error: 'Unsupported file type.' }, {
      status: 400,
      headers: CORS_HEADERS,
    });

  } catch (error) {
    console.error('File page count error:', error);
    return NextResponse.json(
      { error: 'Failed to process file.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
