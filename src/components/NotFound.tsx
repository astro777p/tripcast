import { CloudOff } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5" style={{ backgroundColor: '#F5F7F8' }}>
      <div className="w-16 h-16 rounded-full bg-accent-50 flex items-center justify-center mb-5">
        <CloudOff className="w-8 h-8 text-accent-400" strokeWidth={1.5} />
      </div>
      <h1 className="text-4xl font-extrabold text-[#1A1D1F] mb-2">404</h1>
      <p className="text-accent-700 text-base text-center max-w-sm mb-6">
        This page does not exist. There is nothing to forecast here.
      </p>
      <a
        href="/"
        className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
      >
        Back to Tripcast
      </a>
    </div>
  );
}
