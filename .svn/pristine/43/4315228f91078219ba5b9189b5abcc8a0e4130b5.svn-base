'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Clear authentication
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
      </div>

      {/* Logout Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-8 md:p-10 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-lg"></div>
              <CheckCircle className="w-16 h-16 text-green-400 relative" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-foreground mb-2">You're logged out</h1>
          <p className="text-muted-foreground mb-8">
            Your session has been securely closed. Thank you for using SIP & Dine.
          </p>

          {/* Session Info */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mb-8 text-left">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <Clock className="w-4 h-4" />
              <span>Session Summary</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Logged out at:</span>
                <span className="text-foreground font-medium">{new Date().toLocaleTimeString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">System:</span>
                <span className="text-foreground font-medium">SIP & Dine PMS</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => router.push('/login')}
              className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white py-3 rounded-lg font-semibold transition-all"
            >
              Sign In Again
            </Button>
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              className="w-full py-3 rounded-lg font-semibold transition-all"
            >
              Return to Home
            </Button>
          </div>

          {/* Security Note */}
          <div className="mt-8 pt-6 border-t border-slate-700">
            <p className="text-xs text-muted-foreground">
              For security purposes, never share your login credentials with anyone. Our team will never ask for your password.
            </p>
          </div>
        </div>

        {/* Support Info */}
        <div className="mt-6 text-center text-xs text-muted-foreground space-y-2">
          <p>Need further assistance?</p>
          <a href="mailto:support@sipdine.com" className="text-primary hover:text-primary/80 transition-colors">
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
}
