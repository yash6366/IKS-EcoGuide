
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
    const searchUrl = `${GOOGLE_BOOKS_API_URL}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&key=${GOOGLE_BOOKS_API_KEY}`;

    try {
      const response = await fetch(searchUrl);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error fetching books' }));
        console.error('Google Books API Error:', response.status, errorData);
        return { error: `API Error: ${errorData.error?.message || response.statusText || 'Failed to fetch books'}` };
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
