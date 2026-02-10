import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { db } from '../services/db';
import { Item, Collection } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<{ item: Item, collectionName: string }[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    if (query) {
      const foundItems = db.search(query);
      const collections = db.getCollections();
      
      const enrichedResults = foundItems.map(item => ({
        item,
        collectionName: collections.find(c => c.id === item.collectionId)?.name || 'Unknown'
      }));
      
      setResults(enrichedResults);
    }
  }, [query]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('search.results')} for "{query}"</h1>
      
      <div className="space-y-4">
        {results.length === 0 && <p className="text-gray-500">{t('common.noItems')}</p>}
        {results.map(({ item, collectionName }) => (
          <div key={item.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow hover:shadow-md transition">
             <Link to={`/item/${item.id}`} className="text-xl font-semibold text-primary-600 hover:underline">
               {item.name}
             </Link>
             <p className="text-sm text-gray-500 mt-1">Found in collection: <Link to={`/collection/${item.collectionId}`} className="hover:underline">{collectionName}</Link></p>
             <div className="flex gap-2 mt-2">
                {item.tags.map(tag => (
                  <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">#{tag}</span>
                ))}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;
