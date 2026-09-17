import { NextRequest, NextResponse } from 'next/server';
import { geocodeIndiaLocation } from '../../../services/geocodingService';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q') || '';

  if (!query || query.trim().length < 2) {
    return NextResponse.json({
      success: true,
      locations: [],
      count: 0,
    });
  }

  try {
    const locations = await geocodeIndiaLocation(query);
    return NextResponse.json({
      success: true,
      locations,
      count: locations.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        locations: [],
        message: error?.message || 'Geocoding failed',
      },
      { status: 500 }
    );
  }
}
