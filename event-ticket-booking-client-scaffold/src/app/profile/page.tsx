import { AuthGuard } from '@/modules/auth/components/AuthGuard';
import { MyProfilePage } from '@/modules/profile/components/MyProfilePage';
import { AuthenticatedAppShell } from '@/shared/components/layout/AuthenticatedAppShell';

export default function ProfileRoute() {
  return <AuthGuard><AuthenticatedAppShell><MyProfilePage /></AuthenticatedAppShell></AuthGuard>;
}
