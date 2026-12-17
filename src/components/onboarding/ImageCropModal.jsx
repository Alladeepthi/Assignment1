import { useCallback, useState } from 'react';
import Cropper from 'react-easy-crop';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';
import { getCroppedImg } from '../../utils/cropImage';

export function ImageCropModal({
  imageSrc,
  onCancel,
  onSave,
  onUploadFailed,
  saving = false,
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropping, setCropping] = useState(false);

  const handleCropComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    setCropping(true);
    try {
      const croppedUrl = await getCroppedImg(imageSrc, croppedAreaPixels);
      await onSave(croppedUrl);
    } catch {
      onUploadFailed?.();
    } finally {
      setCropping(false);
    }
  };

  const isBusy = saving || cropping;

  return (
    <div>
      <div className="crop-stage">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
        />
      </div>

      <div className="crop-controls">
        <button
          type="button"
          className="field__action-btn"
          style={{ position: 'static' }}
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
          aria-label="Zoom out"
        >
          <ZoomOut size={16} />
        </button>

        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="crop-slider"
          aria-label="Zoom level"
        />

        <button
          type="button"
          className="field__action-btn"
          style={{ position: 'static' }}
          onClick={() => setZoom((z) => Math.min(3, Number((z + 0.2).toFixed(2))))}
          aria-label="Zoom in"
        >
          <ZoomIn size={16} />
        </button>
      </div>

      <div className="crop-actions">
        <SecondaryButton type="button" onClick={onCancel} disabled={isBusy}>
          Cancel
        </SecondaryButton>
        <PrimaryButton
          type="button"
          variant="primary"
          loading={isBusy}
          onClick={handleSave}
        >
          Save Photo
        </PrimaryButton>
      </div>
    </div>
  );
}
