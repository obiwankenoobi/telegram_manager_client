import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import './AddClientModal.css';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddClientModal({ isOpen, onClose, onSuccess }: AddClientModalProps) {
  const [step, setStep] = useState<'phone' | 'otp' | 'qr'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [qrCodeUpdated, setQrCodeUpdated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Poll for QR code when on OTP step
  useEffect(() => {
    if (step !== 'otp' || !phoneNumber) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(
          `http://localhost:9696/telegram/api/login-status?phoneNumber=${encodeURIComponent(phoneNumber)}`
        );
        const data = await response.json();

        if (data.status === 'waiting_qr_scan' && data.qrCodeUrl) {
          setQrCodeUrl(data.qrCodeUrl);
          setStep('qr');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Error polling login status:', err);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(pollInterval);
  }, [step, phoneNumber]);

  // Poll for login completion when on QR step
  useEffect(() => {
    if (step !== 'qr' || !phoneNumber) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(
          `http://localhost:9696/telegram/api/login-status?phoneNumber=${encodeURIComponent(phoneNumber)}`
        );
        const data = await response.json();

        // Check if QR code was refreshed
        if (data.qrCodeUrl && data.qrCodeUrl !== qrCodeUrl) {
          console.log('QR code refreshed');
          setQrCodeUrl(data.qrCodeUrl);
          setQrCodeUpdated(true);
          setTimeout(() => setQrCodeUpdated(false), 3000); // Hide notification after 3s
        }

        // If login completed successfully
        if (data.status === 'completed' || data.status === 'not_found') {
          clearInterval(pollInterval);
          // Reset and close modal
          setStep('phone');
          setPhoneNumber('');
          setEmail('');
          setOtpCode('');
          setQrCodeUrl(null);
          onSuccess();
          onClose();
        }
      } catch (err) {
        console.error('Error polling login completion:', err);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(pollInterval);
  }, [step, phoneNumber, qrCodeUrl, onSuccess, onClose]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:9696/telegram/api/add-client?phoneNumber=${encodeURIComponent(phoneNumber)}&email=${encodeURIComponent(email)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }

      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:9696/telegram/api/otp?code=${encodeURIComponent(otpCode)}&phoneNumber=${encodeURIComponent(phoneNumber)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid OTP');
      }

      // Success!
      setStep('phone');
      setPhoneNumber('');
      setEmail('');
      setOtpCode('');
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('phone');
    setPhoneNumber('');
    setEmail('');
    setOtpCode('');
    setQrCodeUrl(null);
    setQrCodeUpdated(false);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Account</h2>
          <button className="close-button" onClick={handleClose}>&times;</button>
        </div>

        {step === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="modal-form">
            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number</label>
              <input
                id="phoneNumber"
                type="tel"
                placeholder="+1234567890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                disabled={loading}
                autoFocus
              />
              <small>Enter phone number with country code (e.g., +1234567890)</small>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
              <small>Required for Telegram account verification</small>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="modal-actions">
              <button type="button" onClick={handleClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" disabled={loading || !phoneNumber.trim() || !email.trim()}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleOtpSubmit} className="modal-form">
            <div className="form-group">
              <label htmlFor="otpCode">Verification Code</label>
              <input
                id="otpCode"
                type="text"
                placeholder="12345"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
                disabled={loading}
                autoFocus
                maxLength={6}
              />
              <small>Enter the code sent to {phoneNumber}</small>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="modal-actions">
              <button type="button" onClick={() => setStep('phone')} disabled={loading}>
                Back
              </button>
              <button type="submit" disabled={loading || !otpCode.trim()}>
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </form>
        )}

        {step === 'qr' && (
          <div className="modal-form">
            <div className="qr-code-container">
              <h3>Scan QR Code</h3>
              <p>Open Telegram on your phone or desktop and scan this QR code:</p>

              {qrCodeUpdated && (
                <div className="qr-refresh-notification">
                  🔄 QR code refreshed - please scan the new code
                </div>
              )}

              {qrCodeUrl && (
                <div className="qr-code-display">
                  <QRCodeSVG
                    value={qrCodeUrl}
                    size={256}
                    level="M"
                    includeMargin={true}
                  />
                </div>
              )}

              <div className="qr-instructions">
                <p><strong>How to scan:</strong></p>
                <ol>
                  <li>Open Telegram on your phone/desktop (where you're logged in)</li>
                  <li>Go to <strong>Settings → Devices</strong></li>
                  <li>Tap <strong>Link Desktop Device</strong></li>
                  <li>Scan the QR code above</li>
                  <li>Approve the login</li>
                </ol>
                <p className="note">After scanning, the account will be added automatically.</p>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="modal-actions">
              <button type="button" onClick={handleClose}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="step-indicator">
          <div className={`step ${step === 'phone' ? 'active' : 'completed'}`}>1</div>
          <div className="step-line"></div>
          <div className={`step ${step === 'otp' ? 'active' : step === 'qr' ? 'completed' : ''}`}>2</div>
          <div className="step-line"></div>
          <div className={`step ${step === 'qr' ? 'active' : ''}`}>3</div>
        </div>
      </div>
    </div>
  );
}
