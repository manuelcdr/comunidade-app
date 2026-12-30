/** Title and description of a page, for the browser tab, search engines and shared links. */
export const pageHead = ({
  title,
  description,
  hidden,
}: {
  title: string;
  description: string;
  /** Internal page: kept out of search engines. */
  hidden?: boolean;
}) => ({
  meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    ...(hidden ? [{ name: "robots", content: "noindex" }] : []),
  ],
});
