import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Comp {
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
}

interface CompsTableProps {
  comps: Comp[];
  averagePricePerSqft: number;
  medianSalePrice: number;
}

const CompsTable: React.FC<CompsTableProps> = ({ 
  comps, 
  averagePricePerSqft, 
  medianSalePrice 
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Average Price/Sq Ft</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(averagePricePerSqft)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Median Sale Price</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(medianSalePrice)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparables Table */}
      <Card>
        <CardHeader>
          <CardTitle>Comparable Properties ({comps.length} found)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Address</TableHead>
                  <TableHead>Sale Date</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>$/Sq Ft</TableHead>
                  <TableHead>Sq Ft</TableHead>
                  <TableHead>Bed/Bath</TableHead>
                  <TableHead>Distance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comps.map((comp, index) => (
                  <TableRow key={`${comp.parcel_id}-${index}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{comp.address}</div>
                        <div className="text-sm text-gray-500">
                          {comp.city}, {comp.zip}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(comp.sale_date)}</TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(comp.sale_price)}
                    </TableCell>
                    <TableCell>{formatCurrency(comp.price_per_sqft)}</TableCell>
                    <TableCell>{comp.sqft?.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {comp.beds}bd / {comp.baths}ba
                      </Badge>
                    </TableCell>
                    <TableCell>{comp.distance_miles.toFixed(2)} mi</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompsTable;