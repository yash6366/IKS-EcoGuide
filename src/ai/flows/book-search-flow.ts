
'use server';
/**
 * @fileOverview A Genkit flow to search for books using the Google Books API.
 *
 * - searchBooks - A function that handles the book search process.
 * - BookSearchInput - The input type for the searchBooks function.
 * - BookSearchOutput - The return type for the searchBooks function.
 */

import { ai } from '@/ai/genkit';
import type { BookSearchInput, BookSearchOutput } from '@/types/iks';
import { BookSearchInputSchema, BookSearchOutputSchema } from '@/types/iks';

const GOOGLE_BOOKS_API_KEY = "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0"; // User provided API key
const GOOGLE_BOOKS_API_URL = 'https://www.googleapis.com/books/v1/volumes';

export async function searchBooks(input: BookSearchInput): Promise<BookSearchOutput> {
  return bookSearchFlow(input);
}

const bookSearchFlow = ai.defineFlow(
  {
    name: 'bookSearchFlow',
    inputSchema: BookSearchInputSchema,
    outputSchema: BookSearchOutputSchema,
  },
  async (input) => {
    const { query, maxResults = 10 } = input;
    // Added &country=IN to specify India as the target region for the book search
    const searchUrl = `${GOOGLE_BOOKS_API_URL}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&country=IN&key=${GOOGLE_BOOKS_API_KEY}`;

    try {
      const response = await fetch(searchUrl);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error fetching books' }));
        console.error('Google Books API Error:', response.status, errorData);
        // Ensure we are accessing nested error message correctly if available
        const message = errorData.error?.message || errorData.message || response.statusText || 'Failed to fetch books';
        return { error: `API Error: ${message}` };
      }

      const data = await response.json();

      const items = data.items?.map((item: any) => ({
        id: item.id,
        title: item.volumeInfo?.title || 'No Title',
        authors: item.volumeInfo?.authors || [],
        description: item.volumeInfo?.description || 'No description available.',
        thumbnail: item.volumeInfo?.imageLinks?.thumbnail || item.volumeInfo?.imageLinks?.smallThumbnail,
        previewLink: item.volumeInfo?.previewLink,
        publishedDate: item.volumeInfo?.publishedDate,
      })) || [];
      
      return { items, totalItems: data.totalItems || 0 };

    } catch (error: any) {
      console.error('Error in bookSearchFlow:', error);
      return { error: error.message || 'An unexpected error occurred.' };
    }
  }
);

