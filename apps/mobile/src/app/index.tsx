import { Redirect } from 'expo-router';
import { useAppGate } from '@/providers/useAppGate';

export default function Index() {
    const { entryRoute } = useAppGate();
    return <Redirect href={entryRoute} />;
}
