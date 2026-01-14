import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonText } from '@/components/ui/button';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, Image, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { Heart, Edit, Trash2, ArrowLeft, User } from 'lucide-react-native';
import { Spinner } from '@/components/ui/spinner';

interface FishDetail {
    _id: string;
    name: string;
    species: string;
    description: string;
    imageUrl: string;
    category: string;
    voteCount: number;
    owner: {
        _id: string;
        username: string;
        profileImage: string;
    };
    createdAt: string;
}

export default function FishDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const [fish, setFish] = useState<FishDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasVoted, setHasVoted] = useState(false);
    const [isVoting, setIsVoting] = useState(false);

    useEffect(() => {
        loadFish();
        checkVoteStatus();
    }, [id]);

    const loadFish = async () => {
        try {
            const response = await api.get(`/fish/${id}`);
            setFish(response.data.fish);
        } catch (error) {
            console.error('Error loading fish:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const checkVoteStatus = async () => {
        try {
            const response = await api.get(`/votes/check/${id}`);
            setHasVoted(response.data.voted);
        } catch (error) {
            console.error('Error checking vote:', error);
        }
    };

    const handleVote = async () => {
        setIsVoting(true);
        try {
            const response = await api.post(`/votes/${id}`);
            setHasVoted(response.data.voted);
            if (fish) {
                setFish({ ...fish, voteCount: response.data.voteCount });
            }
        } catch (error) {
            console.error('Error voting:', error);
        } finally {
            setIsVoting(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'ลบปลา',
            'คุณแน่ใจหรือไม่ที่จะลบปลานี้?',
            [
                { text: 'ยกเลิก', style: 'cancel' },
                {
                    text: 'ลบ',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/fish/${id}`);
                            router.back();
                        } catch (error) {
                            console.error('Error deleting fish:', error);
                            Alert.alert('ผิดพลาด', 'ไม่สามารถลบปลาได้');
                        }
                    },
                },
            ]
        );
    };

    if (isLoading) {
        return (
            <Box className="flex-1 items-center justify-center bg-gray-50">
                <Spinner size="large" />
            </Box>
        );
    }

    if (!fish) {
        return (
            <Box className="flex-1 items-center justify-center bg-gray-50">
                <Text className="text-gray-400">ไม่พบปลา</Text>
            </Box>
        );
    }

    const isOwner = user?._id === fish.owner._id;

    return (
        <Box className="flex-1 bg-gray-50">
            <ScrollView>
                {/* Back Button */}
                <Box className="absolute top-12 left-4 z-10">
                    <Pressable
                        onPress={() => router.back()}
                        className="bg-white/80 p-3 rounded-full"
                    >
                        <Icon as={ArrowLeft} size="md" className="text-gray-800" />
                    </Pressable>
                </Box>

                {/* Fish Image */}
                <Image
                    source={{ uri: fish.imageUrl }}
                    style={{ width: '100%', height: 300 }}
                    resizeMode="cover"
                />

                {/* Fish Info Card */}
                <Box className="bg-white -mt-8 mx-4 rounded-3xl p-6 shadow-lg">
                    <HStack className="justify-between items-start mb-4">
                        <VStack className="flex-1">
                            <Text className="text-2xl font-bold text-gray-800">{fish.name}</Text>
                            <Text className="text-gray-500">{fish.species}</Text>
                        </VStack>
                        <Box className="bg-blue-100 px-3 py-1 rounded-full">
                            <Text className="text-blue-600 font-medium">{fish.category}</Text>
                        </Box>
                    </HStack>

                    {/* Vote Count */}
                    <HStack className="items-center mb-4" space="sm">
                        <Icon as={Heart} size="md" className={hasVoted ? 'text-red-500' : 'text-gray-400'} />
                        <Text className="text-2xl font-bold text-gray-800">{fish.voteCount}</Text>
                        <Text className="text-gray-500">โหวต</Text>
                    </HStack>

                    {/* Description */}
                    {fish.description && (
                        <Box className="bg-gray-50 p-4 rounded-xl mb-4">
                            <Text className="text-gray-600 leading-relaxed">{fish.description}</Text>
                        </Box>
                    )}

                    {/* Owner Info */}
                    <HStack className="items-center bg-gray-50 p-4 rounded-xl" space="md">
                        <Image
                            source={{ uri: fish.owner.profileImage }}
                            style={{ width: 40, height: 40, borderRadius: 20 }}
                        />
                        <VStack className="flex-1">
                            <Text className="text-gray-500 text-xs">เจ้าของ</Text>
                            <Text className="font-bold text-gray-800">{fish.owner.username}</Text>
                        </VStack>
                    </HStack>

                    {/* Vote Button */}
                    <Button
                        size="xl"
                        className={`mt-6 rounded-xl ${hasVoted ? 'bg-red-500' : 'bg-blue-500'}`}
                        onPress={handleVote}
                        isDisabled={isVoting}
                    >
                        {isVoting ? (
                            <Spinner className="text-white" />
                        ) : (
                            <>
                                <Icon as={Heart} size="md" className="text-white mr-2" />
                                <ButtonText className="font-bold text-lg">
                                    {hasVoted ? 'ยกเลิกโหวต' : 'โหวตให้ปลานี้'}
                                </ButtonText>
                            </>
                        )}
                    </Button>

                    {/* Owner Actions */}
                    {isOwner && (
                        <HStack className="mt-4" space="md">
                            <Button
                                variant="outline"
                                className="flex-1 rounded-xl border-blue-500"
                                onPress={() => router.push(`/(app)/fish/edit/${id}`)}
                            >
                                <Icon as={Edit} size="sm" className="text-blue-500 mr-2" />
                                <ButtonText className="text-blue-500">แก้ไข</ButtonText>
                            </Button>
                            <Button
                                variant="outline"
                                className="flex-1 rounded-xl border-red-500"
                                onPress={handleDelete}
                            >
                                <Icon as={Trash2} size="sm" className="text-red-500 mr-2" />
                                <ButtonText className="text-red-500">ลบ</ButtonText>
                            </Button>
                        </HStack>
                    )}
                </Box>

                <Box className="h-8" />
            </ScrollView>
        </Box>
    );
}
