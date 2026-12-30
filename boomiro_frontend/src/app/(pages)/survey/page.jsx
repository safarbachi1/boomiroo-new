import Script from "next/script";

export default function PorslineEmbed() {
  return (
    <div
      id="efm9nJJm"
      style={{ minHeight: "480px", position: "relative" }}
    >
      <div
        id="porsline-loading-efm9nJJm"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "35px",
          height: "35px",
          border: "4px solid rgba(0, 0, 0, 0.1)",
          borderTop: "4px solid #555",
          borderRadius: "50%",
          animation: "spin-efm9nJJm 1s linear infinite",
        }}
      ></div>

      <style>{`
        @keyframes spin-efm9nJJm {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <Script id="porsline-script" strategy="afterInteractive">
        {`
          const loadingIndicator = document.getElementById('porsline-loading-efm9nJJm');
          const script = document.createElement('script');
          script.type = 'text/javascript';
          script.fetchPriority = 'high';
          script.onload = function() {
            loadingIndicator.style.display = 'none';
          };
          script.src = 'https://survey.porsline.ir/embed/eyJ3aWR0aCI6IjEwMCUiLCJoZWlnaHQiOiIxMDAlIiwiYm9yZGVyIjoibm9uZSJ9/efm9nJJm';
          document.getElementById('efm9nJJm').appendChild(script);
        `}
      </Script>
    </div>
  );
}
