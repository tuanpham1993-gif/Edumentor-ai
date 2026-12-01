// Nút "Tham gia khóa học" trên trang ôn tập — phải tham gia khóa (user_courses) mới ôn được.
// Gọi API: POST /api/courses/{courseId}/join — idempotent; thêm kỹ năng của khóa vào "Đang học".
import { useState } from 'react';

import client from '../../../api/client.js';
import { parseApiError } from '../../../utils/errors.js';

export default function TempJoinCourseButton({ courseId, rejoin = false, onJoined }) {
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  async function handleJoin() {
    setJoining(true);
    setError('');
    try {
      await client.post(`/courses/${courseId}/join`);
      await onJoined();
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 8, marginTop: 12 }}>
      <button type="button" className="btn btn-primary" onClick={handleJoin} disabled={joining}>
        {joining ? 'Đang tham gia…' : rejoin ? 'Tham gia lại khóa học' : 'Tham gia khóa học'}
      </button>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
