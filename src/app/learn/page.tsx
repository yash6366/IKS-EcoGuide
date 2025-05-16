
'use client';

import { LearningModuleCard } from '@/components/iks/LearningModuleCard';
import { learningModules } from '@/content/learningModules';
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
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

export default function LearningModulesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const { language, t } = useLanguage(); // Use language context

  const categories = useMemo(() => {
    return Array.from(new Set(learningModules.map(module => module.category[language] || module.category.en)));
  }, [language]);

  const types = useMemo(() => {
     // Assuming types 'article'/'video' don't need full localization for filtering, but their display names do.
    return Array.from(new Set(learningModules.map(module => module.type)));
  }, []);


  const filteredModules = useMemo(() => {
    return learningModules.filter(module => {
      // Search in English content for simplicity
      const matchesSearch = (module.title.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            module.summary.en.toLowerCase().includes(searchTerm.toLowerCase()));
      const categoryInCurrentLang = module.category[language] || module.category.en;
      const matchesCategory = selectedCategory === 'all' || categoryInCurrentLang === selectedCategory;
      const matchesType = selectedType === 'all' || module.type === selectedType;
      return matchesSearch && matchesCategory && matchesType;
    });
  }, [searchTerm, selectedCategory, selectedType, language]);

  return (
    <div className="container mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('exploreIKSLearningModulesTitle') || 'Explore IKS Learning Modules'}</h1>
        <p className="text-lg text-muted-foreground">
          {t('exploreIKSLearningModulesDescription') || 'Deepen your understanding of traditional Indian wisdom for a sustainable future.'}
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            type="search"
            placeholder={t('searchModulesPlaceholder') || "Search modules..."}
            className="pl-10 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder={t('allCategoriesPlaceholder') || "All Categories"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allCategoriesItem') || "All Categories"}</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder={t('allTypesPlaceholder') || "All Types"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allTypesItem') || "All Types"}</SelectItem>
            {types.map(type => (
              <SelectItem key={type} value={type}>
                {type === 'article' ? (t('articleType') || 'Article') : (t('videoType') || 'Video')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredModules.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredModules.map((module) => (
            <LearningModuleCard key={module.id} module={module} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          {t('noLearningModulesFoundMessage') || 'No learning modules found matching your filters. Try adjusting your search!'}
        </p>
      )}
    </div>
  );
}
