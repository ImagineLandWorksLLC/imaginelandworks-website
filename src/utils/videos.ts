const modules = import.meta.glob<string>("/src/assets/videos/**/*.mp4", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Resolve a path relative to `src/assets/videos/` to its built, cacheable URL. */
export function resolveVideo(path: string): string | undefined {
  return modules[`/src/assets/videos/${path}`];
}
