# Get Comps Edge Function Setup

## Overview
The `get-comps` Edge Function provides comparable property sales analysis within a specified radius of a given location.

## API Usage

### Endpoint
```
POST https://your-project.supabase.co/functions/v1/get-comps
```

### Query Parameters
- `lat` (required): Latitude of the search center
- `lng` (required): Longitude of the search center  
- `radius_miles` (optional): Search radius in miles (default: 1, max: 50)
- `months_back` (optional): How many months back to search (default: 6, max: 120)

### Example Request
```bash
curl "https://your-project.supabase.co/functions/v1/get-comps?lat=39.7392&lng=-104.9903&radius_miles=2&months_back=12"
```

### Response Format
```json
{
  "average_price_per_sqft": 250,
  "median_sale_price": 450000,
  "comps": [
    {
      "parcel_id": "12345",
      "address": "123 Main St",
      "city": "Denver",
      "zip": "80202",
      "sale_date": "2024-01-15",
      "sale_price": 425000,
      "property_type": "Single Family",
      "sqft": 1800,
      "beds": 3,
      "baths": 2,
      "lot_size": 7200,
      "distance_miles": 0.25
    }
  ]
}
```

## Input Validation
- Coordinates must be valid latitude/longitude values
- Radius must be between 0 and 50 miles
- Months back must be between 1 and 120
- Returns appropriate error messages for invalid inputs

## Performance Notes
- Results are limited to top 50 matches by distance
- Only returns top 20 comps in the response
- Uses PostGIS spatial indexing for fast radius queries
- Filters out properties with sale_price <= 0

## Testing
```javascript
// Example test in browser console
fetch('/functions/v1/get-comps?lat=39.7392&lng=-104.9903&radius_miles=1')
  .then(r => r.json())
  .then(console.log);
```

## Error Handling
- Returns 400 for invalid input parameters
- Returns 500 for database or internal errors
- Includes detailed error messages for debugging
- Handles cases with no comparable sales found