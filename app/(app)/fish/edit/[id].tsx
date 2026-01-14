import React, { useState, useEffect } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, ImagePlus } from 'lucide-react-native';
import { HStack } from '@/components/ui/hstack';
import { Spinner } from '@/components/ui/spinner';

const CATEGORIES = ['Betta', 'Goldfish', 'Guppy', 'Koi', 'Arowana', 'Others'];

export default function EditFishScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [name, setName] = useState('');
    const [species, setSpecies] = useState('');
    const [description, setDescription] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [category, setCategory] = useState('Others');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadFish();
    }, [id]);

    const loadFish = async () => {
        try {
            const response = await api.get(`/fish/${id}`);
            const fish = response.data.fish;
            setName(fish.name);
            setSpecies(fish.species || '');
            setDescription(fish.description || '');
            setImageUrl(fish.imageUrl || '');
            setCategory(fish.category || 'Others');
        } catch (error) {
            console.error('Error loading fish:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!name) {
            setError('กรุณากรอกชื่อปลา');
            return;
        }

        setIsSaving(true);
        setError('');

        try {
            await api.put(`/fish/${id}`, {
                name,
                species,
                description,
                imageUrl,
                category,
            });
            router.back();
        } catch (err: any) {
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
        } finally {
            setIsSaving(false);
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
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <Box className="flex-1 bg-gray-50">
                {/* Header */}
                <Box className="bg-white px-6 pt-12 pb-4 shadow-sm">
                    <HStack className="items-center" space="md">
                        <Pressable onPress={() => router.back()}>
                            <Icon as={ArrowLeft} size="md" className="text-gray-800" />
                        </Pressable>
                        <Text className="text-xl font-bold text-gray-800">✏️ แก้ไขปลา</Text>
                    </HStack>
                </Box>

                <ScrollView className="flex-1 px-6 pt-6">
                    <VStack space="lg">
                        {/* Image Preview */}
                        <Box className="bg-white rounded-2xl p-4 shadow-sm">
                            {imageUrl ? (
                                <Image
                                    source={{ uri: imageUrl }}
                                    style={{ width: '100%', height: 200, borderRadius: 12 }}
                                    resizeMode="cover"
                                />
                            ) : (
                                <Box className="h-48 bg-gray-100 rounded-xl items-center justify-center">
                                    <Icon as={ImagePlus} size="xl" className="text-gray-300" />
                                    <Text className="text-gray-400 mt-2">รูปปลาของคุณ</Text>
                                </Box>
                            )}
                        </Box>

                        {/* Image URL Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">URL รูปภาพ</Text>
                            <Input
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <InputField
                                    placeholder="https://example.com/fish.jpg"
                                    value={imageUrl}
                                    onChangeText={setImageUrl}
                                    autoCapitalize="none"
                                />
                            </Input>
                        </Box>

                        {/* Name Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">ชื่อปลา *</Text>
                            <Input
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <InputField
                                    placeholder="เช่น ปลากัดสีแดง"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </Input>
                        </Box>

                        {/* Species Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">สายพันธุ์</Text>
                            <Input
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <InputField
                                    placeholder="เช่น Betta splendens"
                                    value={species}
                                    onChangeText={setSpecies}
                                />
                            </Input>
                        </Box>

                        {/* Category Select */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">หมวดหมู่</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <HStack space="sm">
                                    {CATEGORIES.map((cat) => (
                                        <Pressable key={cat} onPress={() => setCategory(cat)}>
                                            <Box
                                                className={`px-4 py-2 rounded-full ${category === cat ? 'bg-blue-500' : 'bg-gray-200'
                                                    }`}
                                            >
                                                <Text
                                                    className={`font-medium ${category === cat ? 'text-white' : 'text-gray-600'
                                                        }`}
                                                >
                                                    {cat}
                                                </Text>
                                            </Box>
                                        </Pressable>
                                    ))}
                                </HStack>
                            </ScrollView>
                        </Box>

                        {/* Description Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">รายละเอียด</Text>
                            <Textarea
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <TextareaInput
                                    placeholder="เล่าเรื่องราว ลักษณะพิเศษ ของปลาตัวนี้..."
                                    value={description}
                                    onChangeText={setDescription}
                                    numberOfLines={4}
                                />
                            </Textarea>
                        </Box>

                        {/* Error Message */}
                        {error ? (
                            <Box className="bg-red-50 p-3 rounded-lg">
                                <Text className="text-red-500 text-center">{error}</Text>
                            </Box>
                        ) : null}

                        {/* Submit Button */}
                        <Button
                            size="xl"
                            className="bg-blue-500 rounded-xl"
                            onPress={handleSubmit}
                            isDisabled={isSaving}
                        >
                            {isSaving ? (
                                <ButtonSpinner className="text-white" />
                            ) : (
                                <ButtonText className="font-bold text-lg">บันทึกการแก้ไข</ButtonText>
                            )}
                        </Button>

                        <Box className="h-8" />
                    </VStack>
                </ScrollView>
            </Box>
        </KeyboardAvoidingView>
    );
}
