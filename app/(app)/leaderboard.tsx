import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { Trophy, Heart, Medal } from 'lucide-react-native';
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

export default function LeaderboardScreen() {
    const router = useRouter();
    const [fishList, setFishList] = useState<FishItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        try {
            const response = await api.get('/votes/leaderboard/top');
            setFishList(response.data.leaderboard);
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadLeaderboard();
    };

    const getRankStyle = (index: number) => {
        switch (index) {
            case 0:
                return { bg: 'bg-yellow-400', icon: '🥇', color: 'text-yellow-600' };
            case 1:
                return { bg: 'bg-gray-300', icon: '🥈', color: 'text-gray-600' };
            case 2:
                return { bg: 'bg-orange-400', icon: '🥉', color: 'text-orange-600' };
            default:
                return { bg: 'bg-gray-200', icon: `${index + 1}`, color: 'text-gray-600' };
        }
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
            {/* Header */}
            <Box className="bg-gradient-to-r from-yellow-400 to-orange-500 px-6 pt-12 pb-8 rounded-b-3xl">
                <HStack className="items-center justify-center" space="sm">
                    <Icon as={Trophy} size="xl" className="text-white" />
                    <Text className="text-white text-2xl font-bold">อันดับปลายอดนิยม</Text>
                </HStack>
                <Text className="text-yellow-100 text-center mt-2">
                    Top 10 ปลาที่ได้รับโหวตมากที่สุด
                </Text>
            </Box>

            <ScrollView
                className="flex-1 px-4 pt-4"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {fishList.length === 0 ? (
                    <Box className="items-center justify-center py-20">
                        <Text className="text-6xl mb-4">🏆</Text>
                        <Text className="text-gray-400 text-lg">ยังไม่มีปลาที่ถูกโหวต</Text>
                    </Box>
                ) : (
                    <VStack space="md" className="pb-8">
                        {/* Top 3 - Special Cards */}
                        {fishList.slice(0, 3).map((fish, index) => {
                            const style = getRankStyle(index);
                            return (
                                <Pressable
                                    key={fish._id}
                                    onPress={() => router.push(`/(app)/fish/${fish._id}`)}
                                >
                                    <Box
                                        className={`rounded-2xl overflow-hidden shadow-lg ${index === 0 ? 'border-4 border-yellow-400' : ''
                                            }`}
                                    >
                                        <Box className="relative">
                                            <Image
                                                source={{ uri: fish.imageUrl }}
                                                style={{ width: '100%', height: index === 0 ? 200 : 150 }}
                                                resizeMode="cover"
                                            />
                                            <Box
                                                className={`absolute top-4 left-4 ${style.bg} w-12 h-12 rounded-full items-center justify-center`}
                                            >
                                                <Text className="text-2xl">{style.icon}</Text>
                                            </Box>
                                            <Box className="absolute bottom-4 right-4 bg-white/90 px-3 py-2 rounded-full flex-row items-center">
                                                <Icon as={Heart} size="sm" className="text-red-500 mr-1" />
                                                <Text className="font-bold text-gray-800">{fish.voteCount}</Text>
                                            </Box>
                                        </Box>
                                        <Box className="bg-white p-4">
                                            <Text className="text-xl font-bold text-gray-800">
                                                {fish.name}
                                            </Text>
                                            <Text className="text-gray-500">{fish.species}</Text>
                                            <HStack className="items-center mt-2" space="sm">
                                                <Image
                                                    source={{ uri: fish.owner?.profileImage }}
                                                    style={{ width: 24, height: 24, borderRadius: 12 }}
                                                />
                                                <Text className="text-gray-400 text-sm">
                                                    by {fish.owner?.username}
                                                </Text>
                                            </HStack>
                                        </Box>
                                    </Box>
                                </Pressable>
                            );
                        })}

                        {/* Rest of the list */}
                        {fishList.slice(3).map((fish, index) => (
                            <Pressable
                                key={fish._id}
                                onPress={() => router.push(`/(app)/fish/${fish._id}`)}
                            >
                                <HStack
                                    className="bg-white rounded-2xl p-4 shadow-sm items-center"
                                    space="md"
                                >
                                    {/* Rank */}
                                    <Box className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center">
                                        <Text className="font-bold text-gray-600">{index + 4}</Text>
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
                                    </VStack>

                                    {/* Vote Count */}
                                    <VStack className="items-center">
                                        <Icon as={Heart} size="sm" className="text-red-400" />
                                        <Text className="font-bold text-gray-800">{fish.voteCount}</Text>
                                    </VStack>
                                </HStack>
                            </Pressable>
                        ))}
                    </VStack>
                )}
            </ScrollView>
        </Box>
    );
}
