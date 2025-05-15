
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Library } from 'lucide-react';

export default function LibraryPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">IKS Library</h1>
        <p className="text-lg text-muted-foreground">
          Search for books and publications on Indian Knowledge Systems, traditional games, and Indian heritage.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center">
            <Library className="h-8 w-8 mr-3 text-primary" />
            <CardTitle className="text-2xl font-semibold text-primary">Book Search Feature Coming Soon!</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-md mb-4">
            We are developing a feature to help you find relevant books and publications using the Google Books API.
            Soon, you will be able to:
          </CardDescription>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Search for books by title, author, or keywords related to IKS.</li>
            <li>View book details, summaries, and cover images.</li>
            <li>Access preview links where available.</li>
          </ul>
          <p className="mt-6 text-center text-lg font-semibold text-accent">
            This valuable resource will be available shortly!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
