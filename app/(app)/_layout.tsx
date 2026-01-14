import { Tabs, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Icon } from '@/components/ui/icon';
import { Home, Search, PlusCircle, Trophy, User } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Spinner } from '@/components/ui/spinner';

export default function AppLayout() {
    const router = useRouter();
    const { isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.replace('/');
        }
    }, [isLoading, isAuthenticated]);

    if (isLoading) {
        return (
            <Box className="flex-1 items-center justify-center bg-white">
                <Spinner size="large" />
            </Box>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#0ea5e9',
                tabBarInactiveTintColor: '#9ca3af',
                tabBarStyle: {
                    backgroundColor: '#ffffff',
                    borderTopWidth: 1,
                    borderTopColor: '#e5e7eb',
                    paddingBottom: 5,
                    paddingTop: 5,
                    height: 60,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'หน้าหลัก',
                    tabBarIcon: ({ color, size }) => (
                        <Icon as={Home} size="md" style={{ color }} />
                    ),
                }}
            />
            <Tabs.Screen
                name="fish/index"
                options={{
                    title: 'ปลาทั้งหมด',
                    tabBarIcon: ({ color, size }) => (
                        <Icon as={Search} size="md" style={{ color }} />
                    ),
                }}
            />
            <Tabs.Screen
                name="fish/add"
                options={{
                    title: 'เพิ่มปลา',
                    tabBarIcon: ({ color, size }) => (
                        <Icon as={PlusCircle} size="md" style={{ color }} />
                    ),
                }}
            />
            <Tabs.Screen
                name="leaderboard"
                options={{
                    title: 'อันดับ',
                    tabBarIcon: ({ color, size }) => (
                        <Icon as={Trophy} size="md" style={{ color }} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile/index"
                options={{
                    title: 'โปรไฟล์',
                    tabBarIcon: ({ color, size }) => (
                        <Icon as={User} size="md" style={{ color }} />
                    ),
                }}
            />
            {/* Hidden screens */}
            <Tabs.Screen
                name="fish/[id]"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="fish/edit/[id]"
                options={{ href: null }}
            />
            <Tabs.Screen
                name="profile/edit"
                options={{ href: null }}
            />
        </Tabs>
    );
}
