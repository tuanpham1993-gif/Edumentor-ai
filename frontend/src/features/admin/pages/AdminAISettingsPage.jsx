import React, { useState, useEffect } from 'react';
import { adminApi } from '../../../api/admin.api.js';
import styles from '../styles/AdminLayout.module.css';

export default function AdminAISettingsPage() {
  const [keyInfo, setKeyInfo] = useState({ has_key: false, masked_key: null, model: '' });
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchKeyInfo = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getSystemAiKey();
      setKeyInfo(data);
    } catch (err) {
      console.error('Lỗi khi tải thông tin AI Key:', err);
      setMessage({
        text: 'Không thể tải trạng thái API Key từ máy chủ.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeyInfo();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const clean = apiKey.trim();
    if (!clean) {
      setMessage({ text: 'Vui lòng nhập API Key hợp lệ.', type: 'error' });
      return;
    }

    try {
      setSaving(true);
      setMessage({ text: '', type: '' });
      const res = await adminApi.updateSystemAiKey(clean);
      setMessage({ text: res.message || 'Đã lưu API Key hệ thống thành công!', type: 'success' });
      setApiKey('');
      setShowKey(false);
      await fetchKeyInfo();
    } catch (err) {
      console.error('Lỗi khi lưu API Key:', err);
      const detail = err.response?.data?.detail || err.message || 'Lưu thất bại.';
      setMessage({ text: `Lỗi: ${detail}`, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    const keyToTest = apiKey.trim();
    if (!keyToTest && !keyInfo.has_key) {
      setMessage({ text: 'Vui lòng nhập API Key để kiểm tra thử.', type: 'error' });
      return;
    }

    try {
      setTesting(true);
      setMessage({ text: 'Đang kiểm tra kết nối với Google Gemini...', type: 'info' });
      const res = await adminApi.testSystemAiKey(keyToTest);
      if (res.success) {
        setMessage({ text: `✅ ${res.message} (Phản hồi: "${res.test_response || 'OK'}")`, type: 'success' });
      } else {
        setMessage({ text: `❌ ${res.message}`, type: 'error' });
      }
    } catch (err) {
      console.error('Lỗi khi test API Key:', err);
      const detail = err.response?.data?.detail || err.message || 'Kiểm tra thất bại.';
      setMessage({ text: `❌ Lỗi kết nối: ${detail}`, type: 'error' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text, #f3efe8)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🔑</span> Cấu hình Gemini AI Key (Hệ thống)
        </h1>
        <p style={{ color: 'var(--text-dim, #a8a095)', fontSize: '14px', lineHeight: '1.6' }}>
          Cấu hình Google Gemini API Key dùng chung cho toàn bộ nền tảng EduMentor AI (AI Tutor, Đánh giá & Ôn tập kỹ năng). 
          Người học thông thường và khách vãng lai sẽ tự động sử dụng khóa này mà không cần nhập API key cá nhân.
        </p>
      </div>

      {/* Trạng thái hiện tại */}
      <div
        style={{
          background: 'var(--surface, #1e1b18)',
          border: '1px solid var(--border, #3a342d)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ fontSize: '13px', color: 'var(--text-dim, #a8a095)', marginBottom: '4px' }}>
            Trạng thái API Key hiện tại:
          </div>
          <div style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            {loading ? (
              <span style={{ color: 'var(--text-dim, #888)' }}>Đang tải trạng thái...</span>
            ) : keyInfo.has_key ? (
              <>
                <span style={{ color: '#22c55e' }}>● Đã cấu hình</span>
                <code
                  style={{
                    background: 'rgba(34, 197, 94, 0.1)',
                    color: '#22c55e',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '14px',
                  }}
                >
                  {keyInfo.masked_key}
                </code>
              </>
            ) : (
              <span style={{ color: '#f59e0b' }}>⚠️ Chưa cấu hình (Chưa có khóa trong hệ thống)</span>
            )}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-dim, #777)', marginTop: '4px' }}>
            Model hoạt động: <code>{keyInfo.model || 'gemini-2.5-flash'}</code>
          </div>
        </div>

        {keyInfo.has_key && (
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border, #3a342d)',
              background: 'transparent',
              color: 'var(--text, #f3efe8)',
              cursor: 'pointer',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {testing ? '⏳ Đang kiểm tra...' : '⚡ Kiểm tra khóa hiện tại'}
          </button>
        )}
      </div>

      {/* Thông báo */}
      {message.text && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '14px',
            lineHeight: 1.5,
            background:
              message.type === 'error'
                ? 'rgba(239, 68, 68, 0.15)'
                : message.type === 'success'
                ? 'rgba(34, 197, 94, 0.15)'
                : 'rgba(59, 130, 246, 0.15)',
            border:
              message.type === 'error'
                ? '1px solid #ef4444'
                : message.type === 'success'
                ? '1px solid #22c55e'
                : '1px solid #3b82f6',
            color:
              message.type === 'error'
                ? '#fca5a5'
                : message.type === 'success'
                ? '#86efac'
                : '#93c5fd',
          }}
        >
          {message.text}
        </div>
      )}

      {/* Khung nhập API Key */}
      <div
        style={{
          background: 'var(--surface, #1e1b18)',
          border: '1px solid var(--border, #3a342d)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text, #f3efe8)', marginBottom: '16px' }}>
          Cập nhật API Key mới
        </h2>

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="gemini-api-key-input"
              style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: 'var(--text-dim, #a8a095)', marginBottom: '8px' }}
            >
              Google Gemini API Key:
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                placeholder="Dán mã API Key tại đây (bắt đầu bằng AIzaSy...)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 48px 12px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border, #3a342d)',
                  background: 'var(--surface-sunken, #141210)',
                  color: 'var(--text, #f3efe8)',
                  fontSize: '14px',
                  fontFamily: 'monospace',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  color: 'var(--text-dim, #888)',
                }}
                title={showKey ? 'Ẩn key' : 'Hiện key'}
              >
                {showKey ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={saving || !apiKey.trim()}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--accent, #f5a524)',
                color: '#1a1816',
                fontWeight: 600,
                fontSize: '14px',
                cursor: saving || !apiKey.trim() ? 'not-allowed' : 'pointer',
                opacity: saving || !apiKey.trim() ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {saving ? '⏳ Đang lưu...' : '💾 Lưu API Key hệ thống'}
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !apiKey.trim()}
              style={{
                padding: '10px 18px',
                borderRadius: '8px',
                border: '1px solid var(--border, #3a342d)',
                background: 'transparent',
                color: 'var(--text, #f3efe8)',
                fontSize: '14px',
                cursor: testing || !apiKey.trim() ? 'not-allowed' : 'pointer',
                opacity: testing || !apiKey.trim() ? 0.6 : 1,
              }}
            >
              {testing ? '⏳ Đang test...' : '⚡ Kiểm tra key này trước'}
            </button>
          </div>
        </form>
      </div>

      {/* Hướng dẫn */}
      <div
        style={{
          background: 'rgba(245, 165, 36, 0.05)',
          border: '1px solid rgba(245, 165, 36, 0.2)',
          borderRadius: '12px',
          padding: '20px',
          fontSize: '13px',
          lineHeight: '1.7',
          color: 'var(--text-dim, #ccc)',
        }}
      >
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--accent, #f5a524)', marginBottom: '8px' }}>
          💡 Hướng dẫn nhận Google Gemini API Key:
        </h3>
        <ol style={{ paddingLeft: '20px', margin: 0 }}>
          <li>
            Truy cập Google AI Studio tại:{' '}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent, #f5a524)', textDecoration: 'underline' }}
            >
              https://aistudio.google.com/app/apikey
            </a>
          </li>
          <li>Đăng nhập tài khoản Google của bạn và bấm <strong>"Create API key"</strong>.</li>
          <li>Sao chép khóa API (chuỗi bắt đầu bằng <code>AIzaSy...</code>) và dán vào ô bên trên.</li>
          <li>Bấm <strong>"Lưu API Key hệ thống"</strong>. Toàn bộ người học trên EduMentor sẽ sử dụng khóa này ngay lập tức.</li>
        </ol>
      </div>
    </div>
  );
}
