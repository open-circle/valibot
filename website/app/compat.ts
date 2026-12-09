/**
 * Workarounds for hamur 0.0.5 and @hamur/adapter-qwik 0.0.4. Each one names
 * what it works around; remove it once Hamur does it itself.
 */

/**
 * `markdown.remarkPlugins` and `markdown.rehypePlugins` also run on the `.md`
 * imports of the menus, outside a unified processor, where a plugin that
 * reads its processor fails the build (remark-gfm). This runs each plugin in
 * MDX's processor only: Hamur's stand-in throws on any property read.
 */
export function mdxOnly<A extends unknown[], R>(
  plugin: (this: unknown, ...settings: A) => R
) {
  return function (this: unknown, ...settings: A): R | undefined {
    try {
      void (this as { data?: unknown }).data;
    } catch {
      return undefined;
    }
    return plugin.apply(this, settings);
  };
}

type Redirect = { from: string; to: string; status: 301 | 302 | 307 | 308 };

/**
 * The redirects file matches `/guides` and `/guides/`, but on Cloudflare the
 * build writes a meta-refresh page to `guides/index.html` and `_redirects`
 * lists `/guides` only, so `/guides/` answers that page with 200. This stage
 * answers the slash form with the redirect.
 */
export const slashRedirects =
  (redirects: Redirect[]) =>
  async (
    request: Request,
    _context: unknown,
    next: () => Promise<Response>
  ): Promise<Response> => {
    const { pathname } = new URL(request.url);
    const redirect = pathname.endsWith('/')
      ? redirects.find(({ from }) => `${from}/` === pathname)
      : undefined;
    return redirect
      ? new Response(null, {
          status: redirect.status,
          headers: { location: redirect.to },
        })
      : next();
  };
