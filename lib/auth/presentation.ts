/**
 * Presentation access: opens the admin panel as Super Admin without sign-in.
 *
 * Local development only. The NODE_ENV check keeps it off in every deployed
 * build, even if the flag is set there by mistake.
 */
export const isPresentationMode =
  process.env.NODE_ENV === 'development' &&
  process.env.NEXT_PUBLIC_PRESENTATION_MODE === 'true';
