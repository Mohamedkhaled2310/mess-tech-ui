import { SessionGate } from '@/components/SessionGate';
export default function Layout({ children }: { children: React.ReactNode }) { return <SessionGate>{children}</SessionGate>; }
