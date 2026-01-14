import React from 'react';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { Image } from 'react-native';

export default function LandingScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(app)/home');
    }
  }, [isLoading, isAuthenticated]);

  return (
    <Box className="flex-1 bg-gradient-to-b from-blue-600 via-blue-500 to-cyan-400">
      {/* Background decoration */}
      <Box className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center">
        <Box className="opacity-10">
          <Text className="text-[200px]">🐟</Text>
        </Box>
      </Box>

      <VStack className="flex-1 justify-center items-center px-8 py-safe">
        {/* Logo */}
        <Box className="w-32 h-32 bg-white rounded-full items-center justify-center shadow-2xl mb-6">
          <Text className="text-6xl">🐠</Text>
        </Box>

        {/* Title */}
        <Text className="text-white text-4xl font-bold text-center mb-2">
          Vote for Fish
        </Text>
        <Text className="text-blue-100 text-lg text-center mb-12">
          แพลตฟอร์มโหวตปลาสวยงาม
        </Text>

        {/* Features */}
        <VStack className="w-full max-w-sm mb-12" space="md">
          <HStack className="bg-white/20 rounded-2xl p-4 items-center" space="md">
            <Text className="text-3xl">🏆</Text>
            <VStack>
              <Text className="text-white font-bold">โหวตปลาสวยงาม</Text>
              <Text className="text-blue-100 text-sm">เลือกปลาที่คุณชอบ</Text>
            </VStack>
          </HStack>
          <HStack className="bg-white/20 rounded-2xl p-4 items-center" space="md">
            <Text className="text-3xl">📊</Text>
            <VStack>
              <Text className="text-white font-bold">ดูอันดับยอดนิยม</Text>
              <Text className="text-blue-100 text-sm">Top 10 ปลาที่ได้รับโหวตมากที่สุด</Text>
            </VStack>
          </HStack>
          <HStack className="bg-white/20 rounded-2xl p-4 items-center" space="md">
            <Text className="text-3xl">🐡</Text>
            <VStack>
              <Text className="text-white font-bold">เพิ่มปลาของคุณ</Text>
              <Text className="text-blue-100 text-sm">แชร์ปลาสวยให้คนอื่นโหวต</Text>
            </VStack>
          </HStack>
        </VStack>

        {/* Buttons */}
        <VStack className="w-full max-w-sm" space="md">
          <Button
            size="xl"
            className="bg-white rounded-2xl h-14"
            onPress={() => router.push('/(auth)/login')}
          >
            <ButtonText className="text-blue-600 font-bold text-lg">
              เข้าสู่ระบบ
            </ButtonText>
          </Button>
          <Button
            size="xl"
            variant="outline"
            className="rounded-2xl h-14 border-white border-2"
            onPress={() => router.push('/(auth)/register')}
          >
            <ButtonText className="text-white font-bold text-lg">
              สมัครสมาชิก
            </ButtonText>
          </Button>
        </VStack>

        {/* Footer */}
        <Text className="text-blue-200 text-sm mt-8">
          © 2024 Vote for Fish - Mini Project
        </Text>
      </VStack>
    </Box>
  );
}
