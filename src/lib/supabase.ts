import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CompResult {
  average_price_per_sqft: number;
  median_sale_price: number;
  comps: Array<{
    parcel_id: string;
    address: string;
    city: string;
    zip: string;
    sale_date: string;
    sale_price: number;
    property_type: string;
    sqft: number;
    beds: number;
    baths: number;
    lot_size: number;
    distance_miles: number;
    price_per_sqft: number;
  }>;
}

export const getComps = async (
  lat: number,
  lng: number,
  radiusMiles: number = 1,
  monthsBack: number = 6
): Promise<CompResult> => {
  try {
    const { data, error } = await supabase.functions.invoke('get-comps', {
      body: {
        lat,
        lng,
        radius_miles: radiusMiles,
        months_back: monthsBack
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error('Error fetching comps:', error);
    throw error;
  }
};