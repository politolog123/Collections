import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import CollectionDetails from './pages/CollectionDetails';
import CollectionEdit from './pages/CollectionEdit';
import ItemDetails from './pages/ItemDetails';
import ItemEdit from './pages/ItemEdit';
import SearchResults from './pages/SearchResults';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="admin" element={<AdminPanel />} />
                <Route path="profile" element={<Profile />} />
                <Route path="search" element={<SearchResults />} />
                
                {/* Collection Routes */}
                <Route path="collection/new" element={<CollectionEdit />} />
                <Route path="collection/:id" element={<CollectionDetails />} />
                <Route path="collection/:id/edit" element={<CollectionEdit />} />
                
                {/* Item Routes */}
                <Route path="collection/:colId/item/new" element={<ItemEdit />} />
                <Route path="collection/:colId/item/:itemId/edit" element={<ItemEdit />} />
                <Route path="item/:id" element={<ItemDetails />} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
