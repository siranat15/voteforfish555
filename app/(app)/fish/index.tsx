import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { Search, Heart, Filter } from 'lucide-react-native';
import { Spinner } from '@/components/ui/spinner';

interface FishItem {
    _id: string;
    name: string;
    species: string;
    description: string;
    imageUrl: string;
    category: string;
    voteCount: number;
    owner: {
        username: string;
        profileImage: string;
    };
}

const CATEGORIES = ['all', 'Betta', 'Goldfish', 'Guppy', 'Koi', 'Arowana', 'Others'];

export default function FishListScreen() {
    const router = useRouter();
    const [fishList, setFishList] = useState<FishItem[]>([]);
    const [filteredFish, setFilteredFish] = useState<FishItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadFish();
    }, []);

    useEffect(() => {
        filterFish();
    }, [searchQuery, selectedCategory, fishList]);

    const loadFish = async () => {
        try {
            const response = await api.get('/fish');
            setFishList(response.data.fish);
        } catch (error) {
            console.error('Error loading fish:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const filterFish = () => {
        let result = [...fishList];

        if (searchQuery) {
            result = result.filter(
                (fish) =>
                    fish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    fish.species.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        if (selectedCategory !== 'all') {
            result = result.filter((fish) => fish.category === selectedCategory);
        }

        setFilteredFish(result);
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadFish();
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
            <Box className="bg-white px-6 pt-12 pb-4 shadow-sm">
                <Text className="text-2xl font-bold text-gray-800 mb-4">🐟 ปลาทั้งหมด</Text>

                {/* Search Bar */}
                <Input
                    variant="outline"
                    size="lg"
                    className="rounded-xl border-gray-200 bg-gray-50"
                >
                    <Box className="pl-3">
                        <Icon as={Search} size="sm" className="text-gray-400" />
                    </Box>
                    <InputField
                        placeholder="ค้นหาชื่อปลา หรือ สายพันธุ์..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        className="py-3"
                    />
                </Input>

                {/* Category Filter */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mt-4"
                >
                    <HStack space="sm">
                        {CATEGORIES.map((category) => (
                            <Pressable
                                key={category}
                                onPress={() => setSelectedCategory(category)}
                            >
                                <Box
                                    className={`px-4 py-2 rounded-full ${selectedCategory === category
                                            ? 'bg-blue-500'
                                            : 'bg-gray-200'
                                        }`}
                                >
                                    <Text
                                        className={`font-medium ${selectedCategory === category
                                                ? 'text-white'
                                                : 'text-gray-600'
                                            }`}
                                    >
                                        {category === 'all' ? 'ทั้งหมด' : category}
                                    </Text>
                                </Box>
                            </Pressable>
                        ))}
                    </HStack>
                </ScrollView>
            </Box>

            {/* Fish Grid */}
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                className="flex-1 px-4 pt-4"
            >
                {filteredFish.length === 0 ? (
                    <Box className="items-center justify-center py-20">
                        <Text className="text-6xl mb-4">🐠</Text>
                        <Text className="text-gray-400 text-lg">ไม่พบปลา</Text>
                        <Pressable
                            onPress={() => router.push('/(app)/fish/add')}
                            className="mt-4"
                        >
                            <Text className="text-blue-500 font-bold">+ เพิ่มปลาตัวแรก</Text>
                        </Pressable>
                    </Box>
                ) : (
                    <Box className="flex-row flex-wrap justify-between pb-8">
                        {filteredFish.map((fish) => (
                            <Pressable
                                key={fish._id}
                                onPress={() => router.push(`/(app)/fish/${fish._id}`)}
                                className="w-[48%] mb-4"
                            >
                                <Box className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                    <Image
                                        source={{ uri: fish.imageUrl }}
                                        style={{ width: '100%', height: 150 }}
                                        resizeMode="cover"
                                    />
                                    <Box className="p-3">
                                        <Text className="font-bold text-gray-800" numberOfLines={1}>
                                            {fish.name}
                                        </Text>
                                        <Text className="text-gray-500 text-sm" numberOfLines={1}>
                                            {fish.species}
                                        </Text>
                                        <HStack className="justify-between items-center mt-2">
                                            <Box className="bg-blue-100 px-2 py-1 rounded-full">
                                                <Text className="text-blue-600 text-xs">{fish.category}</Text>
                                            </Box>
                                            <HStack className="items-center" space="xs">
                                                <Icon as={Heart} size="xs" className="text-red-400" />
                                                <Text className="text-gray-600 text-sm">{fish.voteCount}</Text>
                                            </HStack>
                                        </HStack>
                                    </Box>
                                </Box>
                            </Pressable>
                        ))}
                    </Box>
                )}
            </ScrollView>
        </Box>
    );
}
