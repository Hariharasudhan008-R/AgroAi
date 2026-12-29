import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider } from './lib/authContext';
import { LanguageProvider } from './lib/i18n';
import { ThemeProvider } from './lib/themeContext';
import { StyleProvider } from './lib/styleContext';
import { AnimationProvider } from './lib/animationContext';
import { VoiceProvider } from './lib/voiceContext';
import App from './App';
import './index.css';

declare global {
  interface Window {
    gm_authFailure?: () => void;
    __gmpQuotaNotified?: boolean;
  }
}

function notifyGmpQuotaExceeded() {
  if (window.__gmpQuotaNotified) return;
  window.__gmpQuotaNotified = true;
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

window.gm_authFailure = () => {
  notifyGmpQuotaExceeded();
};

const origConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  try {
    const joined = args
      .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : ''))
      .join(' ');
    if (
      joined.includes('OverQuotaMapError') ||
      joined.includes('QuotaExceededError') ||
      joined.includes('OVER_QUERY_LIMIT')
    ) {
      notifyGmpQuotaExceeded();
    }
  } catch {
    // Ignore inspection error
  }
  origConsoleError(...args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <StyleProvider>
          <AnimationProvider>
            <VoiceProvider>
              <LanguageProvider>
                <FirebaseProvider>
                  <App />
                </FirebaseProvider>
              </LanguageProvider>
            </VoiceProvider>
          </AnimationProvider>
        </StyleProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
);

