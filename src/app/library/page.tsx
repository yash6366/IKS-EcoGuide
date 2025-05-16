
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Library, Search, BookOpen, ExternalLink, CalendarDays, Users } from 'lucide-react';
import type { BookSearchOutput, BookItem } from '@/types/iks'; // Ensure BookItem is correctly typed if it's from BookSearchOutput.items[0]
import { searchBooks } from '@/ai/flows/book-search-flow';
import Image from 'next/image';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BookSearchOutput['items'] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setError('Please enter a search term.');
      setSearchResults(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearchResults(null);

    try {
      const results = await searchBooks({ query: searchQuery, maxResults: 12 });
      if (results.error) {
        setError(results.error);
        setSearchResults(null);
      } else if (results.items && results.items.length > 0) {
        setSearchResults(results.items);
      } else {
        setSearchResults([]); // No items found
      }
    } catch (err: any) {
      console.error("Search failed:", err);
      setError(err.message || 'Failed to fetch books. Please try again.');
      setSearchResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const BookResultCard = ({ book }: { book: NonNullable<BookSearchOutput['items']>[0] }) => (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-4">
        {book.thumbnail ? (
          <div className="relative aspect-[2/3] w-full mb-3 rounded overflow-hidden">
            <Image src={book.thumbnail} alt={book.title} fill style={{ objectFit: 'contain' }} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" data-ai-hint="book cover" />
          </div>
        ) : (
          <div className="aspect-[2/3] w-full mb-3 rounded bg-muted flex items-center justify-center">
            <BookOpen className="h-16 w-16 text-muted-foreground" />
          </div>
        )}
        <CardTitle className="text-lg font-semibold leading-tight h-12 overflow-hidden">{book.title}</CardTitle>
        {book.authors && book.authors.length > 0 && (
          <CardDescription className="text-xs text-muted-foreground flex items-center mt-1">
            <Users className="h-3 w-3 mr-1.5" /> {book.authors.join(', ')}
          </CardDescription>
        )}
         {book.publishedDate && (
          <CardDescription className="text-xs text-muted-foreground flex items-center mt-0.5">
            <CalendarDays className="h-3 w-3 mr-1.5" /> {book.publishedDate}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-4">
          {book.description || 'No description available.'}
        </p>
      </CardContent>
      <CardFooter className="p-4 border-t">
        {book.previewLink ? (
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href={book.previewLink} target="_blank" rel="noopener noreferrer">
              View Preview <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="w-full">No Preview Available</Button>
        )}
      </CardFooter>
    </Card>
  );


  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <Library className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">IKS Library</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Search for books and publications on Indian Knowledge Systems, traditional games, and Indian heritage.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">Search the Library</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <Input
              type="search"
              placeholder="Enter keywords, title, author (e.g., 'Yoga philosophy', 'Vedas')"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-grow text-base"
              aria-label="Search for books"
            />
            <Button type="submit" disabled={isLoading} className="px-6 bg-accent hover:bg-accent/90 text-accent-foreground">
              <Search className="mr-2 h-5 w-5" /> {isLoading ? 'Searching...' : 'Search Books'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Card className="bg-destructive/10 border-destructive text-destructive-foreground">
          <CardHeader>
            <CardTitle>Search Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      </Card>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index} className="flex flex-col overflow-hidden">
              <CardHeader className="p-4">
                <Skeleton className="aspect-[2/3] w-full mb-3 rounded" />
                <Skeleton className="h-5 w-3/4 mb-1" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="p-4 pt-0 flex-grow">
                <Skeleton className="h-3 w-full mb-1" />
                <Skeleton className="h-3 w-full mb-1" />
                <Skeleton className="h-3 w-5/6" />
              </CardContent>
              <CardFooter className="p-4 border-t">
                <Skeleton className="h-9 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {searchResults && searchResults.length === 0 && !isLoading && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>No Results</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              No books found matching your query "{searchQuery}". Please try different keywords.
            </p>
          </CardContent>
        </Card>
      )}

      {searchResults && searchResults.length > 0 && !isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
          {searchResults.map((book) => (
            <BookResultCard key={book.id} book={book} />
          ))}
        </div>
      )}

      {!isLoading && !searchResults && !error && (
         <Card className="mt-8 text-center">
            <CardContent className="pt-6">
                <Library className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg text-muted-foreground">
                    Enter a search term above to find books related to Indian Knowledge Systems.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                    For example, try "Ayurveda", "Chaturanga history", or "Yoga Sutras".
                </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
