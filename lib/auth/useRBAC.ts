'use client';

import { useUser } from '@clerk/nextjs';
import { SUPER_ADMIN_EMAILS, UserRole } from './constants';
import { isPresentationMode } from './presentation';

export function useRBAC() {
  const { isLoaded, isSignedIn, user } = useUser();

  const isDemoActive = isPresentationMode;

  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase().trim() || (isDemoActive ? 'sebastian.garciacasanova@gmail.com' : undefined);
  const allEmails = (user?.emailAddresses || []).map((e) => e.emailAddress.toLowerCase().trim());
  const rawRole = (user?.publicMetadata?.role as string) || (isDemoActive ? 'SUPER_ADMIN' : 'USER');

  const isSuperAdmin = Boolean(
    isDemoActive ||
      (email && SUPER_ADMIN_EMAILS.includes(email)) ||
      allEmails.some((e) => SUPER_ADMIN_EMAILS.includes(e)) ||
      rawRole.toUpperCase() === 'SUPER_ADMIN'
  );

  const isAdmin = Boolean(
    isDemoActive ||
      (Boolean(isSignedIn) && (isSuperAdmin || rawRole.toUpperCase() === 'ADMIN'))
  );

  const role: UserRole = isSuperAdmin
    ? 'SUPER_ADMIN'
    : isAdmin
    ? 'ADMIN'
    : (rawRole.toUpperCase() as UserRole) || 'USER';

  return {
    isLoaded: isLoaded || isDemoActive,
    isSignedIn: Boolean(isSignedIn) || isDemoActive,
    user: user || (isDemoActive ? ({ firstName: 'Sebastian', fullName: 'Sebastian Garcia', primaryEmailAddress: { emailAddress: 'sebastian.garciacasanova@gmail.com' } } as unknown as typeof user) : null),
    email,
    role,
    isAdmin,
    isSuperAdmin,
    isPresentationMode: isDemoActive,
  };
}
