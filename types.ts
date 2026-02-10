export type Language = 'en' | 'pl';
export type Theme = 'light' | 'dark';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // In a real app, never store plain text, even in mock
  isAdmin: boolean;
  isBlocked: boolean;
  createdAt: number;
}

export type CustomFieldType = 'integer' | 'string' | 'text' | 'boolean' | 'date';

export interface CustomFieldDefinition {
  name: string;
  type: CustomFieldType;
  enabled: boolean;
}

export interface CollectionCustomFields {
  integers: [CustomFieldDefinition, CustomFieldDefinition, CustomFieldDefinition];
  strings: [CustomFieldDefinition, CustomFieldDefinition, CustomFieldDefinition];
  texts: [CustomFieldDefinition, CustomFieldDefinition, CustomFieldDefinition];
  booleans: [CustomFieldDefinition, CustomFieldDefinition, CustomFieldDefinition];
  dates: [CustomFieldDefinition, CustomFieldDefinition, CustomFieldDefinition];
}

export interface Collection {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  topic: string;
  imageUrl?: string;
  customFields: CollectionCustomFields;
  createdAt: number;
}

export interface Item {
  id: string;
  collectionId: string;
  name: string;
  tags: string[];
  customValues: {
    integers: [number | null, number | null, number | null];
    strings: [string, string, string];
    texts: [string, string, string];
    booleans: [boolean, boolean, boolean];
    dates: [string | null, string | null, string | null];
  };
  createdAt: number;
}

export interface Comment {
  id: string;
  itemId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: number;
}

export interface Like {
  itemId: string;
  userId: string;
}

// Fixed reference book for topics
export const TOPICS = ['Books', 'Signs', 'Silverware', 'Coins', 'Stamps', 'Whiskey', 'Other'];
