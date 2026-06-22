{/* @DanLP6 Auth Screen Fetches from component */}
import { AuthScreen } from '@/components/auth-screen';
import { useAuth } from '@/contexts/auth';

export default function AuthRoute() {
  const { signIn } = useAuth();
  // Signing in flips the route guard in _layout.tsx, which lands us on the tabs
  return <AuthScreen onAuthenticated={signIn} />;
}
