
'use client';

import { TraditionalGameCard } from '@/components/iks/TraditionalGameCard';
import { traditionalGames } from '@/content/traditionalGames';
import { Input } from '@/components/ui/input';
import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

export default function TraditionalGamesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { language, t } = useLanguage(); // Use language context

  const filteredGames = useMemo(() => {
    return traditionalGames.filter(game => 
      // Search in English content for simplicity
      game.name.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.description.en.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  return (
    <div className="container mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('traditionalGamesPageTitle') || 'Explore Traditional Indian Games'}</h1>
        <p className="text-lg text-muted-foreground">
          {t('traditionalGamesPageDescription') || 'Discover the wisdom, strategy, and fun embedded in ancient and traditional Indian games.'}
        </p>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          type="search"
          placeholder={t('searchGamesPlaceholder') || "Search games..."}
          className="pl-10 w-full md:w-1/2 lg:w-1/3"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredGames.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredGames.map((game) => (
            <TraditionalGameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          {t('noTraditionalGamesFoundMessage') || 'No traditional games found matching your search. Try a different term!'}
        </p>
      )}
    </div>
  );
}

    