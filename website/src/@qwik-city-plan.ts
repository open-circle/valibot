import type { RouteData } from '@builder.io/qwik-city';
import plan from '@qwik-city-plan';

// Qwik City treats dots in version numbers as file extensions. Without a
// trailing slash, SSG skips these pages when it receives a redirect.
for (const route of plan.routes as RouteData[]) {
  const pathname = route[2];
  if (pathname && /-v\d+\.\d+[^/]*$/.test(pathname)) {
    route[2] = `${pathname}/`;
  }
}

export default plan;
