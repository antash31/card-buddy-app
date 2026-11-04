// #genai: Add a catalog card to the nest.
import { useRouter } from 'expo-router';

import { IconButton } from '@/components/actions/IconButton';
import { ArrowLeftIcon } from '@/components/icons';
import { AddCardScreen } from '@/features/card-nest/screens/AddCardScreen';

export default function AddCardRoute() {
  const router = useRouter();

  return (
    <AddCardScreen
      beforeHeader={
        <IconButton
          accessibilityLabel="Back"
          icon={ArrowLeftIcon}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={{ alignSelf: 'flex-start' }}
        />
      }
    />
  );
}
