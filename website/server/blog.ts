import { defineHandler } from 'hamur/server';

type PostFrontmatter = {
  cover: string;
  title: string;
  published: string;
  authors: string[];
};

type PostData = PostFrontmatter & {
  href: string;
};

interface PostSection {
  heading: string;
  posts: PostData[];
}

const frontmatters = import.meta.glob<PostFrontmatter>(
  '../app/pages/blog/(posts)/*/index.mdx',
  { eager: true, import: 'frontmatter' }
);

/**
 * Returns the blog posts grouped into sections, newest first.
 */
export const listPosts = defineHandler({
  method: 'GET',
  handler: (): PostSection[] => {
    const posts: PostData[] = Object.entries(frontmatters)
      .map(([path, frontmatter]) => ({
        cover: frontmatter.cover,
        title: frontmatter.title,
        published: frontmatter.published,
        authors: frontmatter.authors,
        href: `./${path.split('/').at(-2)}/`,
      }))
      .sort((a, b) => (a.published < b.published ? 1 : -1));

    // Create variables for latest posts and posts by year
    const latestCutoff = new Date(Date.now() - 7776000000); // 3 months
    const latestPosts: PostData[] = [];
    const postsByYear: Record<string, PostData[]> = {};

    // Add posts to latest or by year based on published date
    for (const post of posts) {
      if (new Date(post.published) >= latestCutoff) {
        latestPosts.push(post);
      } else {
        const year = post.published.slice(0, 4);
        if (postsByYear[year]) {
          postsByYear[year].push(post);
        } else {
          postsByYear[year] = [post];
        }
      }
    }

    // Convert posts by year into a post sections array
    const postSections: PostSection[] = Object.entries(postsByYear)
      .sort(([yearA], [yearB]) => (yearA < yearB ? 1 : -1))
      .map(([year, posts]) => ({
        heading: `Posts of ${year}`,
        posts,
      }));

    // Add latest posts section to beginning if there are any
    if (latestPosts.length > 0) {
      postSections.unshift({ heading: 'Latest posts', posts: latestPosts });
    }

    // Return final post sections array
    return postSections;
  },
});
