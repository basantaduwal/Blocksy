import { ImageResponse } from 'next/og';

export const alt = 'Blocksy — AI Website Builder';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FFFDF7',
          backgroundImage:
            'radial-gradient(rgba(23, 23, 23, 0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '28px 28px',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
          color: '#171717',
          border: '10px solid #171717',
        }}
      >
        {/* Top brand badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#FFFFFF',
              border: '4px solid #171717',
              borderRadius: '8px',
              padding: '10px 20px',
              boxShadow: '5px 5px 0 0 #171717',
            }}
          >
            <svg width="36" height="39" viewBox="0 0 432 472" fill="none">
              <path
                d="M277,64L316,82L361,107L395,123L403,129L406,228L394,247L412,259L416,265L417,355L416,359L371,401L277,432L212,456L192,461L63,381L62,158L99,125Z"
                fill="#141414"
              />
              <path d="M116,153L114,154L116,354L191,398L189,190Z" fill="#B098F4" />
              <path
                d="M276,84L154,127L133,135L131,138L184,166L197,172L203,172L352,124L352,122L336,113L280,84Z"
                fill="#FD936A"
              />
              <path
                d="M372,137L209,190L209,377L210,408L212,410L217,411L396,349L398,345L397,275L392,268L371,253L373,245L388,222L385,143L379,138Z M333,192L338,192L340,195L340,231L338,234L275,255L268,257L262,256L261,218L264,214Z M338,279L343,279L345,281L345,321L343,324L273,347L263,347L262,307L265,302Z"
                fill="#FDE988"
                fillRule="evenodd"
              />
            </svg>
            <span style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Blocksy
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: '#FFFFFF',
              border: '3px solid #171717',
              borderRadius: '6px',
              padding: '10px 18px',
              fontSize: '20px',
              fontWeight: 700,
              boxShadow: '4px 4px 0 0 #171717',
            }}
          >
            AI Website Builder
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              fontSize: '78px',
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
            }}
          >
            Your ideas.
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              fontSize: '78px',
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
            }}
          >
            <span>Built into real</span>
            <span
              style={{
                backgroundColor: '#FFE66D',
                border: '5px solid #171717',
                borderRadius: '8px',
                padding: '4px 24px 12px',
                boxShadow: '7px 7px 0 0 #171717',
                transform: 'rotate(-1deg)',
              }}
            >
              websites.
            </span>
          </div>
        </div>

        {/* Bottom subtitle */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '4px solid #171717',
            paddingTop: '24px',
            fontSize: '24px',
            fontWeight: 600,
            color: '#404040',
          }}
        >
          <span>From an idea to a structured React + Tailwind site, in seconds.</span>
          <span style={{ color: '#171717', fontWeight: 800 }}>blocksy10.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
