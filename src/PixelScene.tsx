// Original pixel-art hero drawn in code (160x90 grid). Replace with hand-drawn art any time.
const flowers: [number, number, string][] = [[12,76,"#fff"],[40,82,"#E8B84F"],[60,78,"#fff"],[96,84,"#D77F64"],[132,80,"#fff"],[148,86,"#E8B84F"],[22,86,"#D77F64"],[112,77,"#E8B84F"]];
export default function PixelScene() {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="160" height="90" fill="#8DB6E6" />
      <rect y="24" width="160" height="14" fill="#9CC3EC" /><rect y="38" width="160" height="12" fill="#B0D0F0" /><rect y="50" width="160" height="14" fill="#C6DDF3" />
      <g className="cloud" fill="#fff"><rect x="16" y="12" width="14" height="2" /><rect x="12" y="14" width="24" height="3" /><rect x="18" y="17" width="16" height="1" /></g>
      <g className="cloud c2" fill="#fff"><rect x="112" y="22" width="12" height="2" /><rect x="108" y="24" width="20" height="3" /><rect x="114" y="27" width="12" height="1" /></g>
      <polygon fill="#7C9CC4" points="0,64 0,50 10,50 10,44 20,44 20,38 32,38 32,30 44,30 44,24 54,24 54,32 64,32 64,40 76,40 76,36 88,36 88,42 100,42 100,36 112,36 112,30 124,30 124,38 136,38 136,44 148,44 148,50 160,50 160,64" />
      <rect x="44" y="24" width="10" height="3" fill="#F2F6FB" /><rect x="32" y="30" width="12" height="2" fill="#F2F6FB" /><rect x="112" y="30" width="12" height="2" fill="#F2F6FB" />
      <polygon fill="#5E8F5A" points="0,68 0,60 14,60 14,57 40,57 40,60 70,60 70,58 96,58 96,61 130,61 130,58 160,58 160,68" />
      <rect y="64" width="160" height="26" fill="#86B563" /><rect y="72" width="160" height="18" fill="#78A956" /><rect y="80" width="160" height="10" fill="#6C9C4C" />
      {flowers.map(([x, y, c]) => <rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill={c} />)}
      {/* easel */}
      <rect x="82" y="62" width="1" height="12" fill="#7A5A3A" /><rect x="90" y="62" width="1" height="12" fill="#7A5A3A" />
      <rect x="81" y="57" width="11" height="9" fill="#262522" /><rect x="82" y="58" width="9" height="7" fill="#F7F2E8" />
      <rect x="84" y="61" width="5" height="1" fill="#262522" /><rect x="85" y="62" width="3" height="2" fill="#262522" />
      {/* tiny artist (generic placeholder, restyled once you describe yourself) */}
      <rect x="72" y="64" width="4" height="1" fill="#3A2A22" /><rect x="72" y="65" width="4" height="3" fill="#E9B98F" />
      <rect x="72" y="68" width="4" height="5" fill="#3F63A0" /><rect x="72" y="73" width="1" height="2" fill="#262522" /><rect x="75" y="73" width="1" height="2" fill="#262522" />
      <rect x="76" y="69" width="5" height="1" fill="#E9B98F" />
      <defs><pattern id="dith" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#F7F2E8" /><rect x="1" y="1" width="1" height="1" fill="#F7F2E8" /></pattern></defs>
      <rect y="84" width="160" height="2" fill="url(#dith)" /><rect y="86" width="160" height="4" fill="#F7F2E8" />
    </svg>
  );
}
