import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTranslation } from '../translations';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [apiKey, setApiKey] = useState('');
  const [scannedProducts, setScannedProducts] = useState([]);
  const [t, setT] = useState(getTranslation('en'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    setT(getTranslation(language));
  }, [language]);

  const loadSettings = async () => {
    try {
      const [savedLanguage, savedApiKey, savedProducts] = await Promise.all([
        AsyncStorage.getItem('language'),
        AsyncStorage.getItem('apiKey'),
        AsyncStorage.getItem('scannedProducts'),
      ]);
      if (savedLanguage) setLanguage(savedLanguage);
      if (savedApiKey) setApiKey(savedApiKey);
      if (savedProducts) setScannedProducts(JSON.parse(savedProducts));
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveLanguage = async (lang) => {
    try {
      await AsyncStorage.setItem('language', lang);
      setLanguage(lang);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const saveApiKey = async (key) => {
    try {
      await AsyncStorage.setItem('apiKey', key);
      setApiKey(key);
    } catch (error) {
      console.error('Error saving API key:', error);
    }
  };

  const addProduct = async (product) => {
    try {
      const updated = [product, ...scannedProducts];
      await AsyncStorage.setItem('scannedProducts', JSON.stringify(updated));
      setScannedProducts(updated);
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const removeProduct = async (productId) => {
    try {
      const updated = scannedProducts.filter((p) => p.id !== productId);
      await AsyncStorage.setItem('scannedProducts', JSON.stringify(updated));
      setScannedProducts(updated);
    } catch (error) {
      console.error('Error removing product:', error);
    }
  };

  const clearProducts = async () => {
    try {
      await AsyncStorage.setItem('scannedProducts', JSON.stringify([]));
      setScannedProducts([]);
    } catch (error) {
      console.error('Error clearing products:', error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        apiKey,
        scannedProducts,
        t,
        isLoading,
        saveLanguage,
        saveApiKey,
        addProduct,
        removeProduct,
        clearProducts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
