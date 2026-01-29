// lib/i18n/index.js
import { deepMerge } from '../utils/deepMerge';
import en from './lang/en.js';
import it from './lang/it.js';


export const languages = {
	en,
	it: deepMerge(en, it)
};

export function useTranslations(lang = 'en') {
	return languages[lang] || languages.en;
}