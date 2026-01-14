import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, User, ImagePlus } from 'lucide-react-native';

export default function EditProfileScreen() {
    const router = useRouter();
    const { user, updateUser } = useAuth();
    const [username, setUsername] = useState(user?.username || '');
    const [profileImage, setProfileImage] = useState(user?.profileImage || '');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async () => {
        if (!username) {
            setError('กรุณากรอกชื่อผู้ใช้');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.put('/users/profile', {
                username,
                profileImage,
            });
            updateUser(response.data.user);
            setSuccess('อัพเดทโปรไฟล์สำเร็จ');
            setTimeout(() => router.back(), 1000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาด');
        } finally {
            setIsLoading(false);
        }
    };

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
                        <Text className="text-xl font-bold text-gray-800">✏️ แก้ไขโปรไฟล์</Text>
                    </HStack>
                </Box>

                <ScrollView className="flex-1 px-6 pt-6">
                    <VStack space="lg">
                        {/* Profile Image Preview */}
                        <Box className="items-center">
                            <Box className="relative">
                                <Image
                                    source={{ uri: profileImage || 'https://via.placeholder.com/150' }}
                                    style={{ width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#e5e7eb' }}
                                />
                                <Box className="absolute bottom-0 right-0 bg-purple-500 p-2 rounded-full">
                                    <Icon as={ImagePlus} size="sm" className="text-white" />
                                </Box>
                            </Box>
                        </Box>

                        {/* Profile Image URL Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">URL รูปโปรไฟล์</Text>
                            <Input
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <InputField
                                    placeholder="https://example.com/profile.jpg"
                                    value={profileImage}
                                    onChangeText={setProfileImage}
                                    autoCapitalize="none"
                                />
                            </Input>
                        </Box>

                        {/* Username Input */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">ชื่อผู้ใช้</Text>
                            <Input
                                variant="outline"
                                size="lg"
                                className="rounded-xl border-gray-200 bg-white"
                            >
                                <Box className="pl-3">
                                    <Icon as={User} size="sm" className="text-gray-400" />
                                </Box>
                                <InputField
                                    placeholder="ชื่อผู้ใช้ของคุณ"
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    className="py-4"
                                />
                            </Input>
                        </Box>

                        {/* Email (Read Only) */}
                        <Box>
                            <Text className="text-gray-600 mb-2 font-medium">อีเมล</Text>
                            <Box className="bg-gray-100 px-4 py-4 rounded-xl">
                                <Text className="text-gray-500">{user?.email}</Text>
                            </Box>
                            <Text className="text-gray-400 text-xs mt-1">ไม่สามารถเปลี่ยนอีเมลได้</Text>
                        </Box>

                        {/* Error Message */}
                        {error ? (
                            <Box className="bg-red-50 p-3 rounded-lg">
                                <Text className="text-red-500 text-center">{error}</Text>
                            </Box>
                        ) : null}

                        {/* Success Message */}
                        {success ? (
                            <Box className="bg-green-50 p-3 rounded-lg">
                                <Text className="text-green-500 text-center">{success}</Text>
                            </Box>
                        ) : null}

                        {/* Submit Button */}
                        <Button
                            size="xl"
                            className="bg-purple-500 rounded-xl"
                            onPress={handleSubmit}
                            isDisabled={isLoading}
                        >
                            {isLoading ? (
                                <ButtonSpinner className="text-white" />
                            ) : (
                                <ButtonText className="font-bold text-lg">บันทึกการเปลี่ยนแปลง</ButtonText>
                            )}
                        </Button>

                        <Box className="h-8" />
                    </VStack>
                </ScrollView>
            </Box>
        </KeyboardAvoidingView>
    );
}
