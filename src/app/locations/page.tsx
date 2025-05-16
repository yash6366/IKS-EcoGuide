
'use client';

import { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

// !! IMPORTANT SECURITY NOTE !!
// The API key is hardcoded here for demonstration purposes.
// In a production app, this key MUST be secured:
// 1. Restrict it in Google Cloud Console (HTTP referrers, API restrictions).
// 2. Ideally, use it only on a backend server and proxy API requests.
// Exposing it client-side like this is a security risk.
// 3. Ensure billing is enabled for the Google Cloud Project associated with this key.
const GOOGLE_MAPS_API_KEY = "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0";

const mapContainerStyle = {
  width: '100%',
  height: '600px',
  borderRadius: '0.5rem',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
};

const center = {
  lat: 20.5937, // Centered on India
  lng: 78.9629,
};

interface IKSLocation {
  id: number;
  name: string;
  position: { lat: number; lng: number };
  description: string;
  image: string;
  link?: string;
  imageHint: string;
}

const iksLocations: IKSLocation[] = [
  {
    id: 1,
    name: 'Nalanda University Ruins',
    position: { lat: 25.1350, lng: 85.4445 },
    description: 'Ancient center of learning, embodying IKS principles in education and philosophy.',
    image: 'https://placehold.co/200x150.png',
    link: 'https://en.wikipedia.org/wiki/Nalanda',
    imageHint: 'ancient ruins'
  },
  {
    id: 2,
    name: 'Mahabalipuram (Shore Temple)',
    position: { lat: 12.6180, lng: 80.1927 },
    description: 'Site of ancient Dravidian architecture and rock-cut temples, showcasing traditional craftsmanship.',
    image: 'https://placehold.co/200x150.png',
    link: 'https://en.wikipedia.org/wiki/Shore_Temple',
    imageHint: 'temple architecture'
  },
  {
    id: 3,
    name: 'Origin of Chaturanga (Possibly Kannauj)',
    position: { lat: 27.0500, lng: 79.9167 },
    description: 'Chaturanga, the precursor to chess, originated in India, reflecting ancient strategic thought.',
    image: 'https://placehold.co/200x150.png',
    link: 'https://en.wikipedia.org/wiki/Chaturanga',
    imageHint: 'chess board'
  },
  {
    id: 4,
    name: 'Ayurvedic Healing Center (Rishikesh)',
    position: { lat: 30.0869, lng: 78.2676 },
    description: 'Rishikesh is renowned for its traditional Ayurvedic practices and Yoga, key parts of IKS for health and wellness.',
    image: 'https://placehold.co/200x150.png',
    link: 'https://en.wikipedia.org/wiki/Ayurveda',
    imageHint: 'herbal medicine'
  },
  {
    id: 5,
    name: 'Stepwells of Gujarat (Rani ki Vav)',
    position: { lat: 23.8589, lng: 72.1017 },
    description: 'Intricate stepwells like Rani ki Vav showcase advanced traditional water management systems.',
    image: 'https://placehold.co/200x150.png',
    link: 'https://en.wikipedia.org/wiki/Rani_ki_Vav',
    imageHint: 'stepwell architecture'
  }
];

export default function LocationsPage() {
  const [selectedLocation, setSelectedLocation] = useState<IKSLocation | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);


  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, and IKS-rich regions on an interactive map.
        </p>
        <Card className="mt-2 bg-destructive/10 border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive text-lg">Important: API Key & Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-destructive/90 space-y-1">
              <p>The Google Maps API key used on this page is for demonstration purposes only. In a real application, API keys must be secured (e.g., HTTP referrer restrictions) in the Google Cloud Console to prevent unauthorized use.</p>
              <p><strong>Additionally, Google Maps Platform services require billing to be enabled for the associated Google Cloud Project. If the map doesn't load, please ensure billing is active for your project.</strong></p>
              <p>This example uses a client-side key which is a security risk for production. For production, consider backend proxying for API calls.</p>
            </CardDescription>
          </CardContent>
        </Card>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center">
            <MapPin className="h-8 w-8 mr-3 text-primary" />
            <CardTitle className="text-2xl font-semibold text-primary">Interactive IKS Map</CardTitle>
          </div>
          <CardDescription className="text-md">
            Click on markers to learn more about each location.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isClient ? (
            <LoadScript
              googleMapsApiKey={GOOGLE_MAPS_API_KEY}
              libraries={['places']}
              loadingElement={<div className="text-center p-4">Loading Map... (Ensure API key is valid and billing is enabled in Google Cloud)</div>}
              onError={(error) => {
                console.error("Google Maps LoadScript Error:", error);
                setMapLoadErrorMessage(`Failed to load map. Error: ${error.message}. Please ensure billing is enabled for your Google Cloud project and the API key is valid.`);
              }}
            >
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={5}
                onLoad={() => console.log("Map loaded successfully")}
                onUnmount={() => console.log("Map unmounted")}
              >
                {iksLocations.map((location) => (
                  <Marker
                    key={location.id}
                    position={location.position}
                    title={location.name}
                    onClick={() => {
                      setSelectedLocation(location);
                    }}
                  />
                ))}

                {selectedLocation && (
                  <InfoWindow
                    position={selectedLocation.position}
                    onCloseClick={() => {
                      setSelectedLocation(null);
                    }}
                  >
                    <div className="p-1 space-y-1 max-w-xs">
                      <h3 className="text-md font-semibold text-primary">{selectedLocation.name}</h3>
                      <div className="relative h-20 w-full rounded overflow-hidden my-1">
                         <Image
                          src={selectedLocation.image}
                          alt={selectedLocation.name}
                          fill
                          style={{ objectFit: 'cover' }}
                          data-ai-hint={selectedLocation.imageHint}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground leading-tight">{selectedLocation.description}</p>
                      {selectedLocation.link && (
                         <Link href={selectedLocation.link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline block mt-1">
                          Learn more &rarr;
                        </Link>
                      )}
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>
          ) : (
            <div className="text-center p-10 bg-muted/30 rounded-md">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-lg text-muted-foreground">Loading map interface...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {isClient && mapLoadErrorMessage && (
        <Card className="mt-4 bg-destructive/20 border-destructive text-destructive-foreground">
          <CardHeader>
            <CardTitle>Map Loading Issue</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{mapLoadErrorMessage}</p>
            <p className="mt-2">Please check your browser's console for more details and verify your Google Maps API key setup and project billing status in the Google Cloud Console.</p>
          </CardContent>
        </Card>
      )}

       <Card className="mt-8 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-primary">Nearby Place Search (Future Feature)</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>
            Soon, you'll be able to search for IKS-related places near your current location or a chosen address.
            This feature will utilize the Google Places API.
          </CardDescription>
          <div className="mt-4 p-4 bg-muted/30 rounded-md text-center">
            <p className="text-muted-foreground">Search functionality coming soon!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
