'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Building, Gamepad2, Filter, AlertTriangle, BookOpenCheck, ExternalLink } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { LocalizedString } from '@/types/iks';
import Link from 'next/link';
import placeholderImages from '@/lib/placeholder-images.json';

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""; 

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
        id: 'nalanda',
        name: { en: 'Nalanda University', hi: 'नालंदा विश्वविद्यालय' },
        position: { lat: 25.1351, lng: 85.4443 },
        type: 'historical',
        description: { en: 'An ancient center of higher learning in Bihar, considered one of the world\'s first residential universities.', hi: 'बिहार में उच्च शिक्षा का एक प्राचीन केंद्र, जिसे दुनिया के पहले आवासीय विश्वविद्यालयों में से एक माना जाता है।' },
        image: placeholderImages.locations.nalanda.src,
        dataAiHint: placeholderImages.locations.nalanda.hint,
    },
    {
        id: 'hampi',
        name: { en: 'Hampi, Karnataka', hi: 'हम्पी, कर्नाटक' },
        position: { lat: 15.3350, lng: 76.4600 },
        type: 'historical',
        description: { en: 'The capital of the Vijayanagara Empire, known for its stunning ruins and connection to the epic Ramayana.', hi: 'विजयनगर साम्राज्य की राजधानी, जो अपने आश्चर्यजनक खंडहरों और महाकाव्य रामायण से संबंध के लिए जानी जाती है।' },
        image: placeholderImages.locations.hampi.src,
        dataAiHint: placeholderImages.locations.hampi.hint,
    },
    {
        id: 'mahabharata-chaupar',
        name: { en: 'Origin of Chaupar (Pachisi)', hi: 'चौपड़ (पचीसी) की उत्पत्ति' },
        position: { lat: 29.1492, lng: 79.4478 },
        type: 'game-origin',
        description: { en: 'Associated with the epic Mahabharata, where the game of dice plays a pivotal role. The region around Hastinapur is considered its heartland.', hi: 'महाभारत महाकाव्य से जुड़ा हुआ है, जहां पासे का खेल एक महत्वपूर्ण भूमिका निभाता है। हस्तिनापुर के आसपास का क्षेत्र इसका हृदय स्थल माना जाता है।' },
        image: placeholderImages.locations["mahabharata-chaupar"].src,
        dataAiHint: placeholderImages.locations["mahabharata-chaupar"].hint,
        link: '/games/chaupar'
    },
    {
        id: 'bishnoi-villages',
        name: { en: 'Bishnoi Villages, Rajasthan', hi: 'बिश्नोई गांव, राजस्थान' },
        position: { lat: 26.2238, lng: 72.9378 },
        type: 'ecological-landmark',
        description: { en: 'Home to the Bishnoi community, known for their deep reverence for nature and their historic role in protecting the Khejri trees.', hi: 'बिश्नोई समुदाय का घर, जो प्रकृति के प्रति अपनी गहरी श्रद्धा और खेजड़ी के पेड़ों की रक्षा में अपनी ऐतिहासिक भूमिका के लिए जाना जाता है।' },
        image: placeholderImages.locations["bishnoi-villages"].src,
        dataAiHint: placeholderImages.locations["bishnoi-villages"].hint,
    },
    {
        id: 'kumbh-mela',
        name: { en: 'Kumbh Mela Sites', hi: 'कुंभ मेला स्थल' },
        position: { lat: 25.4358, lng: 81.8463 }, // Prayagraj
        type: 'festival-site',
        description: { en: 'One of the four sacred sites (along with Haridwar, Ujjain, Nashik) of the Kumbh Mela, a major Hindu pilgrimage and festival promoting spiritual cleansing.', hi: 'कुंभ मेले के चार पवित्र स्थलों में से एक (हरिद्वार, उज्जैन, नासिक के साथ), जो आध्यात्मिक शुद्धि को बढ़ावा देने वाला एक प्रमुख हिंदू तीर्थ और त्योहार है।' },
        image: placeholderImages.locations["kumbh-mela"].src,
        dataAiHint: placeholderImages.locations["kumbh-mela"].hint,
    },
    {
        id: 'iit-kgp-iks',
        name: { en: 'Center for IKS, IIT Kharagpur', hi: 'IKS केंद्र, IIT खड़गपुर' },
        position: { lat: 22.3145, lng: 87.3091 },
        type: 'iks-research-center',
        description: { en: 'A leading center dedicated to the scientific research and validation of Indian Knowledge Systems.', hi: 'भारतीय ज्ञान प्रणालियों के वैज्ञानिक अनुसंधान और सत्यापन के लिए समर्पित एक प्रमुख केंद्र।' },
        link: 'http://www.iks.iitkgp.ac.in/',
    },
    {
        id: 'varanasi-ghats',
        name: { en: 'Varanasi Ghats, Uttar Pradesh', hi: 'वाराणसी घाट, उत्तर प्रदेश' },
        position: { lat: 25.3109, lng: 83.0104 },
        type: 'historical',
        description: { en: 'One of the oldest continuously inhabited cities in the world, renowned for its ghats along the Ganges and its spiritual significance.', hi: 'दुनिया के सबसे पुराने लगातार बसे शहरों में से एक, गंगा के किनारे अपने घाटों और अपने आध्यात्मिक महत्व के लिए प्रसिद्ध है।' },
        image: placeholderImages.locations["varanasi-ghats"].src,
        dataAiHint: placeholderImages.locations["varanasi-ghats"].hint,
    },
    {
        id: 'konark-sun-temple',
        name: { en: 'Konark Sun Temple, Odisha', hi: 'कोणार्क सूर्य मंदिर, ओडिशा' },
        position: { lat: 19.8876, lng: 86.0945 },
        type: 'historical',
        description: { en: 'A 13th-century CE temple dedicated to the sun god Surya, an architectural marvel of Kalinga architecture.', hi: 'सूर्य देव को समर्पित 13वीं शताब्दी का मंदिर, कलिंग वास्तुकला का एक वास्तुशिल्प चमत्कार है।' },
        image: placeholderImages.locations["konark-sun-temple"].src,
        dataAiHint: placeholderImages.locations["konark-sun-temple"].hint,
    },
    {
        id: 'auroville',
        name: { en: 'Auroville, Tamil Nadu', hi: 'ऑरोविले, तमिलनाडु' },
        position: { lat: 12.0068, lng: 79.8094 },
        type: 'ecological-landmark',
        description: { en: 'An experimental township dedicated to human unity and sustainable living, based on the vision of Sri Aurobindo and The Mother.', hi: 'श्री अरबिंदो और द मदर के दृष्टिकोण के आधार पर मानव एकता और टिकाऊ जीवन के लिए समर्पित एक प्रयोगात्मक टाउनशिप।' },
        image: placeholderImages.locations.auroville.src,
        dataAiHint: placeholderImages.locations.auroville.hint,
        link: 'https://auroville.org/',
    },
    {
        id: 'takshashila',
        name: { en: 'Takshashila (Taxila), Pakistan', hi: 'तक्षशिला, पाकिस्तान' },
        position: { lat: 33.7461, lng: 72.7893 },
        type: 'historical',
        description: { en: 'An ancient center of learning that predates Nalanda, a cornerstone of ancient Indian knowledge systems.', hi: 'नालंदा से पहले का एक प्राचीन शिक्षण केंद्र, जो प्राचीन भारतीय ज्ञान प्रणालियों का एक आधारशिला है।' },
        image: placeholderImages.locations.takshashila.src,
        dataAiHint: placeholderImages.locations.takshashila.hint,
    },
    {
        id: 'bylakuppe',
        name: { en: 'Bylakuppe, Karnataka', hi: 'बायलकुप्पे, कर्नाटक' },
        position: { lat: 12.4439, lng: 76.1362 },
        type: 'iks-research-center',
        description: { en: 'The largest Tibetan settlement outside of Tibet, a major center for the study of Buddhist philosophy and tradition.', hi: 'तिब्बत के बाहर सबसे बड़ी तिब्बती बस्ती, बौद्ध दर्शन और परंपरा के अध्ययन का एक प्रमुख केंद्र है।' },
        image: placeholderImages.locations.bylakuppe.src,
        dataAiHint: placeholderImages.locations.bylakuppe.hint,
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
    if (error.message.includes('BillingNotEnabledMapError')) {
      setMapLoadErrorMessage(t('locationsMapBillingError'));
    } else {
      setMapLoadErrorMessage(t('locationsMapLoadError', { message: error.message }));
    }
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
                    checked={filterState[filter.id as FilterKeys]}
                    onCheckedChange={() => handleFilterChange(filter.id as FilterKeys)}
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
                <div className="p-1 max-w-xs text-sm font-sans">
                  {selectedLocation.image && (
                    <img 
                      src={selectedLocation.image}
                      alt={selectedLocation.name[language] || selectedLocation.name.en}
                      className="w-full h-auto rounded-md mb-2 shadow-md"
                      data-ai-hint={selectedLocation.dataAiHint}
                    />
                  )}
                  <h3 className="font-bold text-md mb-1 text-primary">{selectedLocation.name[language] || selectedLocation.name.en}</h3>
                  <p className="text-muted-foreground mb-2">{selectedLocation.description[language] || selectedLocation.description.en}</p>
                   {selectedLocation.link && (
                    <Button variant="outline" size="sm" asChild className="text-xs">
                      <Link href={selectedLocation.link} target="_blank" rel="noopener noreferrer">
                        {t('learnMoreButton') || 'Learn More'} <ExternalLink className="ml-1 h-3 w-3"/>
                      </Link>
                    </Button>
                  )}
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
