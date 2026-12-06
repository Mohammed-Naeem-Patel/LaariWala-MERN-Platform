import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    dashboard: "Vendor Dashboard",
    incomingOrders: "Incoming Orders",
    menuManagement: "Menu Management",
    walletPurse: "Purse Balance (Earnings)",
    addDish: "Add Menu Item",
    dishName: "Dish Name",
    price: "Price (₹)",
    description: "Description",
    generateAI: "✨ AI Auto-Description",
    accept: "Accept",
    decline: "Decline",
    stallOpen: "STALL IS LIVE (OPEN)",
    stallClosed: "STALL CLOSED",
    myOrders: "My Orders",
    downloadReceipt: "Download Receipt",
    writeReview: "Write Review",
  },
  hi: {
    dashboard: "दुकानदार डैशबोर्ड",
    incomingOrders: "नए ऑर्डर्स",
    menuManagement: "मेन्यू संभालें",
    walletPurse: "कुल कमाई (पर्स बैलेंस)",
    addDish: "नया व्यंजन जोड़ें",
    dishName: "व्यंजन का नाम",
    price: "कीमत (₹)",
    description: "विवरण (डिटेल्स)",
    generateAI: "✨ AI द्वारा विवरण लिखें",
    accept: "स्वीकार करें",
    decline: "रद्द करें",
    stallOpen: "स्टॉल चालू है (OPEN)",
    stallClosed: "स्टॉल बंद है (CLOSED)",
    myOrders: "मेरे ऑर्डर्स",
    downloadReceipt: "रसीद डाउनलोड करें",
    writeReview: "रिव्यू दें",
  }
};

const LanguageContext = createContext({
  lang: 'en',
  toggleLanguage: () => {},
  t: (key) => key,
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const t = (key) => translations[lang]?.[key] || translations['en']?.[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      lang: 'en',
      toggleLanguage: () => {},
      t: (key) => key,
    };
  }
  return context;
};