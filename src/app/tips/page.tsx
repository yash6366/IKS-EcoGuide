'use client';

import { DailyTipCard } from '@/components/iks/DailyTipCard';
import { dailyTips } from '@/content/tips';
import { Input } from '@/components/ui/input';
import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const principles = Array.from(new Set(dailyTips.map(tip => tip.iksPrinciple)));

export default function TipsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrinciple, setSelectedPrinciple] = useState('all');

  const filteredTips = useMemo(() => {
    return dailyTips
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // Sort by date, newest first
      .filter(tip => {
        const matchesSearch = tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              tip.content.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPrinciple = selectedPrinciple === 'all' || tip.iksPrinciple === selectedPrinciple;
        return matchesSearch && matchesPrinciple;
    });
  }, [searchTerm, selectedPrinciple]);

  return (
    <div className="container mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">IKS Daily Tips Archive</h1>
        <p className="text-lg text-muted-foreground">
          Browse through our collection of tips inspired by Indian Knowledge Systems.
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            type="search"
            placeholder="Search tips..."
            className="pl-10 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={selectedPrinciple} onValueChange={setSelectedPrinciple}>
          <SelectTrigger className="w-full md:w-[250px]">
            <SelectValue placeholder="All IKS Principles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All IKS Principles</SelectItem>
            {principles.map(principle => (
              <SelectItem key={principle} value={principle}>{principle}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredTips.length > 0 ? (
        <div className="space-y-6">
          {filteredTips.map((tip) => (
            <DailyTipCard key={tip.id} tip={tip} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          No tips found matching your filters. Try adjusting your search!
        </p>
      )}
    </div>
  );
}
