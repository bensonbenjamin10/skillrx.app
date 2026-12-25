import { useLocalSearchParams } from 'expo-router';
import { AdminOnly } from '../../../src/updates/review/AdminOnly';
import { ReviewPage } from '../../../src/updates/review/ReviewPage';

/** One update to check, publish, send back or withdraw (ADR-0038 §4). */
export default function UpdateReviewRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <AdminOnly>
      <ReviewPage id={id} />
    </AdminOnly>
  );
}
