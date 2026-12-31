/** Address of a page of this app, to send to people. */
export const publicUrl = (path: string) =>
  `${window.location.origin}${import.meta.env.BASE_URL}${path}`;
