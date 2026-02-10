import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/db';
import { Collection, Item, CollectionCustomFields } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft } from 'lucide-react';

const ItemEdit: React.FC = () => {
  const { colId, itemId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const isEdit = !!itemId;

  const [collection, setCollection] = useState<Collection | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [filteredTags, setFilteredTags] = useState<string[]>([]);
  
  // Custom Values State
  const [integers, setIntegers] = useState<(number|null)[]>([null, null, null]);
  const [strings, setStrings] = useState<string[]>(['', '', '']);
  const [texts, setTexts] = useState<string[]>(['', '', '']);
  const [booleans, setBooleans] = useState<boolean[]>([false, false, false]);
  const [dates, setDates] = useState<(string|null)[]>([null, null, null]);

  useEffect(() => {
    // Collect all tags for autocomplete
    const allItems = db.getItems();
    const tagSet = new Set<string>();
    allItems.forEach(i => i.tags.forEach(t => tagSet.add(t)));
    setAvailableTags(Array.from(tagSet));

    if (colId) {
      const col = db.getCollections().find(c => c.id === colId);
      if (!col) { navigate('/'); return; }
      
      // Permission check
      if (user?.id !== col.ownerId && !user?.isAdmin) {
         navigate('/'); return; 
      }
      setCollection(col);

      if (isEdit && itemId) {
        const item = db.getItems().find(i => i.id === itemId);
        if (item) {
          setName(item.name);
          setTagsInput(item.tags.join(', '));
          setIntegers(item.customValues.integers);
          setStrings(item.customValues.strings);
          setTexts(item.customValues.texts);
          setBooleans(item.customValues.booleans);
          setDates(item.customValues.dates);
        }
      }
    }
  }, [colId, itemId, isEdit, user, navigate]);

  // Autocomplete logic
  const handleTagInput = (val: string) => {
    setTagsInput(val);
    const lastTerm = val.split(',').pop()?.trim().toLowerCase();
    if (lastTerm) {
      setFilteredTags(availableTags.filter(t => t.toLowerCase().startsWith(lastTerm)));
    } else {
      setFilteredTags([]);
    }
  };

  const addTag = (tag: string) => {
    const parts = tagsInput.split(',');
    parts.pop(); // remove incomplete
    parts.push(tag);
    setTagsInput(parts.join(', ') + ', ');
    setFilteredTags([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collection || !user) return;

    const finalTags = tagsInput.split(',').map(t => t.trim()).filter(t => t);
    const id = isEdit && itemId ? itemId : crypto.randomUUID();

    const newItem: Item = {
      id,
      collectionId: collection.id,
      name,
      tags: finalTags,
      customValues: {
        integers: integers as any,
        strings: strings as any,
        texts: texts as any,
        booleans: booleans as any,
        dates: dates as any
      },
      createdAt: isEdit ? (db.getItems().find(i=>i.id===itemId)?.createdAt || Date.now()) : Date.now()
    };

    db.saveItem(newItem);
    navigate(`/collection/${collection.id}`);
  };

  if (!collection) return null;

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="flex items-center mb-6">
         <button onClick={() => navigate(-1)} className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Edit Item' : t('item.new')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-1">{t('item.name')}</label>
          <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
        </div>

        <div className="relative">
          <label className="block text-sm font-medium mb-1">{t('item.tags')} (comma separated)</label>
          <input 
            type="text" 
            value={tagsInput} 
            onChange={e => handleTagInput(e.target.value)} 
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" 
          />
          {filteredTags.length > 0 && (
            <div className="absolute z-10 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 w-full mt-1 rounded shadow-lg">
              {filteredTags.map(tag => (
                <div key={tag} onClick={() => addTag(tag)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">
                  {tag}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Custom Fields Rendering */}
        <div className="space-y-4 border-t pt-4 border-gray-200 dark:border-gray-700">
           <h3 className="font-semibold text-gray-500">Custom Attributes</h3>
           
           {collection.customFields.integers.map((f, i) => f.enabled && (
             <div key={`int-${i}`}>
               <label className="block text-sm font-medium mb-1">{f.name}</label>
               <input type="number" value={integers[i] || ''} onChange={e => {
                 const arr = [...integers]; arr[i] = parseInt(e.target.value) || null; setIntegers(arr);
               }} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
             </div>
           ))}

           {collection.customFields.strings.map((f, i) => f.enabled && (
             <div key={`str-${i}`}>
               <label className="block text-sm font-medium mb-1">{f.name}</label>
               <input type="text" value={strings[i]} onChange={e => {
                 const arr = [...strings]; arr[i] = e.target.value; setStrings(arr);
               }} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
             </div>
           ))}

           {collection.customFields.texts.map((f, i) => f.enabled && (
             <div key={`txt-${i}`}>
               <label className="block text-sm font-medium mb-1">{f.name}</label>
               <textarea rows={3} value={texts[i]} onChange={e => {
                 const arr = [...texts]; arr[i] = e.target.value; setTexts(arr);
               }} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
             </div>
           ))}

           {collection.customFields.booleans.map((f, i) => f.enabled && (
             <div key={`bool-${i}`} className="flex items-center space-x-2">
               <input type="checkbox" checked={booleans[i]} onChange={e => {
                 const arr = [...booleans]; arr[i] = e.target.checked; setBooleans(arr);
               }} className="rounded text-primary-600 focus:ring-primary-500" />
               <label className="text-sm font-medium">{f.name}</label>
             </div>
           ))}

           {collection.customFields.dates.map((f, i) => f.enabled && (
             <div key={`date-${i}`}>
               <label className="block text-sm font-medium mb-1">{f.name}</label>
               <input type="date" value={dates[i] || ''} onChange={e => {
                 const arr = [...dates]; arr[i] = e.target.value; setDates(arr);
               }} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
             </div>
           ))}
        </div>

        <div className="flex justify-end space-x-4 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:underline">{t('common.cancel')}</button>
          <button type="submit" className="px-6 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">{t('common.save')}</button>
        </div>
      </form>
    </div>
  );
};

export default ItemEdit;
