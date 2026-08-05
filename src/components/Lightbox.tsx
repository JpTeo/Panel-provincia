export function Lightbox({ src, onClose }: { src: string | null; onClose: () => void }) {
  if (!src) return null;
  return (
    <div
      className="fixed inset-0 bg-[rgba(8,16,22,.85)] flex items-center justify-center z-[60] p-[30px]"
      onClick={onClose}
    >
      <img src={src} className="max-w-[90vw] max-h-[85vh] rounded-lg" />
    </div>
  );
}
