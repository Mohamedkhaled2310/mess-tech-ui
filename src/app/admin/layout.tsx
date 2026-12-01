import { SessionGate } from '@/components/SessionGate';
export default function Layout({ children }: { children: React.ReactNode }) { return <SessionGate staff>{children}</SessionGate>; }
