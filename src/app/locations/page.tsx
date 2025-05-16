
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Building, Gamepad2, Filter, AlertTriangle, BookOpenCheck } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { LocalizedString } from '@/types/iks';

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
  name: LocalizedString; 
  position: { lat: number; lng: number };
  type: 'historical' | 'game-origin' | 'ecological-landmark' | 'festival-site' | 'iks-research-center';
  description: LocalizedString;
  image?: string;
  dataAiHint?: string;
  link?: string;
  icon?: string; // URL to a custom marker icon
}

const sampleLocations: Location[] = [
  {
    id: 'mysore-palace',
    name: { 
      en: 'Mysore Palace (Amba Vilas Palace)',
      hi: '[hi] मैसूर महल (अंबा विलास पैलेस)',
      bn: '[bn] Mysore Palace (Amba Vilas Palace)',
      ta: '[ta] Mysore Palace (Amba Vilas Palace)',
      te: '[te] Mysore Palace (Amba Vilas Palace)',
      mr: '[mr] Mysore Palace (Amba Vilas Palace)',
      gu: '[gu] Mysore Palace (Amba Vilas Palace)',
      kn: '[kn] Mysore Palace (Amba Vilas Palace)',
      ml: '[ml] Mysore Palace (Amba Vilas Palace)',
      pa: '[pa] Mysore Palace (Amba Vilas Palace)',
      ur: '[ur] Mysore Palace (Amba Vilas Palace)',
    },
    position: { lat: 12.3051, lng: 76.6552 },
    type: 'historical',
    description: {
      en: 'A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      hi: '[hi] मैसूर में एक शानदार शाही निवास, जो अपनी इंडो-सारासेनिक वास्तुकला और जटिल शिल्प कौशल के लिए जाना जाता है।',
      bn: '[bn] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      ta: '[ta] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      te: '[te] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      mr: '[mr] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      gu: '[gu] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      kn: '[kn] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      ml: '[ml] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      pa: '[pa] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
      ur: '[ur] A stunning royal residence in Mysuru, known for its Indo-Saracenic architecture and intricate craftsmanship.',
    },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'palace india',
    link: 'https://en.wikipedia.org/wiki/Mysore_Palace',
  },
  {
    id: 'tipu-summer-palace',
    name: {
      en: "Tipu Sultan's Summer Palace",
      hi: "[hi] टीपू सुल्तान का ग्रीष्मकालीन महल",
      bn: "[bn] Tipu Sultan's Summer Palace",
      ta: "[ta] Tipu Sultan's Summer Palace",
      te: "[te] Tipu Sultan's Summer Palace",
      mr: "[mr] Tipu Sultan's Summer Palace",
      gu: "[gu] Tipu Sultan's Summer Palace",
      kn: "[kn] Tipu Sultan's Summer Palace",
      ml: "[ml] Tipu Sultan's Summer Palace",
      pa: "[pa] Tipu Sultan's Summer Palace",
      ur: "[ur] Tipu Sultan's Summer Palace",
    },
    position: { lat: 12.2968, lng: 76.6438 }, 
    type: 'historical',
    description: {
      en: "Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      hi: "[hi] श्रीरंगपट्टन में स्थित, यह महल टीपू सुल्तान का ग्रीष्मकालीन विश्राम स्थल था, जो इंडो-इस्लामिक वास्तुकला को प्रदर्शित करता है।",
      bn: "[bn] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      ta: "[ta] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      te: "[te] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      mr: "[mr] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      gu: "[gu] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      kn: "[kn] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      ml: "[ml] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      pa: "[pa] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
      ur: "[ur] Located in Srirangapatna, this palace was Tipu Sultan's summer retreat, showcasing Indo-Islamic architecture.",
    },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'historical palace',
    link: 'https://en.wikipedia.org/wiki/Tipu_Sultan%27s_Summer_Palace,_Srirangapatna',
  },
  {
    id: 'bangalore-fort',
    name: { en: 'Bangalore Fort', hi: '[hi] ಬೆಂಗಳೂರು ಕೋಟೆ', bn: '[bn] Bangalore Fort', ta: '[ta] Bangalore Fort', te: '[te] Bangalore Fort', mr: '[mr] Bangalore Fort', gu: '[gu] Bangalore Fort', kn: '[kn] Bangalore Fort', ml: '[ml] Bangalore Fort', pa: '[pa] Bangalore Fort', ur: '[ur] Bangalore Fort' },
    position: { lat: 12.9600, lng: 77.5700 },
    type: 'historical',
    description: { en: 'Originally a mud fort built by Kempe Gowda I, later rebuilt in stone by Hyder Ali, offering insights into Bengaluru\'s past.', hi: '[hi] ಮೂಲತಃ ಕೆಂಪೇಗೌಡ I ನಿರ್ಮಿಸಿದ ಮಣ್ಣಿನ ಕೋಟೆ, ನಂತರ ಹೈದರ್ ಅಲಿಯಿಂದ ಕಲ್ಲಿನಲ್ಲಿ ಪುನರ್ನಿರ್ಮಿಸಲಾಯಿತು, ಇದು ಬೆಂಗಳೂರಿನ ಭೂತಕಾಲದ ಒಳನೋಟಗಳನ್ನು ನೀಡುತ್ತದೆ.', bn: '[bn] Originally a mud fort...', ta: '[ta] Originally a mud fort...', te: '[te] Originally a mud fort...', mr: '[mr] Originally a mud fort...', gu: '[gu] Originally a mud fort...', kn: '[kn] Originally a mud fort...', ml: '[ml] Originally a mud fort...', pa: '[pa] Originally a mud fort...', ur: '[ur] Originally a mud fort...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'old fort',
    link: 'https://en.wikipedia.org/wiki/Bangalore_Fort',
  },
  // **IMPORTANT**: The rest of the sampleLocations need to be converted to LocalizedString for name and description.
  // For brevity, I am leaving them as plain strings. You'll need to update them.
  {
    id: 'kanakapura',
    name: { en: 'Kanakapura Town', hi: '[hi] Kanakapura Town' },
    position: { lat: 12.5477, lng: 77.4229 },
    type: 'historical',
    description: { en: 'A town near Bengaluru with historical significance, including ancient temples and cultural sites. Known for silk production.', hi: '[hi] A town near Bengaluru...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'temple town',
  },
  {
    id: 'chaturanga-origin',
    name: { en: 'Chaturanga Origin Area (Conceptual)', hi: '[hi] Chaturanga Origin Area (Conceptual)' },
    position: { lat: 25.0000, lng: 78.0000 }, 
    type: 'game-origin',
    description: { en: 'Chaturanga, the precursor to chess, is believed to have originated in India around the 7th century.', hi: '[hi] Chaturanga, the precursor...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'chess board',
  },
  {
    id: 'sarp-rajju-region',
    name: { en: 'Sarp-Rajju Cultural Region (Conceptual)', hi: '[hi] Sarp-Rajju Cultural Region (Conceptual)' },
    position: { lat: 22.0000, lng: 79.5000 }, 
    type: 'game-origin',
    description: { en: 'Sarp-Rajju (Snakes and Ropes/Ladders) is a game with deep philosophical roots found across India.', hi: '[hi] Sarp-Rajju (Snakes and Ropes/Ladders)...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'board game',
  },
  {
    id: 'kalaripayattu-region',
    name: { en: 'Kalaripayattu Origin Region (Kerala)', hi: '[hi] Kalaripayattu Origin Region (Kerala)' },
    position: { lat: 11.2588, lng: 75.7804 }, 
    type: 'game-origin', 
    description: { en: 'Kalaripayattu, an ancient martial art, originated in Kerala. It is known for its acrobatic movements and intricate patterns.', hi: '[hi] Kalaripayattu, an ancient martial art...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'martial arts',
  },
  {
    id: 'bannerghatta-park',
    name: { en: 'Bannerghatta National Park', hi: '[hi] Bannerghatta National Park' },
    position: { lat: 12.8009, lng: 77.5779 },
    type: 'ecological-landmark',
    description: { en: 'A diverse ecosystem near Bengaluru, home to a biological park, zoo, butterfly park, and animal rescue center.', hi: '[hi] A diverse ecosystem near Bengaluru...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'national park',
    link: 'https://en.wikipedia.org/wiki/Bannerghatta_National_Park',
  },
  {
    id: 'shivasamudra-falls',
    name: { en: 'Shivasamudra Falls', hi: '[hi] Shivasamudra Falls' },
    position: { lat: 12.2864, lng: 77.1700 },
    type: 'ecological-landmark',
    description: { en: 'A segmented waterfall on the Kaveri River, known for its scenic beauty and the Gaganachukki and Bharachukki falls.', hi: '[hi] A segmented waterfall on the Kaveri River...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'waterfall nature',
    link: 'https://en.wikipedia.org/wiki/Shivanasamudra_Falls',
  },
  {
    id: 'nandi-hills',
    name: { en: 'Nandi Hills', hi: '[hi] Nandi Hills' },
    position: { lat: 13.3702, lng: 77.6835 },
    type: 'ecological-landmark',
    description: { en: 'An ancient hill fortress and popular hill station near Bengaluru, offering panoramic views and historical temples.', hi: '[hi] An ancient hill fortress...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'hill station',
    link: 'https://en.wikipedia.org/wiki/Nandi_Hills,_India',
  },
  {
    id: 'anase-forest-area', 
    name: { en: 'Forest Area (Conceptual Anase Forest region)', hi: '[hi] Forest Area (Conceptual Anase Forest region)' },
    position: { lat: 13.1000, lng: 77.5000 }, 
    type: 'ecological-landmark',
    description: { en: 'Representative forest area near Bangalore, highlighting the region\'s biodiversity. (Note: "Anase Forest" exact location may vary).', hi: '[hi] Representative forest area near Bangalore...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'forest trees',
  },
  {
    id: 'wayanad-region',
    name: { en: 'Wayanad Region, Kerala', hi: '[hi] Wayanad Region, Kerala' },
    position: { lat: 11.6854, lng: 76.1320 },
    type: 'ecological-landmark',
    description: { en: 'A district in Kerala known for its lush green landscapes, wildlife sanctuaries, waterfalls, and spice plantations.', hi: '[hi] A district in Kerala known for its lush green landscapes...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'green hills',
    link: 'https://en.wikipedia.org/wiki/Wayanad_district',
  },
  {
    id: 'iks-chanakya',
    name: { en: 'Center for Excellence in IKS - Chanakya University', hi: '[hi] Center for Excellence in IKS - Chanakya University' },
    position: { lat: 13.0500, lng: 77.5000 }, 
    type: 'iks-research-center',
    description: { en: 'Located at Chanakya University, Karnataka, this center focuses on research and education in Indian Knowledge Systems.', hi: '[hi] Located at Chanakya University, Karnataka...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'university campus',
  },
  {
    id: 'iks-ancient-history-culture',
    name: { en: 'Center for Ancient History and Culture (Karnataka)', hi: '[hi] Center for Ancient History and Culture (Karnataka)' },
    position: { lat: 12.9716, lng: 77.5946 }, 
    type: 'iks-research-center',
    description: { en: 'An IKS center in Karnataka, exploring the region\'s rich historical and cultural heritage. (Exact location may vary)', hi: '[hi] An IKS center in Karnataka...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'library books',
  },
  {
    id: 'noopura-bhramari',
    name: { en: 'Noopura Bhramari (IKS Research)', hi: '[hi] Noopura Bhramari (IKS Research)' },
    position: { lat: 12.9716, lng: 77.5946 }, 
    type: 'iks-research-center',
    description: { en: 'A research center in Bengaluru focused on Indian Knowledge Systems, particularly in arts and culture.', hi: '[hi] A research center in Bengaluru...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'research institute',
  },
  {
    id: 'iks-kalaripayattu-siddhar',
    name: { en: 'IKS Center for Kalaripayattu and Siddhar Tradition (Kerala)', hi: '[hi] IKS Center for Kalaripayattu and Siddhar Tradition (Kerala)' },
    position: { lat: 8.5241, lng: 76.9366 }, 
    type: 'iks-research-center',
    description: { en: 'A center in Kerala focusing on traditional martial arts (Kalaripayattu) and Siddha medicinal practices.', hi: '[hi] A center in Kerala focusing...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'traditional medicine',
  },
  {
    id: 'iit-guwahati-iks',
    name: { en: 'IKS Center - IIT Guwahati', hi: '[hi] IKS Center - IIT Guwahati' },
    position: { lat: 26.1804, lng: 91.6954 },
    type: 'iks-research-center',
    description: { 
      en: 'The Centre for Indian Knowledge Systems at IIT Guwahati is an academic center dedicated to preserving, documenting, and building upon a philosophic and scientific understanding of Indian Traditional Knowledge Systems.', 
      hi: '[hi] आईआईटी गुवाहाटी में भारतीय ज्ञान प्रणाली केंद्र एक अकादमिक केंद्र है जो भारतीय पारंपरिक ज्ञान प्रणालियों की दार्शनिक और वैज्ञानिक समझ को संरक्षित करने, दस्तावेज बनाने और उस पर निर्माण करने के लिए समर्पित है।',
      bn: '[bn] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      ta: '[ta] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      te: '[te] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      mr: '[mr] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      gu: '[gu] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      kn: '[kn] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      ml: '[ml] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      pa: '[pa] The Centre for Indian Knowledge Systems at IIT Guwahati...',
      ur: '[ur] The Centre for Indian Knowledge Systems at IIT Guwahati...',
    }, 
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'university building',
    link: 'https://www.iitg.ac.in/iks/',
  },
   {
    id: 'moe-iks-center-example',
    name: { en: 'Ministry of Education IKS Center (Generic Example)', hi: '[hi] Ministry of Education IKS Center (Generic Example)' },
    position: { lat: 28.6139, lng: 77.2090 }, 
    type: 'iks-research-center',
    description: { en: 'One of the many IKS Centers established by the Ministry of Education to promote research, education, and dissemination of IKS.', hi: '[hi] One of the many IKS Centers established by the Ministry of Education...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'government building',
  },
  {
    id: 'hampi',
    name: { en: 'Hampi UNESCO World Heritage Site', hi: '[hi] Hampi UNESCO World Heritage Site' },
    position: { lat: 15.3350, lng: 76.4600 },
    type: 'historical',
    description: { en: 'Ancient capital of the Vijayanagara Empire, rich in temples and ruins showcasing Dravidian architecture.', hi: '[hi] Ancient capital of the Vijayanagara Empire...' },
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'ancient ruins',
    link: 'https://en.wikipedia.org/wiki/Hampi',
  },
   {
    id: 'kumbh-mela',
    name: { en: 'Kumbh Mela Site (e.g., Prayagraj)', hi: '[hi] Kumbh Mela Site (e.g., Prayagraj)' },
    position: { lat: 25.4440, lng: 81.8439 },
    type: 'festival-site',
    description: { en: 'One of the largest peaceful gatherings in the world, where Hindus bathe in sacred rivers.', hi: '[hi] One of the largest peaceful gatherings in the world...' },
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
  const { language, t } = useLanguage();

  const filterOptions = [
    { id: 'historical', labelKey: 'locationsFilterHistorical' },
    { id: 'gameOrigins', labelKey: 'locationsFilterGameOrigins' },
    { id: 'ecologicalLandmarks', labelKey: 'locationsFilterEcological' },
    { id: 'festivalSites', labelKey: 'locationsFilterFestivals' },
    { id: 'iksResearchCenters', labelKey: 'locationsFilterResearch' },
  ] as const;
  
  type FilterKeys = typeof filterOptions[number]['id'];

  const [filterState, setFilterState] = useState<Record<FilterKeys, boolean>>({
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

  const handleFilterChange = (filterName: FilterKeys) => {
    setFilterState(prev => ({ ...prev, [filterName]: !prev[filterName] }));
    setSelectedLocation(null); 
  };

  const handleMapLoadError = useCallback((error: Error) => {
    console.error("Map loading error:", error);
    setMapLoadErrorMessage(t('locationsMapLoadError', { message: error.message }) || `Failed to load Google Maps. ${error.message}. This may be due to API key issues or billing not being enabled on the Google Cloud Project.`);
  }, [t]);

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
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('iksLocationsTitle')}</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          {t('locationsPageDescription')}
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary flex items-center">
            <Filter className="mr-2 h-5 w-5" /> {t('locationsFilterTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 items-center">
              {filterOptions.map((filter) => (
                <div key={filter.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={filter.id}
                    checked={filterState[filter.id]}
                    onCheckedChange={() => handleFilterChange(filter.id)}
                    aria-label={t('locationsFilterAriaLabel', { filterName: t(filter.labelKey) })}
                  />
                  <Label htmlFor={filter.id} className="text-sm font-normal text-muted-foreground capitalize">
                    {t(filter.labelKey)}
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
              <AlertTriangle className="mr-2 h-5 w-5" /> {t('locationsMapErrorTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive-foreground">{mapLoadErrorMessage}</p>
            <p className="text-sm text-destructive-foreground/80 mt-2">
              {t('locationsMapErrorGuidance')}
            </p>
          </CardContent>
        </Card>
      )}

      {isClient && !mapLoadErrorMessage && (
        <LoadScript googleMapsApiKey={MAP_API_KEY} onError={handleMapLoadError} loadingElement={<div className="text-center p-4">{t('locationsMapLoading')}</div>}>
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
                  title={location.name[language] || location.name.en}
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
                  <h3 className="font-bold text-md mb-1 text-primary">{selectedLocation.name[language] || selectedLocation.name.en}</h3>
                  <p className="text-muted-foreground mb-2">{selectedLocation.description[language] || selectedLocation.description.en}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </LoadScript>
      )}
      {!isClient && <div className="text-center p-4">{t('locationsMapInitializing')}</div>}
    </div>
  );
}

    