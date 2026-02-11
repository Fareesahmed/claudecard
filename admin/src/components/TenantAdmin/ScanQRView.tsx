import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { QrCode, CheckCircle, XCircle, Upload } from 'lucide-react';

export default function ScanQRView() {
  const { userRole } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [pointsToAdd, setPointsToAdd] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (scanner) {
        scanner.stop().catch(console.error);
      }
    };
  }, [scanner]);

  async function startScanning() {
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      setScanner(html5QrCode);

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        onScanSuccess,
        () => {}
      );

      setScanning(true);
      setResult(null);
    } catch (err) {
      console.error('Error starting scanner:', err);
      alert('Failed to start camera. Please ensure camera permissions are granted.');
    }
  }

  async function stopScanning() {
    if (scanner) {
      await scanner.stop();
      setScanner(null);
    }
    setScanning(false);
  }

  async function onScanSuccess(decodedText: string) {
    stopScanning();

    try {
      const userId = decodedText;

      const { data: balance, error: balanceError } = await supabase
        .from('tenant_user_balances')
        .select('*')
        .eq('user_id', userId)
        .eq('tenant_id', userRole?.tenant_id)
        .maybeSingle();

      if (balanceError) throw balanceError;

      if (!balance) {
        const { error: createError } = await supabase
          .from('tenant_user_balances')
          .insert({
            user_id: userId,
            tenant_id: userRole?.tenant_id,
            points: pointsToAdd,
          });

        if (createError) throw createError;
      } else {
        const { error: updateError } = await supabase
          .from('tenant_user_balances')
          .update({ points: balance.points + pointsToAdd })
          .eq('id', balance.id);

        if (updateError) throw updateError;
      }

      const { error: transactionError } = await supabase.from('transactions').insert({
        user_id: userId,
        tenant_id: userRole?.tenant_id,
        type: 'earn',
        points: pointsToAdd,
        description: 'Points added via QR scan',
      });

      if (transactionError) throw transactionError;

      setResult({
        success: true,
        message: `Successfully added ${pointsToAdd} points!`,
      });
    } catch (error) {
      console.error('Error adding points:', error);
      setResult({
        success: false,
        message: 'Failed to add points. Please try again.',
      });
    }
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      const decodedText = await html5QrCode.scanFile(file, false);
      await onScanSuccess(decodedText);
    } catch (error) {
      console.error('Error scanning image:', error);
      setResult({
        success: false,
        message: 'No QR code found in the image. Please try another photo.',
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function openFileDialog() {
    fileInputRef.current?.click();
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Scan QR Code</h2>
        <p style={styles.subtitle}>Scan customer QR codes to add loyalty points</p>
      </div>

      <div style={styles.content}>
        <div style={styles.scannerCard}>
          <div style={styles.pointsSelector}>
            <label style={styles.label}>Points to Add</label>
            <input
              type="number"
              value={pointsToAdd}
              onChange={(e) => setPointsToAdd(parseInt(e.target.value) || 0)}
              style={styles.input}
              min="1"
            />
          </div>

          {!scanning && (
            <div style={styles.placeholder}>
              <QrCode size={80} color="#007AFF" />
              <p style={styles.placeholderText}>Click the button below to start scanning</p>
            </div>
          )}

          <div id="qr-reader" style={styles.reader}></div>

          {!scanning ? (
            <div style={styles.buttonGroup}>
              <button onClick={startScanning} style={styles.scanButton}>
                <QrCode size={20} style={{ marginRight: '8px' }} />
                Start Camera Scan
              </button>
              <button onClick={openFileDialog} style={styles.uploadButton}>
                <Upload size={20} style={{ marginRight: '8px' }} />
                Upload Photo
              </button>
            </div>
          ) : (
            <button onClick={stopScanning} style={styles.stopButton}>
              Stop Scanning
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />

          {result && (
            <div
              style={{
                ...styles.resultCard,
                ...(result.success ? styles.resultSuccess : styles.resultError),
              }}
            >
              {result.success ? (
                <CheckCircle size={24} color="#34C759" />
              ) : (
                <XCircle size={24} color="#FF3B30" />
              )}
              <p style={styles.resultText}>{result.message}</p>
            </div>
          )}
        </div>

        <div style={styles.infoCard}>
          <h3 style={styles.infoTitle}>How it works</h3>
          <ol style={styles.infoList}>
            <li style={styles.infoItem}>Set the number of points you want to add</li>
            <li style={styles.infoItem}>Choose scanning method:</li>
            <ul style={{ ...styles.infoList, paddingLeft: '20px', marginTop: '8px' }}>
              <li style={styles.infoItem}>Click "Start Camera Scan" to activate the camera and point at the QR code</li>
              <li style={styles.infoItem}>Click "Upload Photo" to scan a QR code from an image file</li>
            </ul>
            <li style={styles.infoItem}>Points will be automatically added to their account</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '0',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1d1d1f',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6e6e73',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
  },
  scannerCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  pointsSelector: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '18px',
    border: '1.5px solid #d2d2d7',
    borderRadius: '10px',
    fontFamily: 'inherit',
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    background: '#f5f5f7',
    borderRadius: '12px',
    marginBottom: '24px',
  },
  placeholderText: {
    marginTop: '16px',
    fontSize: '15px',
    color: '#6e6e73',
    textAlign: 'center',
  },
  reader: {
    marginBottom: '24px',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  buttonGroup: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  scanButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    background: '#007AFF',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
  },
  uploadButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#007AFF',
    background: 'white',
    border: '2px solid #007AFF',
    borderRadius: '12px',
    cursor: 'pointer',
  },
  stopButton: {
    width: '100%',
    padding: '16px',
    fontSize: '18px',
    fontWeight: '600',
    color: 'white',
    background: '#FF3B30',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
  },
  resultCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    borderRadius: '12px',
    marginTop: '24px',
  },
  resultSuccess: {
    background: '#D1F4E0',
  },
  resultError: {
    background: '#FFDBDB',
  },
  resultText: {
    fontSize: '15px',
    fontWeight: '600',
  },
  infoCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    height: 'fit-content',
  },
  infoTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '20px',
  },
  infoList: {
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  infoItem: {
    fontSize: '15px',
    color: '#6e6e73',
    lineHeight: '1.6',
  },
};
