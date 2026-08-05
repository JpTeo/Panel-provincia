export function Toast({ message }: { message: string | null }) {
  return (
    <div
      className={`fixed bottom-[22px] left-1/2 -translate-x-1/2 bg-ink text-white px-[18px] py-2.5 rounded-lg text-[13px] shadow-card z-[70] pointer-events-none transition-all duration-200 ${
        message ? 'opacity-100 -translate-y-1' : 'opacity-0'
      }`}
    >
      {message}
    </div>
  );
}
