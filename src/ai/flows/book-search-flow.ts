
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

// The API key should be stored securely as an environment variable, not hardcoded.
const GOOGLE_BOOKS_API_KEY = process.env.GOOGLE_BOOKS_API_KEY || ""; 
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
    if (!GOOGLE_BOOKS_API_KEY) {
        return { error: 'Google Books API key is not configured. Please set the GOOGLE_BOOKS_API_KEY environment variable.' };
    }
      
    const { query, maxResults = 10 } = input;
    const searchUrl = `${GOOGLE_BOOKS_API_URL}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&country=IN&key=${GOOGLE_BOOKS_API_KEY}`;

    try {
      const response = await fetch(searchUrl);
      if (!response.ok) {
        let apiErrorMessage = response.statusText || 'Failed to fetch books'; // Default message
        let detailedLogMessage = `Google Books API request failed with status ${response.status}`;

        try {
          const errorData = await response.json();
          console.error('Full Google Books API Error Response:', errorData); // Log the full error data

          if (errorData.error && errorData.error.message) {
            apiErrorMessage = errorData.error.message;
          } else if (errorData.message) {
            apiErrorMessage = errorData.message;
          }
          
          if (errorData.error && errorData.error.errors && Array.isArray(errorData.error.errors)) {
            const specificErrors = errorData.error.errors.map((err: any) => 
              `${err.domain} - ${err.reason}: ${err.message}`
            ).join('; ');
            if (specificErrors) {
              apiErrorMessage += ` (Details: ${specificErrors})`;
            }
          }
        } catch (e) {
          console.error('Failed to parse Google Books API error response as JSON:', e);
          // apiErrorMessage remains response.statusText or a generic message
        }
        
        detailedLogMessage += ` - Message: ${apiErrorMessage}`;
        console.error(detailedLogMessage); // Log detailed message to server console
        return { error: `API Error: ${apiErrorMessage}` }; // Return a potentially more user-friendly part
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
      console.error('Error in bookSearchFlow (outside of fetch):', error);
      return { error: error.message || 'An unexpected error occurred during the search process.' };
    }
  }
);
