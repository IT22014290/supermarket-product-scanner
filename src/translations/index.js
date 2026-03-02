import en from './en';
import si from './si';
import ta from './ta';

export const translations = { en, si, ta };

export const getTranslation = (language) => {
  return translations[language] || translations.en;
};
