import React, { useState } from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react-native';

export default function RegisterScreen() {
    const router = useRouter();
    const { register } = useAuth();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        if (!username || !email || !password || !confirmPassword) {
            setError('กรุณากรอกข้อมูลให้ครบ');
            return;
        }

        if (password !== confirmPassword) {
            setError('รหัสผ่านไม่ตรงกัน');
            return;
        }

        if (password.length < 6) {
            setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
            return;
        }

        setIsLoading(true);
        setError('');

        const result = await register(username, email, password);
        setIsLoading(false);

        if (result.success) {
            router.replace('/(app)/home');
        } else {
            setError(result.message);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <Box className="flex-1 bg-gradient-to-b from-teal-500 to-teal-700 justify-center px-6 py-12">
                    {/* Logo Section */}
                    <VStack className="items-center mb-8" space="md">
                        <Box className="w-20 h-20 bg-white rounded-full items-center justify-center shadow-lg">
                            <Text className="text-4xl">🐟</Text>
                        </Box>
                        <Text className="text-white text-2xl font-bold">สมัครสมาชิก</Text>
                    </VStack>

                    {/* Register Form */}
                    <Box className="bg-white rounded-3xl p-6 shadow-xl">
                        <VStack space="md">
                            {/* Username Input */}
                            <Box>
                                <Text className="text-gray-600 mb-2 font-medium">ชื่อผู้ใช้</Text>
                                <Input
                                    variant="outline"
                                    size="xl"
                                    className="rounded-xl border-gray-200"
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

                            {/* Email Input */}
                            <Box>
                                <Text className="text-gray-600 mb-2 font-medium">อีเมล</Text>
                                <Input
                                    variant="outline"
                                    size="xl"
                                    className="rounded-xl border-gray-200"
                                >
                                    <Box className="pl-3">
                                        <Icon as={Mail} size="sm" className="text-gray-400" />
                                    </Box>
                                    <InputField
                                        placeholder="example@email.com"
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        className="py-4"
                                    />
                                </Input>
                            </Box>

                            {/* Password Input */}
                            <Box>
                                <Text className="text-gray-600 mb-2 font-medium">รหัสผ่าน</Text>
                                <Input
                                    variant="outline"
                                    size="xl"
                                    className="rounded-xl border-gray-200"
                                >
                                    <Box className="pl-3">
                                        <Icon as={Lock} size="sm" className="text-gray-400" />
                                    </Box>
                                    <InputField
                                        placeholder="อย่างน้อย 6 ตัวอักษร"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!showPassword}
                                        className="py-4"
                                    />
                                    <Pressable
                                        onPress={() => setShowPassword(!showPassword)}
                                        className="pr-4"
                                    >
                                        <Icon
                                            as={showPassword ? EyeOff : Eye}
                                            size="sm"
                                            className="text-gray-400"
                                        />
                                    </Pressable>
                                </Input>
                            </Box>

                            {/* Confirm Password Input */}
                            <Box>
                                <Text className="text-gray-600 mb-2 font-medium">ยืนยันรหัสผ่าน</Text>
                                <Input
                                    variant="outline"
                                    size="xl"
                                    className="rounded-xl border-gray-200"
                                >
                                    <Box className="pl-3">
                                        <Icon as={Lock} size="sm" className="text-gray-400" />
                                    </Box>
                                    <InputField
                                        placeholder="กรอกรหัสผ่านอีกครั้ง"
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        secureTextEntry={!showPassword}
                                        className="py-4"
                                    />
                                </Input>
                            </Box>

                            {/* Error Message */}
                            {error ? (
                                <Box className="bg-red-50 p-3 rounded-lg">
                                    <Text className="text-red-500 text-center">{error}</Text>
                                </Box>
                            ) : null}

                            {/* Register Button */}
                            <Button
                                size="xl"
                                className="bg-teal-500 rounded-xl mt-2"
                                onPress={handleRegister}
                                isDisabled={isLoading}
                            >
                                {isLoading ? (
                                    <ButtonSpinner className="text-white" />
                                ) : (
                                    <ButtonText className="font-bold text-lg">สมัครสมาชิก</ButtonText>
                                )}
                            </Button>

                            {/* Login Link */}
                            <HStack className="justify-center mt-2" space="xs">
                                <Text className="text-gray-600">มีบัญชีแล้ว?</Text>
                                <Pressable onPress={() => router.push('/(auth)/login')}>
                                    <Text className="text-teal-500 font-bold">เข้าสู่ระบบ</Text>
                                </Pressable>
                            </HStack>
                        </VStack>
                    </Box>

                    {/* Back to Home */}
                    <Pressable
                        onPress={() => router.replace('/')}
                        className="mt-4"
                    >
                        <Text className="text-white text-center">← กลับหน้าหลัก</Text>
                    </Pressable>
                </Box>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
