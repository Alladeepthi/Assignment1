import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { ImageCropModal } from '../components/onboarding/ImageCropModal';
import { UploadFailedModal } from '../components/onboarding/UploadFailedModal';
import { useAuth } from '../hooks/useAuth';

export function CropPhotoPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, setPendingCropImage, saveCroppedAvatar } = useAuth();

  const fileName = location.state?.fileName || '';
  const simulatedFailPendingRef = useRef(
    fileName.toLowerCase().includes('fail')
  );

  const [uploadFailedOpen, setUploadFailedOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [lastCroppedUrl, setLastCroppedUrl] = useState('');

  const handleCancel = () => {
    setPendingCropImage('');
    navigate('/onboarding/profile');
  };

  const persistCroppedPhoto = async (croppedDataUrl) => {
    setLastCroppedUrl(croppedDataUrl);

    if (simulatedFailPendingRef.current) {
      simulatedFailPendingRef.current = false;
      setUploadFailedOpen(true);
      return;
    }

    try {
      await saveCroppedAvatar(croppedDataUrl);
      navigate('/onboarding/profile');
    } catch {
      setUploadFailedOpen(true);
    }
  };

  const handleRetrySave = async () => {
    if (!lastCroppedUrl) {
      setUploadFailedOpen(false);
      return;
    }
    setRetrying(true);
    try {
      await saveCroppedAvatar(lastCroppedUrl);
      setUploadFailedOpen(false);
      navigate('/onboarding/profile');
    } catch {
      setUploadFailedOpen(true);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        wide
        title="Crop your photo"
        subtitle="You can easily adjust and crop your image so it looks just right."
      >
        <ImageCropModal
          imageSrc={state.pendingCropImage}
          onCancel={handleCancel}
          onSave={persistCroppedPhoto}
          onUploadFailed={() => setUploadFailedOpen(true)}
          saving={retrying}
        />
      </AuthCard>

      <UploadFailedModal
        isOpen={uploadFailedOpen}
        message="Image upload failed. Please check your connection and try again."
        onCancel={() => setUploadFailedOpen(false)}
        onTryAgain={handleRetrySave}
        retrying={retrying}
      />
    </AuthLayout>
  );
}
