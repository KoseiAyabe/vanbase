const FloatingActionButton = () => {
  return (
    <button
      type="button"
      aria-label="新規投稿"
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-strong)] text-white shadow-lg shadow-[var(--accent-strong)]/35 transition hover:scale-105"
    >
      <span className="text-3xl leading-none">＋</span>
    </button>
  );
};

export default FloatingActionButton;
