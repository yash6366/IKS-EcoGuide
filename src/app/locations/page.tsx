
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Building, Gamepad2, Filter, AlertTriangle, BookOpenCheck } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

const MAP_API_KEY = "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0"; 

const indiaCenter = {
  lat: 20.5937,
  lng: 78.9629,
};

const mapContainerStyle = {
  height: '500px',
  width: '100%',
  borderRadius: '0.5rem',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
};

interface Location {
  id: string;
  name: string;
  position: { lat: number; lng: number };
  type: 'historical' | 'game-origin' | 'ecological-landmark' | 'festival-site' | 'iks-research-center';
  description: string;
  image?: string;
  dataAiHint?: string;
  link?: string;
  icon?: string; // URL to a custom marker icon
}

const sampleLocations: Location[] = [
  // Historical Places
  {
    id: 'mysore-palace',
    name: 'Mysore Palace (Amba Vilas Palace)',
    position: { lat: 12.3051, lng: 76.6552 },
    type: 'historical',
    description: 'A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'palace india',
    link: 'https://en.wikipedia.org/wiki/Mysore_Palace',
  },
  {
    id: 'tipu-summer-palace',
    name: "Tipu Sultan's Summer Palace",
    position: { lat: 12.2968, lng: 76.6438 }, // In Srirangapatna, near Mysuru
    type: 'historical',
    description: "Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'historical palace',
    link: 'https://en.wikipedia.org/wiki/Tipu_Sultan%27s_Summer_Palace,_Srirangapatna',
  },
  {
    id: 'bangalore-fort',
    name: 'Bangalore Fort',
    position: { lat: 12.9600, lng: 77.5700 },
    type: 'historical',
    description: 'Originally a mud fort built by Kempe Gowda I, later rebuilt in stone by Hyder Ali, offering insights into Bengaluru\'s past.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'old fort',
    link: 'https://en.wikipedia.org/wiki/Bangalore_Fort',
  },
  {
    id: 'kanakapura',
    name: 'Kanakapura Town',
    position: { lat: 12.5477, lng: 77.4229 },
    type: 'historical',
    description: 'A town near Bengaluru with historical significance, including ancient temples and cultural sites. Known for silk production.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'temple town',
  },
  // Game Origins (Conceptual / Regional)
  {
    id: 'chaturanga-origin',
    name: 'Chaturanga Origin Area (Conceptual)',
    position: { lat: 25.0000, lng: 78.0000 }, // General North India region
    type: 'game-origin',
    description: 'Chaturanga, the precursor to chess, is believed to have originated in India around the 7th century.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'chess board',
  },
  {
    id: 'sarp-rajju-region',
    name: 'Sarp-Rajju Cultural Region (Conceptual)',
    position: { lat: 22.0000, lng: 79.5000 }, // Central India
    type: 'game-origin',
    description: 'Sarp-Rajju (Snakes and Ropes/Ladders) is a game with deep philosophical roots found across India.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'board game',
  },
  {
    id: 'kalaripayattu-region',
    name: 'Kalaripayattu Origin Region (Kerala)',
    position: { lat: 11.2588, lng: 75.7804 }, // Kozhikode, Kerala - a prominent area for Kalaripayattu
    type: 'game-origin', // Considering it a traditional physical 'game'/art form
    description: 'Kalaripayattu, an ancient martial art, originated in Kerala. It is known for its acrobatic movements and intricate patterns.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'martial arts',
  },
  // Ecological Landmarks
  {
    id: 'bannerghatta-park',
    name: 'Bannerghatta National Park',
    position: { lat: 12.8009, lng: 77.5779 },
    type: 'ecological-landmark',
    description: 'A diverse ecosystem near Bengaluru, home to a biological park, zoo, butterfly park, and animal rescue center.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'national park',
    link: 'https://en.wikipedia.org/wiki/Bannerghatta_National_Park',
  },
  {
    id: 'shivasamudra-falls',
    name: 'Shivasamudra Falls',
    position: { lat: 12.2864, lng: 77.1700 },
    type: 'ecological-landmark',
    description: 'A segmented waterfall on the Kaveri River, known for its scenic beauty and the Gaganachukki and Bharachukki falls.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'waterfall nature',
    link: 'https://en.wikipedia.org/wiki/Shivanasamudra_Falls',
  },
  {
    id: 'nandi-hills',
    name: 'Nandi Hills',
    position: { lat: 13.3702, lng: 77.6835 },
    type: 'ecological-landmark',
    description: 'An ancient hill fortress and popular hill station near Bengaluru, offering panoramic views and historical temples.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'hill station',
    link: 'https://en.wikipedia.org/wiki/Nandi_Hills,_India',
  },
  {
    id: 'anase-forest-area', // Using a representative point if specific "Anase Forest" is not well-defined
    name: 'Forest Area (Conceptual Anase Forest region)',
    position: { lat: 13.1000, lng: 77.5000 }, // A general forest area north-west of Bengaluru
    type: 'ecological-landmark',
    description: 'Representative forest area near Bangalore, highlighting the region\'s biodiversity. (Note: "Anase Forest" exact location may vary).',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'forest trees',
  },
  {
    id: 'wayanad-region',
    name: 'Wayanad Region, Kerala',
    position: { lat: 11.6854, lng: 76.1320 },
    type: 'ecological-landmark',
    description: 'A district in Kerala known for its lush green landscapes, wildlife sanctuaries, waterfalls, and spice plantations.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'green hills',
    link: 'https://en.wikipedia.org/wiki/Wayanad_district',
  },
  // IKS Research Centers
  {
    id: 'iks-chanakya',
    name: 'Center for Excellence in IKS - Chanakya University',
    position: { lat: 13.0500, lng: 77.5000 }, // Approximate for Chanakya University, Bengaluru
    type: 'iks-research-center',
    description: 'Located at Chanakya University, Karnataka, this center focuses on research and education in Indian Knowledge Systems.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'university campus',
  },
  {
    id: 'iks-ancient-history-culture',
    name: 'Center for Ancient History and Culture (Karnataka)',
    position: { lat: 12.9716, lng: 77.5946 }, // Generic Bengaluru point, as specific center may vary
    type: 'iks-research-center',
    description: 'An IKS center in Karnataka, exploring the region\'s rich historical and cultural heritage. (Exact location may vary)',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'library books',
  },
  {
    id: 'noopura-bhramari',
    name: 'Noopura Bhramari (IKS Research)',
    position: { lat: 12.9716, lng: 77.5946 }, // Specific location if known, else generic Bengaluru
    type: 'iks-research-center',
    description: 'A research center in Bengaluru focused on Indian Knowledge Systems, particularly in arts and culture.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'research institute',
  },
  {
    id: 'iks-kalaripayattu-siddhar',
    name: 'IKS Center for Kalaripayattu and Siddhar Tradition (Kerala)',
    position: { lat: 8.5241, lng: 76.9366 }, // Thiruvananthapuram, Kerala - a hub for traditional practices
    type: 'iks-research-center',
    description: 'A center in Kerala focusing on traditional martial arts (Kalaripayattu) and Siddha medicinal practices.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'traditional medicine',
  },
  {
    id: 'iit-guwahati-iks',
    name: 'IKS Center - IIT Guwahati',
    position: { lat: 26.1804, lng: 91.6954 },
    type: 'iks-research-center',
    description: 'The Centre for Indian Knowledge Systems at IIT Guwahati is an academic center dedicated to preserving, documenting, and building upon a philosophic and scientific understanding of Indian Traditional Knowledge Systems.', // Updated description
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'university building',
    link: 'https://www.iitg.ac.in/iks/',
  },
  // Example of a more generic MOE IKS Center
   {
    id: 'moe-iks-center-example',
    name: 'Ministry of Education IKS Center (Generic Example)',
    position: { lat: 28.6139, lng: 77.2090 }, // Delhi, as a central point
    type: 'iks-research-center',
    description: 'One of the many IKS Centers established by the Ministry of Education to promote research, education, and dissemination of IKS.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'government building',
  },
  // Old locations to keep some variety
  {
    id: 'hampi',
    name: 'Hampi UNESCO World Heritage Site',
    position: { lat: 15.3350, lng: 76.4600 },
    type: 'historical',
    description: 'Ancient capital of the Vijayanagara Empire, rich in temples and ruins showcasing Dravidian architecture.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'ancient ruins',
    link: 'https://en.wikipedia.org/wiki/Hampi',
  },
   {
    id: 'kumbh-mela',
    name: 'Kumbh Mela Site (e.g., Prayagraj)',
    position: { lat: 25.4440, lng: 81.8439 },
    type: 'festival-site',
    description: 'One of the largest peaceful gatherings in the world, where Hindus bathe in sacred rivers.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'festival crowd',
  }
];

const getMarkerIconUrl = (type: Location['type']) => {
  switch (type) {
    case 'historical': return 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png';
    case 'game-origin': return 'https://maps.google.com/mapfiles/ms/icons/green-dot.png';
    case 'ecological-landmark': return 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png';
    case 'festival-site': return 'https://maps.google.com/mapfiles/ms/icons/purple-dot.png';
    case 'iks-research-center': return 'https://maps.google.com/mapfiles/ms/icons/orange-dot.png'; 
    default: return 'https://maps.google.com/mapfiles/ms/icons/red-dot.png';
  }
};


export default function LocationsPage() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);

  const [filterState, setFilterState] = useState({
    historical: true,
    gameOrigins: true,
    ecologicalLandmarks: true,
    festivalSites: true,
    iksResearchCenters: true, 
  });

  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleMarkerClick = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleFilterChange = (filterName: keyof typeof filterState) => {
    setFilterState(prev => ({ ...prev, [filterName]: !prev[filterName] }));
    setSelectedLocation(null); 
  };

  const handleMapLoadError = useCallback((error: Error) => {
    console.error("Map loading error:", error);
    setMapLoadErrorMessage(`Failed to load Google Maps. ${error.message}. This may be due to API key issues or billing not being enabled on the Google Cloud Project.`);
  }, []);

  const filteredLocations = sampleLocations.filter(loc => {
    if (loc.type === 'historical' && !filterState.historical) return false;
    if (loc.type === 'game-origin' && !filterState.gameOrigins) return false;
    if (loc.type === 'ecological-landmark' && !filterState.ecologicalLandmarks) return false;
    if (loc.type === 'festival-site' && !filterState.festivalSites) return false;
    if (loc.type === 'iks-research-center' && !filterState.iksResearchCenters) return false; 
    return true;
  });

  let infoWindowPixelOffset;
  if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.Size) {
    infoWindowPixelOffset = new window.google.maps.Size(0, -30);
  }


  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <MapPin className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, ecological landmarks, and IKS research centers.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary flex items-center">
            <Filter className="mr-2 h-5 w-5" /> Filter Map Layers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 items-center">
              {(Object.keys(filterState) as Array<keyof typeof filterState>).map((key) => (
                <div key={key} className="flex items-center space-x-2">
                  <Checkbox
                    id={key}
                    checked={filterState[key]}
                    onCheckedChange={() => handleFilterChange(key)}
                    aria-label={`Filter ${key.replace(/([A-Z])/g, ' $1').trim()}`}
                  />
                  <Label htmlFor={key} className="text-sm font-normal text-muted-foreground capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()} 
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {mapLoadErrorMessage && (
        <Card className="bg-destructive/10 border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive-foreground flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" /> Map Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive-foreground">{mapLoadErrorMessage}</p>
            <p className="text-sm text-destructive-foreground/80 mt-2">
              This usually means there's an issue with the Google Maps API key or billing is not enabled on the associated Google Cloud Project.
              Please check the browser console for more specific error messages from Google.
            </p>
          </CardContent>
        </Card>
      )}

      {isClient && !mapLoadErrorMessage && (
        <LoadScript googleMapsApiKey={MAP_API_KEY} onError={handleMapLoadError} loadingElement={<div className="text-center p-4">Loading map...</div>}>
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={selectedLocation ? selectedLocation.position : indiaCenter}
            zoom={selectedLocation ? 12 : 5}
            options={{
              streetViewControl: false,
              mapTypeControl: true,
              fullscreenControl: true,
            }}
          >
            {filteredLocations.map((location) => {
              let markerIconConfig;
              const iconUrl = getMarkerIconUrl(location.type);
              if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.Size) {
                markerIconConfig = {
                  url: iconUrl,
                  scaledSize: new window.google.maps.Size(30, 30),
                };
              } else {
                markerIconConfig = iconUrl; 
              }
              return (
                <Marker
                  key={location.id}
                  position={location.position}
                  onClick={() => handleMarkerClick(location)}
                  icon={markerIconConfig}
                />
              );
            })}
            {selectedLocation && (
              <InfoWindow
                position={selectedLocation.position}
                onCloseClick={() => setSelectedLocation(null)}
                options={{
                    pixelOffset: infoWindowPixelOffset
                }}
              >
                <div className="p-1 max-w-xs text-sm">
                  <h3 className="font-bold text-md mb-1 text-primary">{selectedLocation.name}</h3>
                  {selectedLocation.image && (
                    <div className="relative w-full h-24 mb-2 rounded overflow-hidden">
                        <Image 
                            src={selectedLocation.image} 
                            alt={selectedLocation.name} 
                            fill
                            style={{objectFit: "cover"}}
                            data-ai-hint={selectedLocation.dataAiHint || "location image"}
                        />
                    </div>
                  )}
                  <p className="text-muted-foreground mb-2">{selectedLocation.description}</p>
                  {selectedLocation.link && (
                    <Button asChild variant="link" size="sm" className="p-0 h-auto text-xs">
                      <a href={selectedLocation.link} target="_blank" rel="noopener noreferrer">
                        Learn More &rarr;
                      </a>
                    </Button>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </LoadScript>
      )}
      {!isClient && <div className="text-center p-4">Initializing map components...</div>}
    </div>
  );
}

