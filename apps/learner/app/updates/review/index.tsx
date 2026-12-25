import { AdminOnly } from '../../../src/updates/review/AdminOnly';
import { ReviewListPage } from '../../../src/updates/review/ReviewListPage';

/** Me → Updates to check, for admin doctors (ADR-0038 §4). */
export default function UpdatesReviewRoute() {
  return (
    <AdminOnly>
      <ReviewListPage />
    </AdminOnly>
  );
}
