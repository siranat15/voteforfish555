import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonText } from '@/components/ui/button';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { Edit, LogOut, Fish, Heart, Settings } from 'lucide-react-native';
import { Spinner } from '@/components/ui/spinner';

interface FishItem {
    _id: string;
    name: string;
    imageUrl: string;
    voteCount: number;
}

export default function ProfileScreen() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const [myFish, setMyFish] = useState<FishItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadMyFish();
    }, []);

    const loadMyFish = async () => {
        try {
            const response = await api.get('/fish/my/list');
            setMyFish(response.data.fish);
        } catch (error) {
            console.error('Error loading my fish:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadMyFish();
    };

    const handleLogout = async () => {
        await logout();
        router.replace('/');
    };

    const totalVotes = myFish.reduce((sum, fish) => sum + fish.voteCount, 0);

    return (
        <Box className="flex-1 bg-gray-50">
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Profile Header */}
                <Box className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 pt-12 pb-8 rounded-b-3xl">
                    <HStack className="justify-end mb-4">
                        <Pressable onPress={() => router.push('/(app)/profile/edit')}>
                            <Box className="bg-white/20 p-2 rounded-full">
                                <Icon as={Settings} size="md" className="text-white" />
                            </Box>
                        </Pressable>
                    </HStack>

                    <VStack className="items-center">
                        <Image
                            source={{ uri: user?.profileImage || 'https://via.placeholder.com/100' }}
                            style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: 'white' }}
                        />
                        <Text className="text-white text-2xl font-bold mt-4">
                            {user?.username}
                        </Text>
                        <Text className="text-purple-100">{user?.email}</Text>
                    </VStack>

                    {/* Stats */}
                    <HStack className="justify-center mt-6" space="xl">
                        <VStack className="items-center">
                            <HStack className="items-center" space="xs">
                                <Icon as={Fish} size="sm" className="text-white" />
                                <Text className="text-white text-2xl font-bold">{myFish.length}</Text>
                            </HStack>
                            <Text className="text-purple-100 text-sm">ปลาของฉัน</Text>
                        </VStack>
                        <Box className="w-px h-12 bg-white/30" />
                        <VStack className="items-center">
                            <HStack className="items-center" space="xs">
                                <Icon as={Heart} size="sm" className="text-white" />
                                <Text className="text-white text-2xl font-bold">{totalVotes}</Text>
                            </HStack>
                            <Text className="text-purple-100 text-sm">โหวตทั้งหมด</Text>
                        </VStack>
                    </HStack>
                </Box>

                {/* My Fish Section */}
                <Box className="px-6 mt-6">
                    <HStack className="justify-between items-center mb-4">
                        <Text className="text-xl font-bold text-gray-800">🐠 ปลาของฉัน</Text>
                        <Pressable onPress={() => router.push('/(app)/fish/add')}>
                            <Text className="text-purple-500 font-bold">+ เพิ่มปลา</Text>
                        </Pressable>
                    </HStack>

                    {isLoading ? (
                        <Box className="items-center py-8">
                            <Spinner size="large" />
                        </Box>
                    ) : myFish.length === 0 ? (
                        <Box className="bg-white rounded-2xl p-8 items-center shadow-sm">
                            <Text className="text-gray-400 text-lg">คุณยังไม่มีปลา</Text>
                            <Pressable
                                onPress={() => router.push('/(app)/fish/add')}
                                className="mt-4"
                            >
                                <Text className="text-purple-500 font-bold">+ เพิ่มปลาตัวแรก</Text>
                            </Pressable>
                        </Box>
                    ) : (
                        <VStack space="md">
                            {myFish.map((fish) => (
                                <Pressable
                                    key={fish._id}
                                    onPress={() => router.push(`/(app)/fish/${fish._id}`)}
                                >
                                    <HStack
                                        className="bg-white rounded-2xl p-4 shadow-sm items-center"
                                        space="md"
                                    >
                                        <Image
                                            source={{ uri: fish.imageUrl }}
                                            style={{ width: 60, height: 60, borderRadius: 12 }}
                                        />
                                        <VStack className="flex-1">
                                            <Text className="font-bold text-gray-800">{fish.name}</Text>
                                            <HStack className="items-center" space="xs">
                                                <Icon as={Heart} size="xs" className="text-red-400" />
                                                <Text className="text-gray-500 text-sm">
                                                    {fish.voteCount} โหวต
                                                </Text>
                                            </HStack>
                                        </VStack>
                                        <Icon as={Edit} size="sm" className="text-gray-400" />
                                    </HStack>
                                </Pressable>
                            ))}
                        </VStack>
                    )}
                </Box>

                {/* Logout Button */}
                <Box className="px-6 mt-8 mb-8">
                    <Button
                        variant="outline"
                        size="xl"
                        className="rounded-xl border-red-300"
                        onPress={handleLogout}
                    >
                        <Icon as={LogOut} size="sm" className="text-red-500 mr-2" />
                        <ButtonText className="text-red-500">ออกจากระบบ</ButtonText>
                    </Button>
                </Box>
            </ScrollView>
        </Box>
    );
}
