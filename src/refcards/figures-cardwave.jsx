// Extra drawings for the cardwave batch of reference cards (same rules as figures.jsx: our own schematics, from the facts the
// card cites, not to scale). Kept in its own file so merging the three card writers does not collide in figures.jsx.
const T = ({ x, y, children, s = 11, w = 400, a = "middle" }) => <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fill="currentColor">{children}</text>;

export const F2 = {
  // the sodium-potassium pump: two shapes, 3 Na+ out, 2 K+ in
  "na-pump-cycle": ["The sodium pump has two shapes: open to the inside it takes 3 sodium ions, open to the outside it takes 2 potassium ions, and each swing moves 3 out and 2 in.", (
    <>
      <rect x="0" y="62" width="320" height="26" fill="currentColor" fillOpacity=".12" /><T x={20} y={79} a="start" s={9}>cell membrane</T>
      <T x={290} y={30} s={9} a="end">outside the cell</T><T x={290} y={150} s={9} a="end">inside the cell</T>
      <path d="M96 56 L96 94 Q96 104 106 104 L116 104 L116 56 Z" fill="#2f7a5f" fillOpacity=".25" stroke="#2f7a5f" /><T x={106} y={120} s={9} w={700}>shape 1</T><T x={106} y={132} s={8}>open inside</T>
      <path d="M204 56 L204 104 L214 104 Q224 104 224 94 L224 56 Z" fill="#c8402f" fillOpacity=".2" stroke="#c8402f" transform="translate(0 0)" /><T x={214} y={120} s={9} w={700}>shape 2</T><T x={214} y={132} s={8}>open outside</T>
      {[0, 1, 2].map((i) => <g key={"na" + i}><circle cx={120 + i * 14} cy={106 + 24} r="7" fill="#c8402f" /><T x={120 + i * 14} y={109 + 24} s={6.5} w={700}><tspan fill="#fff">Na</tspan></T></g>)}
      {[0, 1].map((i) => <g key={"k" + i}><circle cx={206 + i * 14} cy={22} r="7" fill="#2f7a5f" /><T x={206 + i * 14} y={25} s={7} w={700}><tspan fill="#fff">K</tspan></T></g>)}
      <path d="M150 112 C160 90 170 50 182 38" fill="none" stroke="currentColor" strokeOpacity=".55" strokeDasharray="3 3" /><T x={160} y={78} s={8} a="start">3 Na⁺ out</T>
      <path d="M190 42 C182 70 170 100 160 118" fill="none" stroke="currentColor" strokeOpacity=".55" strokeDasharray="3 3" /><T x={172} y={100} s={8} a="start">2 K⁺ in</T>
    </>
  ), "0 0 320 160"],
  // taurine joins bile acids: a flat steroid ring with a tail, taurine clicked on, then into the gut
  "taurine-bile": ["A bile acid is a flat ring with a short tail; the liver clicks a taurine (or glycine) onto the tail, and the pair, a bile salt, goes into the gut to help absorb fat.", (
    <>
      <g fill="#2f7a5f" fillOpacity=".2" stroke="#2f7a5f">
        <rect x="24" y="50" width="26" height="26" rx="5" /><rect x="50" y="50" width="26" height="26" rx="5" /><rect x="76" y="50" width="26" height="26" rx="5" /><rect x="102" y="38" width="22" height="22" rx="5" />
      </g>
      <T x={63} y={96} s={9} w={700}>bile acid</T><T x={63} y={108} s={8}>flat steroid ring</T>
      <path d="M124 52 L146 60 L160 60" fill="none" stroke="#2f7a5f" strokeWidth="2" />
      <rect x="164" y="48" width="64" height="26" rx="10" fill="#c8402f" fillOpacity=".18" stroke="#c8402f" /><T x={196} y={64} s={9} w={700}>taurine</T>
      <T x={196} y={90} s={8}>amine · 2 carbons · sulfonate</T>
      <path d="M232 62 L262 62 M256 56 L262 62 L256 68" fill="none" stroke="currentColor" strokeOpacity=".6" />
      <T x={286} y={50} s={9} w={700}>bile salt</T>
      <rect x="244" y="122" width="72" height="22" rx="11" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={280} y={137} s={8.5}>into the gut tube</T>
      <path d="M286 70 L286 118 M281 112 L286 118 L291 112" fill="none" stroke="currentColor" strokeOpacity=".6" />
    </>
  ), "0 0 320 160"],
  // riboflavin's ring takes electrons from fuel and hands them on
  "flavin-two-electrons": ["The flavin ring takes one or two electrons from a fuel molecule and hands them to the electron-carrying chain in the mitochondrion.", (
    <>
      <rect x="6" y="58" width="76" height="40" rx="10" fill="#c8402f" fillOpacity=".14" stroke="#c8402f" /><T x={44} y={76} s={9} w={700}>fuel molecule</T><T x={44} y={89} s={8}>e.g. a fatty acid</T>
      <g fill="#d7a21a" fillOpacity=".3" stroke="#a37400"><rect x="116" y="56" width="26" height="26" rx="6" /><rect x="142" y="56" width="26" height="26" rx="6" /><rect x="168" y="56" width="26" height="26" rx="6" /></g>
      <T x={155} y={102} s={9} w={700}>flavin ring</T><T x={155} y={114} s={8}>(inside FAD)</T>
      <circle cx="94" cy="64" r="4" fill="currentColor" /><circle cx="102" cy="76" r="4" fill="currentColor" />
      <path d="M84 78 L112 72 M106 66 L112 72 L105 77" fill="none" stroke="currentColor" strokeOpacity=".6" />
      <rect x="228" y="46" width="86" height="64" rx="14" fill="#2f7a5f" fillOpacity=".12" stroke="#2f7a5f" /><T x={271} y={64} s={8}>mitochondrion</T><T x={271} y={80} s={9} w={700}>electron chain</T><T x={271} y={93} s={8}>complexes I and II</T>
      <path d="M198 70 L224 70 M218 64 L224 70 L218 76" fill="none" stroke="currentColor" strokeOpacity=".6" /><circle cx="208" cy="62" r="4" fill="currentColor" />
      <T x={155} y={140} s={8.5}>FAD takes electrons, then passes them on</T>
    </>
  ), "0 0 320 150"],
  // collagen: three chains, every third bead is glycine, pointing to the middle
  "glycine-collagen-repeat": ["In collagen every third bead of each of the three chains is glycine, the smallest amino acid, and it sits in the middle where the chains meet.", (
    <>
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <line x1="24" y1={34 + r * 40} x2="296" y2={34 + r * 40} stroke="currentColor" strokeOpacity=".25" />
          {Array.from({ length: 12 }, (_, i) => {
            const g = i % 3 === 0;
            return <circle key={i} cx={36 + i * 23} cy={34 + r * 40 + (g ? (r === 0 ? 8 : r === 2 ? -8 : 0) : (r === 0 ? -6 : r === 2 ? 6 : (i % 2 ? -6 : 6)))} r={g ? 6 : 8} fill={g ? "#c8402f" : "#2f7a5f"} fillOpacity={g ? 1 : 0.3} stroke={g ? "none" : "#2f7a5f"} />;
          })}
        </g>
      ))}
      <T x={160} y={134} s={9} w={700}>every third bead = Gly (red)</T><T x={160} y={147} s={8}>the other beads (X, Y) lie outside</T>
    </>
  ), "0 0 320 154"],
  // glycine as a hub
  "glycine-hub": ["Glycine is a starting piece for many things: haem, glutathione, bile salts, creatine and the purine letters of DNA.", (
    <>
      <circle cx="160" cy="80" r="26" fill="#c8402f" /><T x={160} y={85} s={12} w={700}><tspan fill="#fff">Glycine</tspan></T>
      {[["haem", "8 glycines per ring", 160, 18], ["glutathione", "about 1.5 g a day (calculated)", 266, 50], ["bile salts", "over 95% pair with glycine or taurine", 262, 118], ["creatine", "", 58, 118], ["purines", "DNA letters", 52, 50]].map(([a, b, x, y]) => (
        <g key={a}><line x1="160" y1="80" x2={x} y2={y} stroke="currentColor" strokeOpacity=".3" strokeDasharray="3 3" /><rect x={x - 52} y={y - 14} width="104" height="30" rx="10" fill="var(--rc-bg, #fff)" stroke="currentColor" strokeOpacity=".35" /><T x={x} y={b ? y - 1 : y + 5} w={700} s={10}>{a}</T>{b && <T x={x} y={y + 11} s={7}>{b}</T>}</g>
      ))}
    </>
  ), "0 0 320 150"],
  // boron bridges two pectin chains in the plant cell wall
  "boron-rgii-bridge": ["In a plant's cell wall, one boron atom with its oxygens (borate) ties together two pectin chains at their apiose sugar rings, which makes the wall's pores smaller.", (
    <>
      <T x={160} y={14} s={9}>cell wall</T>
      <path d="M12 40 Q50 20 90 40 T140 44" fill="none" stroke="#2f7a5f" strokeWidth="3" /><path d="M308 40 Q270 20 230 40 T180 44" fill="none" stroke="#2f7a5f" strokeWidth="3" />
      <T x={50} y={18} s={8.5} w={700}>RG-II chain</T><T x={270} y={18} s={8.5} w={700}>RG-II chain</T>
      <polygon points="140,44 156,52 150,70 130,70 124,52" fill="#d7a21a" fillOpacity=".3" stroke="#a37400" /><T x={138} y={86} s={8.5}>apiose</T>
      <polygon points="180,44 196,52 190,70 170,70 164,52" fill="#d7a21a" fillOpacity=".3" stroke="#a37400" transform="translate(4 0)" /><T x={184} y={86} s={8.5}>apiose</T>
      <circle cx="160" cy="62" r="11" fill="#c8402f" /><T x={160} y={66} s={10} w={700}><tspan fill="#fff">B</tspan></T>
      <line x1="150" y1="60" x2="142" y2="60" stroke="#c8402f" strokeWidth="2" /><line x1="170" y1="60" x2="178" y2="60" stroke="#c8402f" strokeWidth="2" />
      <T x={160} y={112} s={10} w={700}>borate bridge</T><T x={160} y={126} s={8}>joins one ring to the other through oxygens</T>
    </>
  ), "0 0 320 136"],
  // chloride's three jobs: stomach acid, calming a nerve, swapping with bicarbonate in red blood cells
  "chloride-three-jobs": ["Chloride follows hydrogen into the stomach to make acid, flows into a nerve cell to calm it, and swaps places with bicarbonate in a red blood cell.", (
    <>
      {[["Stomach acid", "H⁺ pumped out,", "Cl⁻ follows: HCl", 54], ["Calming a nerve", "GABA binds a receptor,", "Cl⁻ flows in", 160], ["Red blood cell", "band 3 swaps", "HCO₃⁻ for Cl⁻", 266]].map(([a, b, c, x]) => (
        <g key={a}>
          <rect x={x - 48} y="14" width="96" height="104" rx="14" fill="none" stroke="currentColor" strokeOpacity=".3" />
          <T x={x} y={32} s={9.5} w={700}>{a}</T>
          <circle cx={x} cy="66" r="15" fill="#2f7a5f" /><T x={x} y={70} s={10} w={700}><tspan fill="#fff">Cl⁻</tspan></T>
          <T x={x} y={96} s={8}>{b}</T><T x={x} y={108} s={8}>{c}</T>
        </g>
      ))}
    </>
  ), "0 0 320 130"],
  // arachidonic acid: freed from the membrane, then three enzyme routes
  "aa-cascade": ["Arachidonic acid sits in the cell membrane; an enzyme snips it free, and three enzyme families turn it into prostaglandins and thromboxane (COX), leukotrienes (5-LOX) or EETs (CYP).", (
    <>
      <rect x="4" y="52" width="70" height="30" rx="6" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeOpacity=".4" /><T x={39} y={44} s={8.5}>cell membrane</T>
      <path d="M16 82 q4 12 0 24 M30 82 q4 12 0 24 M44 82 q4 12 0 24 M58 82 q4 12 0 24" fill="none" stroke="#c8402f" strokeWidth="2" /><T x={39} y={120} s={8} w={700}>arachidonic acid tails</T>
      <path d="M78 66 L104 66 M98 61 L104 66 L98 71" fill="none" stroke="currentColor" strokeOpacity=".6" /><T x={91} y={52} s={7.5}>phospholipase</T><T x={91} y={60} s={7.5}>A2 snips</T>
      <circle cx="132" cy="66" r="18" fill="#c8402f" /><T x={132} y={63} s={7.5} w={700}><tspan fill="#fff">free</tspan></T><T x={132} y={73} s={7.5} w={700}><tspan fill="#fff">AA</tspan></T>
      {[["COX", "prostaglandins, thromboxane", 28], ["5-LOX", "leukotrienes", 66], ["CYP", "EETs", 104]].map(([a, b, y]) => (
        <g key={a}><path d={`M150 66 L196 ${y}`} fill="none" stroke="currentColor" strokeOpacity=".5" /><rect x="196" y={y - 13} width="120" height="26" rx="8" fill="var(--rc-bg, #fff)" stroke="currentColor" strokeOpacity=".35" /><T x={256} y={y - 1} s={9.5} w={700}>{a}</T><T x={256} y={y + 9} s={7.5}>{b}</T></g>
      ))}
    </>
  ), "0 0 320 130"],
  // ergothioneine held in the OCTN1 pocket (only residues named in the card's quotes)
  "ergo-octn1-pocket": ["Inside the OCTN1 transporter, ergothioneine's positive end sits near two ring-shaped residues (Y211, F239), its sulfur ring beside F441, and its negative end bonds to R469; sodium enters with it.", (
    <>
      <rect x="0" y="6" width="320" height="22" fill="currentColor" fillOpacity=".1" /><rect x="0" y="132" width="320" height="22" fill="currentColor" fillOpacity=".1" /><T x={300} y={20} s={8} a="end">membrane</T>
      <path d="M70 28 Q60 80 70 132 M250 28 Q260 80 250 132" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="2" /><T x={160} y={20} s={8.5}>OCTN1 pocket</T>
      <rect x="116" y="58" width="88" height="40" rx="14" fill="#2f7a5f" fillOpacity=".18" stroke="#2f7a5f" /><T x={160} y={74} s={9.5} w={700}>ergothioneine</T><T x={160} y={88} s={8}>sulfur ring in the middle</T>
      <T x={92} y={66} s={8.5} w={700}>(+) end</T><T x={72} y={106} s={8}>near Y211, F239</T>
      <T x={160} y={118} s={8}>sulfur ring beside F441</T>
      <T x={232} y={66} s={8.5} w={700}>(−) end</T><line x1="204" y1="84" x2="236" y2="84" stroke="currentColor" strokeDasharray="2 3" /><T x={252} y={90} s={8}>R469</T>
      <circle cx="160" cy="40" r="9" fill="#c8402f" /><T x={160} y={43} s={7.5} w={700}><tspan fill="#fff">Na⁺</tspan></T><path d="M160 50 L160 58 M156 54 L160 58 L164 54" stroke="currentColor" fill="none" />
    </>
  ), "0 0 320 160"],
  // four rungs of evidence, the top one empty
  "ergo-evidence-ladder": ["How much we know: it reacts with damaging molecules in a test tube, and animal knock-outs and cohorts exist, but the top rung, controlled trials in people, is empty in the sources we read.", (
    <>
      {[["Controlled trials in people", "few or none in the sources read", false], ["Observational studies in people", "cohorts", true], ["Animal knock-outs", "worm, fish, mouse", true], ["Test tube", "reacts with hydroxyl radicals", true]].map(([a, b, on], i) => (
        <g key={a}><rect x="40" y={10 + i * 34} width="240" height="28" rx="8" fill={on ? "#2f7a5f" : "none"} fillOpacity={on ? 0.2 : 0} stroke={on ? "#2f7a5f" : "currentColor"} strokeOpacity={on ? 1 : 0.4} strokeDasharray={on ? "" : "4 3"} /><T x={160} y={25 + i * 34} s={10} w={700}>{a}</T><T x={160} y={35 + i * 34} s={7.5}>{b}</T></g>
      ))}
    </>
  ), "0 0 320 150"],
  // cobalt in its ring with 6, 5 or 4 bonds
  "cobalt-bond-states": ["Cobalt sits in a flat ring (corrin) and can hold six, five or four bonds: cob(III) has a group above and below the ring, cob(II) loses the upper one, cob(I) keeps only the four ring nitrogens.", (
    <>
      {[["cob(III)", "6 bonds", 54, true, true], ["cob(II)", "5 bonds", 160, false, true], ["cob(I)", "4 bonds", 266, false, false]].map(([a, b, x, up, low]) => (
        <g key={a}>
          <rect x={x - 34} y="66" width="68" height="8" rx="4" fill="#2f7a5f" fillOpacity=".3" stroke="#2f7a5f" />
          <circle cx={x} cy="70" r="9" fill="#c8402f" /><T x={x} y={73} s={8} w={700}><tspan fill="#fff">Co</tspan></T>
          {up && <><line x1={x} y1="61" x2={x} y2="36" stroke="currentColor" strokeOpacity=".6" /><circle cx={x} cy="30" r="8" fill="none" stroke="currentColor" strokeOpacity=".6" /><T x={x} y={33} s={7.5}>R</T></>}
          {low && <><line x1={x} y1="79" x2={x} y2="104" stroke="currentColor" strokeOpacity=".6" /><circle cx={x} cy="110" r="8" fill="none" stroke="currentColor" strokeOpacity=".6" /><T x={x} y={113} s={6.5}>DMB</T></>}
          <T x={x} y={134} s={10} w={700}>{a}</T><T x={x} y={146} s={8}>{b}</T>
        </g>
      ))}
    </>
  ), "0 0 320 154"],
  // the two human cobalamin enzymes
  "cobalt-two-enzymes": ["Two human enzymes use cobalt's carbon bond: in the cell fluid it passes a methyl group to homocysteine to make methionine; in the mitochondrion its bond to adenosine splits evenly into a radical so methylmalonyl-CoA can become succinyl-CoA.", (
    <>
      <rect x="6" y="10" width="148" height="132" rx="14" fill="none" stroke="currentColor" strokeOpacity=".3" /><rect x="166" y="10" width="148" height="132" rx="14" fill="none" stroke="currentColor" strokeOpacity=".3" />
      <T x={80} y={28} s={9} w={700}>cell fluid</T><T x={80} y={40} s={8}>methionine synthase</T>
      <T x={80} y={62} s={8.5}>5-methyl-folate</T><path d="M80 66 L80 82 M76 78 L80 82 L84 78" stroke="currentColor" fill="none" /><circle cx="80" cy="94" r="11" fill="#c8402f" /><T x={80} y={97} s={8} w={700}><tspan fill="#fff">Co</tspan></T><T x={80} y={120} s={8.5}>→ homocysteine → methionine</T>
      <T x={240} y={28} s={9} w={700}>mitochondrion</T><T x={240} y={40} s={8}>methylmalonyl-CoA mutase</T>
      <circle cx="212" cy="82" r="11" fill="#c8402f" /><T x={212} y={85} s={8} w={700}><tspan fill="#fff">Co</tspan></T><line x1="223" y1="82" x2="262" y2="82" stroke="#d7a21a" strokeWidth="3" strokeDasharray="4 3" /><T x={274} y={85} s={8}>adenosine</T><T x={240} y={66} s={8}>Co–C bond splits evenly</T>
      <T x={240} y={120} s={8.5}>methylmalonyl-CoA → succinyl-CoA</T>
    </>
  ), "0 0 320 150"],
  // two ways to build the corrin ring: cobalt goes in late or early
  "cobalt-early-late": ["Microbes build the cobalt ring two ways: with oxygen the ring is shrunk first and cobalt goes in late; without oxygen cobalt goes in early and the ring shrinks after.", (
    <>
      {[["With oxygen", "ring contracts first (oxygen and CobG)", "cobalt goes in LATE", 40], ["Without oxygen", "cobalt goes in first", "ring contracts after", 100]].map(([a, b, c, y], i) => (
        <g key={a}>
          <T x={8} y={y - 10} a="start" s={9} w={700}>{a}</T>
          <rect x="8" y={y - 2} width="74" height="26" rx="8" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={45} y={y + 15} s={8}>precorrin-2</T>
          <path d={`M84 ${y + 11} L124 ${y + 11}`} stroke="currentColor" strokeOpacity=".5" />
          <rect x="126" y={y - 2} width="84" height="26" rx="8" fill={i === 0 ? "none" : "#c8402f"} fillOpacity=".25" stroke={i === 0 ? "currentColor" : "#c8402f"} strokeOpacity=".5" /><T x={168} y={y + 15} s={8}>{i === 0 ? "ring contracts" : "cobalt in"}</T>
          <path d={`M212 ${y + 11} L238 ${y + 11}`} stroke="currentColor" strokeOpacity=".5" />
          <rect x="240" y={y - 2} width="72" height="26" rx="8" fill={i === 0 ? "#c8402f" : "none"} fillOpacity=".25" stroke={i === 0 ? "#c8402f" : "currentColor"} strokeOpacity=".5" /><T x={276} y={y + 15} s={8}>{i === 0 ? "cobalt in" : "ring contracts"}</T>
          <T x={160} y={y + 38} s={7.5}>{b}</T>
        </g>
      ))}
    </>
  ), "0 0 320 150"],
  // skin: an enzyme moves linoleate onto a ceramide to make an acylceramide
  "la-acylceramide": ["In the outer skin layer the enzyme PNPLA1 moves a linoleate from a fat (triglyceride) onto a ceramide's long chain, making an acylceramide that only the epidermis has.", (
    <>
      <rect x="6" y="12" width="104" height="34" rx="8" fill="#d7a21a" fillOpacity=".2" stroke="#a37400" /><T x={58} y={27} s={9} w={700}>triglyceride</T><T x={58} y={39} s={8}>carries linoleate (18:2)</T>
      <path d="M110 30 L150 30 L150 66" fill="none" stroke="currentColor" strokeOpacity=".5" /><T x={176} y={22} s={9} w={700}>PNPLA1</T><T x={176} y={34} s={8}>moves the linoleate</T>
      <rect x="6" y="92" width="110" height="34" rx="8" fill="#2f7a5f" fillOpacity=".2" stroke="#2f7a5f" /><T x={61} y={107} s={9} w={700}>ceramide</T><T x={61} y={119} s={8}>long ω-hydroxy chain</T>
      <path d="M116 108 L150 108 L150 70" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <circle cx="150" cy="68" r="5" fill="#c8402f" />
      <path d="M156 68 L200 68 M194 63 L200 68 L194 73" fill="none" stroke="currentColor" strokeOpacity=".6" />
      <rect x="206" y="48" width="108" height="40" rx="8" fill="#c8402f" fillOpacity=".15" stroke="#c8402f" /><T x={260} y={65} s={9.5} w={700}>acylceramide</T><T x={260} y={78} s={8}>found only in the epidermis</T>
    </>
  ), "0 0 320 136"],
  // linoleic acid to arachidonic acid, step by step
  "la-to-ara-chain": ["Linoleic acid (LA) is turned step by step into arachidonic acid (ARA): a desaturase (the slow, rate-limiting step), an elongation, another desaturase, and then ARA feeds the eicosanoids.", (
    <>
      {[["LA", "18:2 n-6", 6], ["GLA", "", 66], ["DGLA", "20:3 n-6", 126], ["ARA", "20:4 n-6", 186]].map(([a, b, x]) => (
        <g key={a}><rect x={x} y="40" width="50" height="34" rx="9" fill={a === "ARA" ? "#c8402f" : "#2f7a5f"} fillOpacity=".2" stroke={a === "ARA" ? "#c8402f" : "#2f7a5f"} /><T x={x + 25} y={a === "GLA" ? 61 : 55} s={11} w={700}>{a}</T>{b && <T x={x + 25} y={67} s={7.5}>{b}</T>}</g>
      ))}
      {[[56, "Δ6 desaturase", "rate-limiting"], [116, "elongation", ""], [176, "Δ5 desaturase", ""]].map(([x, a, b]) => (
        <g key={a}><path d={`M${x} 57 L${x + 10} 57 M${x + 5} 53 L${x + 10} 57 L${x + 5} 61`} stroke="currentColor" fill="none" /><T x={x + 5} y={36} s={7} w={b ? 700 : 400}>{a}</T>{b && <T x={x + 5} y={28} s={7} w={700}>{b}</T>}</g>
      ))}
      <path d="M236 57 L252 57" stroke="currentColor" /><rect x="254" y="36" width="62" height="42" rx="9" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={285} y={52} s={8} w={700}>eicosanoids</T><T x={285} y={63} s={7}>leukotrienes,</T><T x={285} y={72} s={7}>prostaglandins…</T>
    </>
  ), "0 0 320 100"],
  // nitrate's loop through spit and tongue bacteria
  "nitrate-enterosalivary-loop": ["Nitrate from leafy food enters the blood, the salivary glands pull it into spit (about ten times more than in blood), bacteria turn it into nitrite, and swallowed nitrite becomes nitric oxide, which widens blood vessels.", (
    <>
      {[["Leaf or beet", "on the plate", 8, 12], ["Gut → blood", "nitrate absorbed", 112, 12], ["Salivary gland", "spit ≈10× blood", 216, 12], ["Bacteria", "nitrate → nitrite", 216, 70], ["Stomach, blood", "nitrite → nitric oxide", 112, 70], ["Vessel widens", "", 8, 70]].map(([a, b, x, y]) => (
        <g key={a}><rect x={x} y={y} width="96" height="40" rx="10" fill={a === "Vessel widens" ? "#c8402f" : "#2f7a5f"} fillOpacity=".15" stroke={a === "Vessel widens" ? "#c8402f" : "#2f7a5f"} /><T x={x + 48} y={y + 17} s={9.5} w={700}>{a}</T>{b && <T x={x + 48} y={y + 30} s={7.5}>{b}</T>}</g>
      ))}
      <path d="M104 32 L110 32 M208 32 L214 32 M264 54 L264 68 M214 90 L208 90 M110 90 L104 90" stroke="currentColor" strokeOpacity=".6" fill="none" />
    </>
  ), "0 0 320 124"],
  // the barrel: protein is built only up to the shortest plank
  "lysine-shortest-plank": ["Your body can build protein only up to the shortest plank in the barrel. In cereals lysine is that plank; pulses have plenty of it, so eaten together the barrel fills higher.", (
    <>
      {[["Cereals", 8, [40, 22, 40, 40], 0], ["Pulses", 112, [40, 40, 24, 40], 2], ["Eaten together", 216, [40, 40, 40, 40], 1]].map(([a, x, hs, k]) => (
        <g key={a}>
          {hs.map((h, i) => <rect key={i} x={x + i * 24} y={96 - h * 1.5} width="20" height={h * 1.5} fill={(a === "Cereals" && i === 1) ? "#c8402f" : "#2f7a5f"} fillOpacity={(a === "Cereals" && i === 1) ? 0.7 : 0.3} stroke="currentColor" strokeOpacity=".4" />)}
          <rect x={x} y={96 - (a === "Cereals" ? 22 : a === "Pulses" ? 24 : 40) * 1.5} width="96" height={(a === "Cereals" ? 22 : a === "Pulses" ? 24 : 40) * 1.5} fill="#3a7ab5" fillOpacity=".25" />
          <T x={x + 48} y={112} s={9.5} w={700}>{a}</T>
        </g>
      ))}
      <T x={160} y={128} s={8}>planks = essential amino acids · red = lysine · blue = protein the body can build</T>
      <path d="M108 70 L112 70 M208 70 L214 70" stroke="currentColor" />
    </>
  ), "0 0 320 136"],
  // lysine's three jobs
  "lysine-three-jobs": ["Lysine's side-chain tip does three jobs: it is turned into a rivet that cross-links collagen, it is the starting point for carnitine, and on a histone its positive charge is cancelled by an acetyl tag.", (
    <>
      {[["Collagen", "lysyl oxidase turns the", "tip into a rivet", 54], ["Carnitine", "methylated lysine → free", "trimethyllysine → carnitine", 160], ["Histone tag", "acetyl tag arrives:", "the + charge goes", 266]].map(([a, b, c, x]) => (
        <g key={a}>
          <rect x={x - 48} y="8" width="96" height="112" rx="12" fill="none" stroke="currentColor" strokeOpacity=".3" />
          <T x={x} y={26} s={9.5} w={700}>{a}</T>
          <path d={`M${x - 24} 66 L${x - 8} 56 L${x + 8} 66 L${x + 24} 56`} fill="none" stroke="#2f7a5f" strokeWidth="2" /><circle cx={x + 24} cy="56" r="6" fill="#a98bd0" />
          {a === "Histone tag" && <T x={x + 24} y={44} s={10} w={700}>+</T>}
          <T x={x} y={96} s={7.5}>{b}</T><T x={x} y={107} s={7.5}>{c}</T>
        </g>
      ))}
    </>
  ), "0 0 320 128"],
  // PQQ held in a six-bladed propeller enzyme (schematic)
  "pqq-propeller": ["A schematic of the propeller-shaped enzyme fold that holds PQQ: blades around a central channel (the number varies between enzymes), PQQ in the middle with a calcium ion touching it, and two arginine side chains (Arg273, Arg621) reaching in to its carboxyl groups.", (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M160 78 Q196 38 160 16 Q214 34 178 82 Z" transform={`rotate(${i * 60} 160 78)`} fill="#2f7a5f" fillOpacity=".22" stroke="#2f7a5f" />)}
      <g fill="#d7a21a" fillOpacity=".4" stroke="#a37400"><rect x="148" y="70" width="12" height="12" rx="2" /><rect x="160" y="70" width="12" height="12" rx="2" /><rect x="172" y="70" width="12" height="12" rx="2" /></g>
      <T x={166} y={66} s={8} w={700}>PQQ</T>
      <circle cx="160" cy="92" r="5" fill="#c8402f" /><T x={160} y={106} s={8} w={700}>Ca²⁺</T>
      <path d="M60 60 L146 74" stroke="currentColor" strokeDasharray="2 3" /><T x={58} y={52} s={8.5} w={700} a="start">Arg273</T>
      <path d="M262 60 L184 74" stroke="currentColor" strokeDasharray="2 3" /><T x={262} y={52} s={8.5} w={700} a="end">Arg621</T>
      <T x={160} y={148} s={8}>blades around a central channel</T>
    </>
  ), "0 0 320 156"],
  // PQQ taking electrons from NADH, then handing them on
  "pqq-ldh-cycle": ["Simplified: NADH hands two electrons to PQQ (making NAD⁺), PQQ hands them on to oxygen or radicals and is reset, and the NAD⁺ it frees lets the lactate-to-pyruvate step run.", (
    <>
      <rect x="8" y="14" width="76" height="32" rx="9" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={46} y={34} s={10} w={700}>NADH</T>
      <path d="M86 30 L128 30 M122 25 L128 30 L122 35" fill="none" stroke="currentColor" /><T x={107} y={22} s={7.5}>2 electrons</T>
      <rect x="130" y="14" width="64" height="32" rx="9" fill="#d7a21a" fillOpacity=".25" stroke="#a37400" /><T x={162} y={34} s={10} w={700}>PQQ</T>
      <path d="M196 30 L240 30 M234 25 L240 30 L234 35" fill="none" stroke="currentColor" /><T x={218} y={22} s={7.5}>passed on</T>
      <rect x="242" y="14" width="70" height="32" rx="9" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={277} y={28} s={8.5} w={700}>oxygen or</T><T x={277} y={39} s={8.5} w={700}>radicals</T>
      <path d="M46 48 L46 82 M41 76 L46 82 L51 76" fill="none" stroke="currentColor" /><rect x="8" y="84" width="76" height="30" rx="9" fill="#2f7a5f" fillOpacity=".2" stroke="#2f7a5f" /><T x={46} y={103} s={10} w={700}>NAD⁺</T>
      <path d="M86 99 L128 99 M122 94 L128 99 L122 104" fill="none" stroke="currentColor" /><rect x="130" y="84" width="130" height="30" rx="9" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={195} y={103} s={9}>lactate → pyruvate (LDH)</T>
      <T x={160} y={134} s={8}>simplified</T>
    </>
  ), "0 0 320 142"],
  // EPA and arachidonic acid share the same two enzyme routes but make different products
  "epa-vs-ara": ["Both fats are released from the membrane by phospholipase A2 and go through the same two enzyme boxes (COX, LOX), but arachidonic acid (omega-6, 20:4) gives the 2- and 4-series products while EPA (omega-3, 20:5) gives the 3- and 5-series.", (
    <>
      <rect x="2" y="14" width="46" height="100" rx="8" fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeOpacity=".4" /><T x={25} y={64} s={8} w={700}>membrane</T><T x={25} y={76} s={7}>PLA2 frees</T>
      {[["Arachidonic acid", "omega-6, 20:4", "2-series: thromboxane A2", "4-series: leukotriene B4", 8, "#c8402f"], ["EPA", "omega-3, 20:5", "3-series: thromboxane A3", "5-series leukotrienes", 68, "#2f7a5f"]].map(([a, b, c, d, y, col]) => (
        <g key={a}>
          <path d={`M48 ${y + 30} L62 ${y + 30}`} stroke="currentColor" strokeOpacity=".5" />
          <rect x="62" y={y + 14} width="78" height="32" rx="8" fill={col} fillOpacity=".15" stroke={col} /><T x={101} y={y + 28} s={8.5} w={700}>{a}</T><T x={101} y={y + 39} s={7}>{b}</T>
          <path d={`M142 ${y + 30} L156 ${y + 30}`} stroke="currentColor" strokeOpacity=".5" /><rect x="156" y={y + 6} width="34" height="48" rx="6" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={173} y={y + 26} s={8} w={700}>COX</T><T x={173} y={y + 42} s={8} w={700}>LOX</T>
          <path d={`M192 ${y + 22} L204 ${y + 22} M192 ${y + 38} L204 ${y + 38}`} stroke="currentColor" strokeOpacity=".5" />
          <T x={208} y={y + 25} s={7.5} a="start">{c}</T><T x={208} y={y + 41} s={7.5} a="start">{d}</T>
        </g>
      ))}
    </>
  ), "0 0 320 126"],
  // tryptophan's three roads
  "trp-three-roads": ["Tryptophan has three roads: into proteins; down the kynurenine road (about 90% of its breakdown), which leads on to NAD and niacin; and a thin road (about 3% of dietary tryptophan) to serotonin, then melatonin in the dark.", (
    <>
      <circle cx="40" cy="70" r="28" fill="#2f7a5f" fillOpacity=".2" stroke="#2f7a5f" /><T x={40} y={74} s={10} w={700}>Trp</T>
      <path d="M68 58 L150 24" stroke="currentColor" strokeWidth="2" /><rect x="152" y="10" width="160" height="28" rx="8" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={232} y={28} s={9.5} w={700}>into proteins</T>
      <path d="M68 70 L150 70" stroke="#c8402f" strokeWidth="6" /><rect x="152" y="50" width="160" height="40" rx="8" fill="#c8402f" fillOpacity=".12" stroke="#c8402f" /><T x={232} y={66} s={9.5} w={700}>kynurenine road · about 90%</T><T x={232} y={80} s={8}>on to NAD and niacin (60 mg : 1 mg)</T>
      <path d="M68 82 L150 116" stroke="currentColor" strokeWidth="1" /><rect x="152" y="102" width="160" height="40" rx="8" fill="none" stroke="currentColor" strokeOpacity=".4" /><T x={232} y={118} s={9.5} w={700}>serotonin road · about 3%</T><T x={232} y={132} s={8}>then melatonin in the dark</T>
    </>
  ), "0 0 320 150"],
  // AUG: the start signal and methionine
  "methionine-start": ["A ribosome reads messenger RNA and begins at the three letters A-U-G; the transfer RNA that pairs with them carries methionine, so protein-making starts with methionine.", (
    <>
      <path d="M10 96 L310 96" stroke="currentColor" strokeWidth="2" strokeOpacity=".5" /><T x={14} y={112} s={8} a="start">messenger RNA</T>
      {["A", "U", "G"].map((l, i) => <g key={l}><rect x={120 + i * 26} y="86" width="22" height="20" rx="4" fill="#c8402f" fillOpacity=".25" stroke="#c8402f" /><T x={131 + i * 26} y={100} s={11} w={700}>{l}</T></g>)}
      <ellipse cx="160" cy="62" rx="62" ry="22" fill="#2f7a5f" fillOpacity=".15" stroke="#2f7a5f" /><ellipse cx="160" cy="40" rx="44" ry="16" fill="#2f7a5f" fillOpacity=".25" stroke="#2f7a5f" /><T x={160} y={16} s={8.5}>ribosome</T>
      {["U", "A", "C"].map((l, i) => <T key={l} x={131 + i * 26} y={78} s={9} w={700}>{l}</T>)}
      <circle cx="158" cy="64" r="11" fill="#d7a21a" /><T x={158} y={68} s={9} w={700}>Met</T>
      <T x={160} y={134} s={9.5} w={700}>AUG = start signal = methionine</T>
    </>
  ), "0 0 320 142"],
  // the methionine cycle
  "methionine-cycle": ["Methionine becomes SAM (the cell's methyl donor), passes its methyl group on, and ends as homocysteine; from there it is rebuilt into methionine (B12 and folate, or betaine) or sent on towards cysteine (vitamin B6).", (
    <>
      {[["Methionine", 8, 20], ["SAM", 116, 20], ["AdoHcy", 224, 20], ["Homocysteine", 224, 92], ["Cystathionine", 108, 126]].map(([a, x, y]) => (
        <g key={a}><rect x={x} y={y} width={a.length > 12 ? 112 : 88} height="28" rx="8" fill={a === "Methionine" ? "#2f7a5f" : "none"} fillOpacity=".2" stroke={a === "Methionine" ? "#2f7a5f" : "currentColor"} strokeOpacity={a === "Methionine" ? 1 : 0.45} /><T x={x + (a.length > 12 ? 56 : 44)} y={y + 18} s={a.length > 12 ? 8 : 9.5} w={700}>{a}</T></g>
      ))}
      <path d="M98 34 L114 34 M110 30 L114 34 L110 38" stroke="currentColor" fill="none" /><T x={106} y={14} s={7}>MAT + ATP</T>
      <path d="M206 34 L222 34 M218 30 L222 34 L218 38" stroke="currentColor" fill="none" /><T x={214} y={14} s={7}>CH₃ leaves</T>
      <path d="M268 50 L268 90 M264 84 L268 90 L272 84" stroke="currentColor" fill="none" /><T x={298} y={72} s={7} a="end">AHCY</T>
      <path d="M224 106 Q130 120 52 50 M56 58 L52 50 L60 52" stroke="#2f7a5f" strokeWidth="1.5" fill="none" /><T x={96} y={92} s={7.5} w={700} a="end">B12 + folate, or betaine</T>
      <path d="M232 122 L232 140 L198 140 M204 136 L198 140 L204 144" stroke="#c8402f" fill="none" /><T x={316} y={152} s={7.5} w={700} a="end">vitamin B6 (CBS) → cysteine</T>
      </>
  ), "0 0 320 160"],
  // vanadate in the pocket of a phosphatase, with measured distances
  "vanadate-in-ptp": ["Cut-away of an enzyme pocket (PDB 3QCD): vanadate (V with four oxygens) sits in the middle, and the distances to the pocket's amino acids were measured from the deposited coordinates.", (
    <>
      <path d="M20 30 Q160 -4 300 30 L300 140 L20 140 Z" fill="currentColor" fillOpacity=".06" stroke="currentColor" strokeOpacity=".3" />
      <circle cx="160" cy="84" r="16" fill="#c8402f" /><T x={160} y={88} s={11} w={700}><tspan fill="#fff">V</tspan></T>
      {[[160, 56, "O"], [188, 94, "O"], [132, 94, "O"], [160, 112, "O"]].map(([x, y, l], i) => <g key={i}><line x1="160" y1="84" x2={x} y2={y} stroke="#c8402f" /><circle cx={x} cy={y} r="6" fill="#c8402f" fillOpacity=".5" /></g>)}
      <line x1="146" y1="72" x2="70" y2="44" stroke="currentColor" strokeDasharray="3 3" /><T x={70} y={38} s={8.5} w={700}>Cys S–V 2.78 Å</T>
      <line x1="134" y1="96" x2="64" y2="112" stroke="currentColor" strokeDasharray="3 3" /><T x={64} y={126} s={8.5} w={700}>Ser N–O 2.62 Å</T>
      <line x1="190" y1="96" x2="256" y2="112" stroke="currentColor" strokeDasharray="3 3" /><T x={256} y={126} s={8.5} w={700}>Arg N–O 2.84 Å</T>
      <line x1="176" y1="62" x2="250" y2="44" stroke="currentColor" strokeDasharray="3 3" /><T x={250} y={38} s={8.5} w={700}>Gln NE2–O 2.85 Å</T>
    </>
  ), "0 0 320 146"],
  // vanadium in two other enzymes
  "vanadium-enzymes": ["Vanadium sits in two other enzymes: in nitrogenase's iron-sulphur cluster (held by sulphides, a histidine and homocitrate oxygens) and as vanadate in a haloperoxidase pocket held by a histidine.", (
    <>
      <rect x="6" y="8" width="150" height="124" rx="12" fill="none" stroke="currentColor" strokeOpacity=".3" /><rect x="164" y="8" width="150" height="124" rx="12" fill="none" stroke="currentColor" strokeOpacity=".3" />
      <T x={81} y={24} s={9} w={700}>nitrogenase M-cluster</T><T x={239} y={24} s={9} w={700}>haloperoxidase pocket</T>
      {[[60, 70], [90, 56], [110, 84], [74, 96], [102, 106]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#d7a21a" fillOpacity=".5" stroke="#a37400" />)}
      <circle cx="86" cy="80" r="11" fill="#c8402f" /><T x={86} y={84} s={9} w={700}><tspan fill="#fff">V</tspan></T>
      <T x={81} y={122} s={7.5}>Fe₇VS₉: V ties to 3 sulphides,</T><T x={81} y={131} s={7.5}>1 histidine N, 2 homocitrate O</T>
      <circle cx="239" cy="70" r="12" fill="#c8402f" /><T x={239} y={74} s={9} w={700}><tspan fill="#fff">V</tspan></T>
      <line x1="251" y1="70" x2="286" y2="54" stroke="currentColor" strokeDasharray="3 3" /><T x={282} y={48} s={8} a="end">histidine N</T><T x={270} y={82} s={8}>2.11 Å</T>
      <T x={239} y={122} s={7.5}>vanadate held by a histidine</T>
    </>
  ), "0 0 320 140"],
  // the vitamin K cycle: carboxylase on top, recycling below, warfarin blocks the recycling enzyme
  "vitamin-k-cycle": ["Vitamin K works in a loop: reduced vitamin K helps turn glutamate in a protein into Gla (carboxylase), becomes an epoxide, and is recycled by VKORC1 through a quinone back to the reduced form; warfarin blocks VKORC1.", (
    <>
      <rect x="0" y="130" width="320" height="22" fill="currentColor" fillOpacity=".1" /><T x={310} y={149} s={7.5} a="end">endoplasmic reticulum membrane</T>
      <rect x="20" y="30" width="96" height="30" rx="9" fill="#2f7a5f" fillOpacity=".2" stroke="#2f7a5f" /><T x={68} y={49} s={9} w={700}>reduced vitamin K</T>
      <rect x="204" y="30" width="96" height="30" rx="9" fill="#c8402f" fillOpacity=".15" stroke="#c8402f" /><T x={252} y={49} s={9} w={700}>K epoxide</T>
      <rect x="112" y="92" width="96" height="30" rx="9" fill="none" stroke="currentColor" strokeOpacity=".5" /><T x={160} y={111} s={9} w={700}>quinone</T>
      <path d="M118 40 L200 40 M194 35 L200 40 L194 45" stroke="currentColor" fill="none" /><T x={160} y={22} s={8} w={700}>carboxylase: Glu → Gla (needs O₂, CO₂)</T>
      <path d="M252 62 L212 96 M216 88 L212 96 L222 94" stroke="currentColor" fill="none" /><path d="M110 98 L68 64 M72 72 L68 64 L78 66" stroke="currentColor" fill="none" />
      <T x={262} y={84} s={8} w={700} a="start">VKORC1</T><T x={14} y={84} s={8} w={700} a="start">VKORC1</T>
      <T x={160} y={128} s={7.5}>cysteine thiols supply the electrons</T>
      <path d="M232 72 L248 84 M248 72 L232 84" stroke="#c8402f" strokeWidth="3" /><T x={282} y={96} s={8} w={700} fill="#c8402f">warfarin blocks</T>
    </>
  ), "0 0 320 152"],
  // fluorapatite vs hydroxyapatite: a smaller ion with the same charge
  "fluoride-apatite-swap": ["A schematic, not to scale: in the tooth mineral, fluoride (F⁻) is smaller than hydroxide (OH⁻) and has the same charge, so the neighbouring ions sit closer and pull harder.", (
    <>
      {[["Hydroxyapatite", "OH⁻ (larger)", 8, 11, "#c8402f"], ["Fluorapatite", "F⁻ (smaller)", 168, 7, "#6fae8c"]].map(([a, b, x, r, col], i) => (
        <g key={a}>
          <rect x={x} y="10" width="144" height="100" rx="10" fill="none" stroke="currentColor" strokeOpacity=".3" />
          <T x={x + 72} y={28} s={9.5} w={700}>{a}</T>
          {[0, 1, 2].map((j) => <circle key={"ca" + j} cx={x + (i ? 40 : 34)} cy={52 + j * 20} r="6" fill="#2f7a5f" />)}
          {[0, 1, 2].map((j) => <circle key={"ca2" + j} cx={x + (i ? 104 : 110)} cy={52 + j * 20} r="6" fill="#2f7a5f" />)}
          {[0, 1, 2].map((j) => <circle key={"x" + j} cx={x + 72} cy={52 + j * 20} r={r} fill={col} fillOpacity=".8" />)}
          <T x={x + 72} y={104} s={8}>{b}</T>
        </g>
      ))}
      <T x={160} y={128} s={8}>closer ions pull harder, so more must change before it dissolves</T>
    </>
  ), "0 0 320 136"],
  // a ruler of fluoride in drinking water (mg per litre), numbers as quoted in the cited sources
  "fluoride-water-ruler": ["Fluoride in drinking water, mg per litre: the argument is about which of these marks matters, and for whom. Marks are as stated in the cited sources.", (
    <>
      <line x1="14" y1="80" x2="306" y2="80" stroke="currentColor" strokeOpacity=".6" strokeWidth="2" />
      <rect x={14 + 0.7 * 22.4} y="74" width={0.3 * 22.4 + 2} height="12" fill="#3a7ab5" fillOpacity=".4" />
      {[[0, "0"], [4, "4"], [8, "8"], [12, "12"]].map(([v, l]) => <g key={l}><line x1={14 + v * 22.4} y1="76" x2={14 + v * 22.4} y2="84" stroke="currentColor" /><T x={14 + v * 22.4} y={98} s={8}>{l}</T></g>)}
      {[[0.7, "0.7 US recommended", 56, 16], [1.5, "1.5 WHO guideline", 40, 62], [2.0, "2.0 EPA limit", 22, 100], [4.0, "4.0 EPA enforceable", 56, 134], [8, "8: skeletal fluorosis described above", 40, 194], [12.6, "12.6 a Tanzanian borehole", 22, 262]].map(([v, l, h, x]) => (
        <g key={l}><line x1={14 + v * 22.4} y1="80" x2={14 + v * 22.4} y2={80 - h + 6} stroke="currentColor" strokeOpacity=".4" /><T x={Math.min(Math.max(x, 56), 262)} y={80 - h} s={7.5} w={700}>{l}</T></g>
      ))}
      <T x={160} y={116} s={8}>mg of fluoride per litre of water (ppm) · band 0.7–1.0: community fluoridation range</T>
    </>
  ), "0 0 320 128"],
};
