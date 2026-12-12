import { defineEnv } from 'hamur';

export default defineEnv({
  PUBLIC_ALGOLIA_APP_ID: {
    public: true,
    static: true,
    default: '',
    description: 'Algolia application id of the DocSearch index',
  },
  PUBLIC_ALGOLIA_INDEX_NAME: {
    public: true,
    static: true,
    default: '',
    description: 'Name of the DocSearch index',
  },
  PUBLIC_ALGOLIA_PUBLIC_API_KEY: {
    public: true,
    static: true,
    default: '',
    description: 'Search-only API key of the DocSearch index',
  },
  PUBLIC_WEBSITE_URL: {
    public: true,
    static: true,
    default: 'https://valibot.dev',
    description: 'Origin the DocSearch index was crawled from',
  },
});
