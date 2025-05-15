
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export default function LocationsPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, and IKS-rich regions on an interactive map.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center">
            <MapPin className="h-8 w-8 mr-3 text-primary" />
            <CardTitle className="text-2xl font-semibold text-primary">Interactive Map Coming Soon!</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-md mb-4">
            We are working on integrating an interactive map to help you explore locations significant to Indian Knowledge Systems.
            This feature will allow you to:
          </CardDescription>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>View locations of historical IKS sites.</li>
            <li>Discover the origins of traditional games.</li>
            <li>Explore regions rich in IKS heritage.</li>
            <li>Find nearby places to experience IKS in real life.</li>
          </ul>
          <p className="mt-6 text-center text-lg font-semibold text-accent">
            Stay tuned for this exciting feature!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
