import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, RefreshControl, Image } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { Trophy, Fish, Users, Heart } from 'lucide-react-native';
import { Spinner } from '@/components/ui/spinner';

interface FishItem {
    _id: string;
    name: string;
    species: string;
    imageUrl: string;
    voteCount: number;
    owner: {
        username: string;
        profileImage: string;
    };
}

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [topFish, setTopFish] = useState<FishItem[]>([]);
    const [stats, setStats] = useState({ totalFish: 0, totalUsers: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [leaderboardRes, fishRes] = await Promise.all([
                api.get('/votes/leaderboard/top'),
                api.get('/fish'),
            ]);
            setTopFish(leaderboardRes.data.leaderboard.slice(0, 5));
            setStats({ totalFish: fishRes.data.fish.length, totalUsers: 0 });
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    if (isLoading) {
        return (
            <Box className="flex-1 items-center justify-center bg-gray-50">
                <Spinner size="large" />
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-gray-50">
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Header */}
                <Box className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 pt-12 pb-8 rounded-b-3xl">
                    <HStack className="justify-between items-center mb-4">
                        <VStack>
                            <Text className="text-blue-100 text-sm">สวัสดี 👋</Text>
                            <Text className="text-white text-2xl font-bold">
                                {user?.username || 'ผู้ใช้งาน'}
                            </Text>
                        </VStack>
                        <Pressable onPress={() => router.push('/(app)/profile')}>
                            <Image
                                source={{ uri: user?.profileImage || 'https://via.placeholder.com/50' }}
                                style={{ width: 50, height: 50, borderRadius: 25 }}
                            />
                        </Pressable>
                    </HStack>

                    {/* Stats Cards */}
                    <HStack className="justify-between mt-4" space="md">
                        <Box className="flex-1 bg-white/20 rounded-2xl p-4 items-center">
                            <Icon as={Fish} size="lg" className="text-white mb-2" />
                            <Text className="text-white text-2xl font-bold">{stats.totalFish}</Text>
                            <Text className="text-blue-100 text-xs">ปลาทั้งหมด</Text>
                        </Box>
                        <Box className="flex-1 bg-white/20 rounded-2xl p-4 items-center">
                            <Icon as={Trophy} size="lg" className="text-yellow-300 mb-2" />
                            <Text className="text-white text-2xl font-bold">
                                {topFish[0]?.voteCount || 0}
                            </Text>
                            <Text className="text-blue-100 text-xs">โหวตสูงสุด</Text>
                        </Box>
                    </HStack>
                </Box>

                {/* Top Fish Section */}
                <Box className="px-6 mt-6">
                    <HStack className="justify-between items-center mb-4">
                        <Text className="text-xl font-bold text-gray-800">🏆 ปลายอดนิยม</Text>
                        <Pressable onPress={() => router.push('/(app)/leaderboard')}>
                            <Text className="text-blue-500 font-semibold">ดูทั้งหมด</Text>
                        </Pressable>
                    </HStack>

                    {topFish.length === 0 ? (
                        <Box className="bg-white rounded-2xl p-8 items-center shadow-sm">
                            <Text className="text-gray-400 text-lg">ยังไม่มีปลา</Text>
                            <Pressable
                                onPress={() => router.push('/(app)/fish/add')}
                                className="mt-4"
                            >
                                <Text className="text-blue-500 font-bold">+ เพิ่มปลาตัวแรก</Text>
                            </Pressable>
                        </Box>
                    ) : (
                        <VStack space="md">
                            {topFish.map((fish, index) => (
                                <Pressable
                                    key={fish._id}
                                    onPress={() => router.push(`/(app)/fish/${fish._id}`)}
                                >
                                    <HStack
                                        className="bg-white rounded-2xl p-4 shadow-sm items-center"
                                        space="md"
                                    >
                                        {/* Rank Badge */}
                                        <Box
                                            className={`w-10 h-10 rounded-full items-center justify-center ${index === 0
                                                    ? 'bg-yellow-400'
                                                    : index === 1
                                                        ? 'bg-gray-300'
                                                        : index === 2
                                                            ? 'bg-orange-400'
                                                            : 'bg-gray-200'
                                                }`}
                                        >
                                            <Text className="font-bold text-white">{index + 1}</Text>
                                        </Box>

                                        {/* Fish Image */}
                                        <Image
                                            source={{ uri: fish.imageUrl }}
                                            style={{ width: 60, height: 60, borderRadius: 12 }}
                                        />

                                        {/* Fish Info */}
                                        <VStack className="flex-1">
                                            <Text className="font-bold text-gray-800">{fish.name}</Text>
                                            <Text className="text-gray-500 text-sm">{fish.species}</Text>
                                            <Text className="text-gray-400 text-xs">
                                                by {fish.owner?.username}
                                            </Text>
                                        </VStack>

                                        {/* Vote Count */}
                                        <VStack className="items-center">
                                            <Icon as={Heart} size="sm" className="text-red-400" />
                                            <Text className="font-bold text-gray-800">
                                                {fish.voteCount}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                </Pressable>
                            ))}
                        </VStack>
                    )}
                </Box>

                {/* Quick Actions */}
                <Box className="px-6 mt-6 mb-8">
                    <Text className="text-xl font-bold text-gray-800 mb-4">
                        🚀 ทางลัด
                    </Text>
                    <HStack space="md">
                        <Pressable
                            onPress={() => router.push('/(app)/fish/add')}
                            className="flex-1"
                        >
                            <Box className="bg-teal-500 rounded-2xl p-4 items-center">
                                <Text className="text-3xl mb-2">🐠</Text>
                                <Text className="text-white font-bold">เพิ่มปลา</Text>
                            </Box>
                        </Pressable>
                        <Pressable
                            onPress={() => router.push('/(app)/fish')}
                            className="flex-1"
                        >
                            <Box className="bg-blue-500 rounded-2xl p-4 items-center">
                                <Text className="text-3xl mb-2">🔍</Text>
                                <Text className="text-white font-bold">ค้นหาปลา</Text>
                            </Box>
                        </Pressable>
                    </HStack>
                </Box>
            </ScrollView>
        </Box>
    );
}
