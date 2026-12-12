export default function LoadingState({ label='Loading...' }) {
  return (
    <div className="flex min-h-40 items-center justify-center text-sm text-slate-500" role="status">
      <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
      {label}
    </div>
  );
}
