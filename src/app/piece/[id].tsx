import { router, useLocalSearchParams } from 'expo-router';

import { PieceSheet } from '@/components/PieceSheet';

export default function PieceModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PieceSheet pieceId={id} onDone={() => router.back()} />;
}
