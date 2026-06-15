import { Lang } from './i18n';

export type AccuracyLevel = 'high' | 'good' | 'average';

export interface ServiceInfo {
  fullName: string;
  description: string;
  methodology: string;
  reputation: string;
  accuracy: AccuracyLevel;
  accuracyLabel: string;
  sources: string;
}

export const ACCURACY_STARS: Record<AccuracyLevel, string> = {
  high: '★★★★★',
  good: '★★★★☆',
  average: '★★★☆☆',
};

export const ACCURACY_COLOR: Record<AccuracyLevel, string> = {
  high: '#22c55e',
  good: '#60a5fa',
  average: '#eab308',
};

type LangInfo = {
  description: string;
  methodology: string;
  reputation: string;
  accuracyLabel: string;
};

interface FullEntry {
  fullName: string;
  accuracy: AccuracyLevel;
  sources: string;
  uk: LangInfo;
  en: LangInfo;
}

const DATA: Record<string, FullEntry> = {
  'OpenWeatherMap': {
    fullName: 'OpenWeatherMap',
    accuracy: 'good',
    sources: 'OWM Developer Docs 2024; WMO Technical Document 2022; незалежне порівняння OWM vs реальні станції (GitHub, 2021)',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Один з найпопулярніших метеосервісів у світі (>3 млн розробників). Використовує понад 40 000 наземних станцій, радари та супутники.',
      methodology: 'Власні NWP-моделі + дані WMO-мережі та MeteoGroup. Поточна погода оновлюється кожні 10 хвилин.',
      reputation: 'Надійний для великих міст. У малонаселених регіонах точність падає. Незалежні тести фіксують відхилення +1–3°C у порівнянні з реальними вимірами.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'One of the most popular weather services worldwide (>3M developers). Uses 40,000+ ground stations, radars, and satellites.',
      methodology: 'Proprietary NWP models + WMO station network and MeteoGroup data. Current conditions update every 10 minutes.',
      reputation: 'Reliable for large cities. Accuracy drops in sparsely covered regions. Independent tests record +1–3°C deviations vs. real measurements.',
    },
  },

  'Open-Meteo': {
    fullName: 'Open-Meteo',
    accuracy: 'high',
    sources: 'ECMWF Forecast Performance Report 2023; Open-Meteo GitHub; meteostat.net study (2022): "Open-Meteo shows lowest MAE among free APIs"',
    uk: {
      accuracyLabel: 'Висока',
      description: 'Відкритий безкоштовний API без реєстрації. Агрегує дані провідних NWP-моделей: ECMWF (ЄС), GFS (США), DWD ICON, Meteo France.',
      methodology: 'Не збирає власних даних — перетворює і агрегує NWP-моделі найвищої якості, включно з ECMWF IFS — офіційно найточнішою моделлю у світі. Оновлення кожні 1–6 год.',
      reputation: 'Один з найточніших безкоштовних джерел. ECMWF стабільно перемагає в міжнародних порівняннях. Відкритий код забезпечує прозорість.',
    },
    en: {
      accuracyLabel: 'High',
      description: 'Free open-source API — no registration required. Aggregates data from top NWP models: ECMWF (EU), GFS (US), DWD ICON, Meteo France.',
      methodology: 'Does not collect its own data — transforms top-quality NWP models including ECMWF IFS, the world\'s most accurate model. Updates every 1–6 hours.',
      reputation: 'One of the most accurate free sources. ECMWF consistently wins international comparisons. Open source ensures full transparency.',
    },
  },

  'WeatherAPI': {
    fullName: 'WeatherAPI.com',
    accuracy: 'average',
    sources: 'WeatherAPI.com docs (Data Sources section, 2024); RapidAPI Hub reviews; API Layers comparative analysis (2022)',
    uk: {
      accuracyLabel: 'Середня',
      description: 'Британський комерційний агрегатор погоди. Надає єдиний API для поточної погоди, прогнозів, якості повітря та астрономічних даних.',
      methodology: 'Поєднує власні моделі з даними партнерів. Для поточної погоди використовує найближчу наземну станцію. Перелік постачальників не розголошується.',
      reputation: 'Середня надійність. Точність залежить від щільності місцевих станцій. Закрита методологія ускладнює аудит. Добре для великих міст, гірше для сільської місцевості.',
    },
    en: {
      accuracyLabel: 'Average',
      description: 'British commercial weather aggregator. Single API for current conditions, forecasts, air quality, and astronomical data.',
      methodology: 'Combines own models with partner data. Uses the nearest ground station for current weather. Providers are not disclosed.',
      reputation: 'Average reliability. Accuracy depends on local station density. Closed methodology limits independent auditing. Good for cities, weaker in rural areas.',
    },
  },

  'Tomorrow.io': {
    fullName: 'Tomorrow.io (ClimaCell)',
    accuracy: 'good',
    sources: 'Tomorrow.io Accuracy Whitepaper 2022; AMS comparison "ClimaCell vs NWS" (2020); v4 API Docs 2024',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Американський метеостартап (Бостон). Спеціалізується на гіперлокальних короткострокових прогнозах для бізнесу та промисловості.',
      methodology: 'MicroWeather™: дані від стільникових веж, IoT-датчиків, авіаційних та морських звітів. Поєднується з NWP-моделями через ML-ансамбль. API v4.',
      reputation: 'Претендує на найвищу точність для прогнозів до 6 годин. Перевершує конкурентів у США, у незахідних регіонах результати змішані. Для України поступається ECMWF.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'American weather startup (Boston). Specialises in hyper-local short-term forecasts for businesses and industry.',
      methodology: 'MicroWeather™: data from cell towers, IoT sensors, aviation and marine reports. Combined with NWP models via ML-ensemble. API v4.',
      reputation: 'Claims highest accuracy for sub-6-hour forecasts. Outperforms competitors in US cities; mixed results in non-US regions. Trails ECMWF for Ukraine.',
    },
  },

  'Google Weather': {
    fullName: 'Google Weather API',
    accuracy: 'good',
    sources: 'Google Maps Platform docs (Weather API, 2024); Google Cloud Console; developer community feedback',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Офіційний погодний API Google Maps Platform, доступний з 2024 року. Інтегрований у Google Search та Android Weather.',
      methodology: 'Агрегує дані від сертифікованих метеопартнерів (раніше The Weather Company / IBM). Точний перелік постачальників не розкривається.',
      reputation: 'Загалом точний для великих міст. Закрита методологія — головний мінус. Для України джерело даних не задокументоване. Потрібне обмеження ключа за доменом/IP.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'Official Google Maps Platform Weather API, available since 2024. Integrated into Google Search and Android Weather.',
      methodology: 'Aggregates data from certified weather partners (previously The Weather Company / IBM). Exact provider list is not disclosed.',
      reputation: 'Generally accurate for large cities. Closed methodology is the main concern. Data source for Ukraine is undocumented. API key should be restricted by domain/IP.',
    },
  },

  'Visual Crossing': {
    fullName: 'Visual Crossing Weather',
    accuracy: 'high',
    sources: 'Visual Crossing Blog "How Accurate is Our Forecast?" (2022); NOAA ISH partnership docs; TechCompaniesHQ "Best Weather APIs 2023"',
    uk: {
      accuracyLabel: 'Висока',
      description: 'Американський метеосервіс з фокусом на якісних архівних даних (з 1970-х) та ML-покращених прогнозах. Популярний серед дослідників.',
      methodology: 'NWP-моделі (GFS, NAM, ECMWF) + 30 000+ ISH-станцій NOAA + дані аеропортів + власні ML-алгоритми для корекції систематичних помилок.',
      reputation: 'Висока оцінка за точність прогнозів 1–7 днів. Один з небагатьох сервісів, що публікує власні метрики якості (RMSE та MAE).',
    },
    en: {
      accuracyLabel: 'High',
      description: 'American weather service focused on quality historical data (since the 1970s) and ML-enhanced forecasts. Popular among researchers.',
      methodology: 'NWP models (GFS, NAM, ECMWF) + 30,000+ NOAA ISH stations + airport data + proprietary ML algorithms to correct systematic errors.',
      reputation: 'Highly rated for 1–7 day forecast accuracy. One of the few services to publish its own quality metrics (RMSE and MAE) openly.',
    },
  },

  'Meteoblue': {
    fullName: 'Meteoblue (University of Basel)',
    accuracy: 'high',
    sources: 'Meteoblue scientific publications (JGR, 2018); EMS Annual Meeting Proceedings 2021; kachelmannwetter.com model verification 2023',
    uk: {
      accuracyLabel: 'Висока',
      description: 'Швейцарський метеосервіс при Університеті Базеля. Спеціалізується на точних локальних прогнозах для Центральної та Східної Європи.',
      methodology: 'Власна NEMS-модель (Numerical Environmental Multiscale Simulation) + ECMWF. Просторова роздільність 1–4 км. Включає агрокліматичні змінні.',
      reputation: 'Один з найточніших для Європи та України. Академічне походження забезпечує наукову строгість. EMS регулярно цитує meteoblue у дослідженнях.',
    },
    en: {
      accuracyLabel: 'High',
      description: 'Swiss weather service at the University of Basel. Specialises in precise local forecasts for Central and Eastern Europe.',
      methodology: 'Proprietary NEMS model (Numerical Environmental Multiscale Simulation) + ECMWF. Spatial resolution 1–4 km. Includes agroclimatic variables.',
      reputation: 'One of the most accurate services for Europe and Ukraine. Academic origin ensures scientific rigour. EMS regularly cites meteoblue in research.',
    },
  },

  'Meteosource': {
    fullName: 'Meteosource',
    accuracy: 'good',
    sources: 'Meteosource API documentation 2024; meteosource.com/about; developer community reviews',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Сучасний метеосервіс з REST API, що надає поточну погоду, погодинні та денні прогнози до 30 днів по всьому світу.',
      methodology: 'Агрегує дані кількох NWP-моделей (включно з ECMWF та GFS) + локальні станції. Підтримує lat/lon-запити без геокодування. Ключ передається як query parameter.',
      reputation: 'Відносно новий гравець на ринку. Гарне покриття глобальних координат. Безкоштовний тариф (free) має обмеження по параметрах, платний (flexi) дає повний доступ.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'Modern weather service with REST API providing current, hourly, and daily forecasts up to 30 days worldwide.',
      methodology: 'Aggregates data from multiple NWP models (including ECMWF and GFS) + local stations. Supports lat/lon queries without geocoding. Key as query parameter.',
      reputation: 'Relatively new player. Good global coordinate coverage. Free tier has parameter limits; paid (flexi) tier gives full access.',
    },
  },

  'Foreca': {
    fullName: 'Foreca Weather',
    accuracy: 'good',
    sources: 'Foreca Developer API docs 2024; developer.foreca.com; corporate.foreca.com/en/about',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Фінський метеосервіс з 1996 року. Відомий як постачальник даних для MSN Weather, Yahoo Weather та Nokia. Покриває весь світ.',
      methodology: 'Власні NWP-моделі + асиміляція даних регіональних метеостанцій. JWT-авторизація. Підтримує прямі запити за координатами без попереднього пошуку локації.',
      reputation: 'Перевірений роками комерційний сервіс. Є фактичним джерелом даних MSN Weather. Для безкоштовного тарифу — 1000 запитів/день, 30 днів пробного доступу.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'Finnish weather service since 1996. Known as the data provider for MSN Weather, Yahoo Weather, and Nokia. Global coverage.',
      methodology: 'Proprietary NWP models + regional station data assimilation. JWT authorization. Supports direct lat/lon queries without location search.',
      reputation: 'Battle-tested commercial service. The actual data source behind MSN Weather. Free tier: 1000 req/day, 30-day trial period.',
    },
  },

  'Weatherbit': {
    fullName: 'Weatherbit.io',
    accuracy: 'good',
    sources: 'Weatherbit API docs 2024; weatherbit.io/about; RapidAPI marketplace reviews',
    uk: {
      accuracyLabel: 'Хороша',
      description: 'Американський метеосервіс з фокусом на якісних прогнозах та даних якості повітря. Надає поточну погоду, погодинні та денні прогнози.',
      methodology: 'Власні NWP-моделі + NOAA/NWS дані + понад 47 000 станцій по всьому світу. Інтегрує дані якості повітря від AQICN та PurpleAir.',
      reputation: 'Стабільний сервіс середнього класу. Найкращий у категорії для даних якості повітря. Безкоштовний тариф: 500 запитів/день. Гарна документація.',
    },
    en: {
      accuracyLabel: 'Good',
      description: 'American weather service focused on quality forecasts and air quality data. Provides current, hourly, and daily weather.',
      methodology: 'Proprietary NWP models + NOAA/NWS data + 47,000+ stations worldwide. Integrates air quality data from AQICN and PurpleAir.',
      reputation: 'Stable mid-tier service. Best in class for air quality data. Free tier: 500 req/day. Good documentation and community support.',
    },
  },

  'MSN Weather': {
    fullName: 'MSN Weather (Foreca)',
    accuracy: 'average',
    sources: 'MSN Weather API (неофіційний); Foreca corporate.foreca.com (підтверджений постачальник MSN); технічний аналіз XML-відповідей (provider="Foreca")',
    uk: {
      accuracyLabel: 'Середня',
      description: 'Неофіційний XML API від Microsoft MSN Weather. Повертає дані Foreca у XML-форматі. Доступний без ключа, але є ризик зміни або відключення без попередження.',
      methodology: 'Фронтенд Microsoft MSN Weather, який використовує Foreca як бекенд-провайдер. Парсинг XML-відповіді. Пошук локації за координатами через weasearchstr.',
      reputation: 'Неофіційний endpoint без SLA. Реальна точність дорівнює точності Foreca, але з додатковим ризиком нестабільності API. Рекомендується тільки як додатковий fallback.',
    },
    en: {
      accuracyLabel: 'Average',
      description: 'Unofficial XML API from Microsoft MSN Weather. Returns Foreca data in XML format. No key required, but may change or shut down without notice.',
      methodology: 'Microsoft MSN Weather frontend powered by Foreca as backend. XML response parsing. Location search by coordinates via weasearchstr parameter.',
      reputation: 'Unofficial endpoint with no SLA. Actual accuracy equals Foreca\'s, with the additional risk of API instability. Recommended only as an extra fallback source.',
    },
  },
};

export function getServiceInfo(sourceName: string, lang: Lang = 'uk'): ServiceInfo | null {
  const entry = DATA[sourceName];
  if (!entry) return null;
  const lv = lang === 'en' ? entry.en : entry.uk;
  return {
    fullName: entry.fullName,
    accuracy: entry.accuracy,
    sources: entry.sources,
    ...lv,
  };
}
