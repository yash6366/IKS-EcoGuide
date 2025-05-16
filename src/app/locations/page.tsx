
'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export default function LocationsPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, and IKS-rich regions.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center">
            <MapPin className="h-8 w-8 mr-3 text-primary" />
            <CardTitle className="text-2xl font-semibold text-primary">Interactive IKS Map</CardTitle>
          </div>
          <CardDescription className="text-md">
            This feature is intended to display IKS-related locations on an interactive map.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 text-center bg-muted/30 rounded-md">
            <MapPin className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">Interactive Map Unavailable</h3>
            <p className="text-muted-foreground mb-2">
              To use the interactive map feature, the Google Maps JavaScript API must be properly configured.
              This includes:
            </p>
            <ul className="list-disc list-inside text-left text-muted-foreground mx-auto max-w-md mb-4">
              <li>A valid Google Maps API key.</li>
              <li>Billing enabled for the Google Cloud Project associated with the API key.</li>
              <li>The API key must be correctly restricted in the Google Cloud Console for security.</li>
            </ul>
            <p className="text-muted-foreground">
              Currently, the map cannot be displayed. Please ensure the necessary setup is complete in your Google Cloud Console.
            </p>
            <p className="text-sm text-destructive-foreground mt-3 p-2 bg-destructive/20 rounded-md">
              <strong>Note:</strong> The Google Maps Platform services require an active billing account, even if your usage falls within the free tier.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-primary">Nearby Place Search (Future Feature)</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>
            Soon, you'll be able to search for IKS-related places near your current location or a chosen address.
            This feature will utilize the Google Places API (subject to similar API setup requirements).
          </CardDescription>
          <div className="mt-4 p-4 bg-muted/30 rounded-md text-center">
            <p className="text-muted-foreground">Search functionality coming soon!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
