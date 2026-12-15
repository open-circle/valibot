import { defineServer } from 'hamur/server';
import { agentsFetch } from './agents/index.ts';

export { listPosts } from './blog.ts';

export default defineServer({
  fetch: agentsFetch,
});
