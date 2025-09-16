# Database Schema Overview - AI CMA MVP

## Table: property_sales

### Core Columns
| Column | Type | Description | Notes |
|--------|------|-------------|-------|
| id | uuid | Primary key | Auto-generated |
| county | text | County name | Required, Denver/Jefferson only |
| parcel_id | text | Unique parcel identifier | Within county |
| address | text | Property address | |
| city | text | City name | |
| zip | text | ZIP code | |

### Location Data
| Column | Type | Description | Notes |
|--------|------|-------------|-------|
| lat | double precision | Latitude | For geocoding |
| lng | double precision | Longitude | For geocoding |
| geom | geography(Point,4326) | PostGIS geography | Auto-computed from lat/lng |

### Sale Information
| Column | Type | Description | Notes |
|--------|------|-------------|-------|
| sale_date | date | Date of sale | |
| sale_price | numeric | Sale price in USD | >= $1,000 constraint |
| property_type | text | Property type | single-family, condo, etc. |

### Property Details
| Column | Type | Description | Notes |
|--------|------|-------------|-------|
| sqft | int | Finished square feet | > 0 constraint |
| beds | int | Number of bedrooms | 0-20 range |
| baths | int | Number of bathrooms | 0-20 range |
| lot_size | int | Lot size in sq ft | |

### Metadata
| Column | Type | Description | Notes |
|--------|------|-------------|-------|
| raw_json | jsonb | Original raw data | For reference/debugging |
| created_at | timestamptz | Record creation time | Auto-set |
| updated_at | timestamptz | Last update time | Auto-updated |

## Indexes

### Primary Index
- `PRIMARY KEY (id)` - UUID primary key

### Spatial Index
- `idx_property_sales_geom` - GiST index on geography column for fast radius queries

### Query Optimization Indexes
- `idx_property_sales_county` - County filtering
- `idx_property_sales_sale_date` - Date range queries
- `idx_property_sales_property_type` - Property type filtering
- `idx_property_sales_price_sqft` - Price per sqft calculations
- `idx_property_sales_county_date` - Combined county + date queries

## Constraints

### Data Quality
- Sale price >= $1,000 (filters out non-arm's length transactions)
- Square footage > 0 when specified
- Beds/baths in reasonable range (0-20)
- County must be 'Denver' or 'Jefferson'

### Referential Integrity
- Geography column auto-computed from lat/lng coordinates
- Timestamps automatically managed via triggers

## Key Features

### PostGIS Integration
- Enables fast radius-based property searches
- ST_DWithin() for distance queries
- Geography type handles Earth curvature automatically

### Performance Optimizations
- Composite indexes for common query patterns
- Generated geography column for spatial queries
- Constraints to ensure data quality at database level

### Extensibility
- Raw JSON column preserves original data structure
- Schema supports additional counties without changes
- Flexible property_type field for various property categories