'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FDFBF6',
          color: '#171717',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '28rem',
            width: '100%',
            backgroundColor: '#FFFFFF',
            border: '3px solid #171717',
            borderRadius: '4px',
            boxShadow: '6px 6px 0 #171717',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>
            Blocksy hit an error
          </h1>
          <p style={{ marginTop: '0.75rem', fontSize: '0.9375rem', lineHeight: 1.5, color: '#525252' }}>
            Something unexpected happened while loading the app. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '1.5rem',
              padding: '0.625rem 1.25rem',
              backgroundColor: '#FFE66D',
              color: '#171717',
              border: '2px solid #171717',
              borderRadius: '4px',
              boxShadow: '3px 3px 0 #171717',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Reload app
          </button>
        </div>
      </body>
    </html>
  );
}
