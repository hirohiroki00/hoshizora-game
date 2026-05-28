// ===== こどものほしぞら探検ゲーム - データ =====

const PLANETS = [
  {
    id: "mercury", name: "水星", nameEn: "Mercury", emoji: "⚫",
    planetColor: "#c9b9a5", bgColor: "hsl(30,20%,55%)",
    distanceAU: 0.387, orbitalPeriod: 0.241, sizeMultiplier: 0.38,
    fact: "たいように一番近い星！\nとても熱くて、とても寒いよ。",
    funFact: "1日が地球の176日分もあるよ！",
    description: "たいようのすぐそばにある、一番小さな惑星"
  },
  {
    id: "venus", name: "金星", nameEn: "Venus", emoji: "🟡",
    planetColor: "#e8d888", bgColor: "hsl(50,70%,60%)",
    distanceAU: 0.723, orbitalPeriod: 0.615, sizeMultiplier: 0.95,
    fact: "夜空で一番明るく輝く星！\n「よいの明星」とも呼ばれるよ。",
    funFact: "表面はとっても熱くて460度もあるよ！",
    description: "夜空でいちばんきらきらかがやく惑星"
  },
  {
    id: "earth", name: "地球", nameEn: "Earth", emoji: "🌍",
    planetColor: "#4488ff", bgColor: "hsl(210,80%,50%)",
    distanceAU: 1.0, orbitalPeriod: 1.0, sizeMultiplier: 1.0,
    fact: "わたしたちが住んでいる星！\n水があって、生き物がいるよ。",
    funFact: "宇宙から見ると青くて美しく見えるよ！",
    description: "わたしたちが住んでいる、みどりと青の惑星"
  },
  {
    id: "mars", name: "火星", nameEn: "Mars", emoji: "🔴",
    planetColor: "#cc4422", bgColor: "hsl(10,70%,45%)",
    distanceAU: 1.524, orbitalPeriod: 1.881, sizeMultiplier: 0.53,
    fact: "赤くて錆びた土でおおわれた星！\n「赤い惑星」とも呼ばれるよ。",
    funFact: "太陽系で一番高い山「オリンポス山」があるよ！",
    description: "赤くてさびしい、あかい惑星"
  },
  {
    id: "jupiter", name: "木星", nameEn: "Jupiter", emoji: "🟠",
    planetColor: "#c8904a", bgColor: "hsl(30,60%,55%)",
    distanceAU: 5.203, orbitalPeriod: 11.86, sizeMultiplier: 2.4,
    fact: "太陽系で一番大きい星！\n地球が1300個も入るよ。",
    funFact: "大きな赤い渦巻き「大赤斑」があるよ！",
    description: "たいようけいで一番おおきい、しましまの惑星"
  },
  {
    id: "saturn", name: "土星", nameEn: "Saturn", emoji: "🪐",
    planetColor: "#d4b870", bgColor: "hsl(45,60%,60%)",
    distanceAU: 9.537, orbitalPeriod: 29.46, sizeMultiplier: 2.0, rings: true,
    fact: "きれいな輪っかを持つ星！\n輪っかは氷と岩でできているよ。",
    funFact: "水に浮かぶほど軽い惑星なんだよ！",
    description: "きれいなわっかを持つ、とくべつな惑星"
  },
  {
    id: "uranus", name: "天王星", nameEn: "Uranus", emoji: "🔵",
    planetColor: "#80d0e0", bgColor: "hsl(185,60%,65%)",
    distanceAU: 19.19, orbitalPeriod: 84.01, sizeMultiplier: 1.6,
    fact: "横に傾いて回っている星！\n水色でとてもきれいだよ。",
    funFact: "横倒しになって太陽のまわりを回っているよ！",
    description: "みずいろで、よこむきに回る不思議な惑星"
  },
  {
    id: "neptune", name: "海王星", nameEn: "Neptune", emoji: "🌀",
    planetColor: "#4455cc", bgColor: "hsl(230,70%,45%)",
    distanceAU: 30.07, orbitalPeriod: 164.8, sizeMultiplier: 1.5,
    fact: "太陽から一番遠い星！\n青くて嵐がとても激しいよ。",
    funFact: "風の速さは時速2100kmもあるよ！",
    description: "たいようから一番遠い、深い青の惑星"
  }
];

const STARS = [
  {
    id: "sun", name: "太陽", nameEn: "Sun", emoji: "☀️",
    color: "#ffdd00", bgColor: "hsl(50,100%,55%)",
    fact: "地球に光と熱をくれる大切な星！\nとても大きくて熱いよ。",
    funFact: "地球から光が届くまで約8分かかるよ！",
    description: "わたしたちの生きるちからをくれる、おほしさまの王様"
  },
  {
    id: "moon", name: "月", nameEn: "Moon", emoji: "🌕",
    color: "#e8e8c0", bgColor: "hsl(60,20%,70%)",
    fact: "夜空に輝く大きな月！\n地球のまわりをぐるぐる回っているよ。",
    funFact: "人間が歩いたことがある唯一の星だよ！",
    description: "よるのそらにかがやく、地球のともだち"
  },
  {
    id: "sirius", name: "シリウス", nameEn: "Sirius", emoji: "✨",
    color: "#aad4ff", bgColor: "hsl(210,80%,65%)",
    fact: "夜空で一番明るくかがやく星！\n冬の空で見つけられるよ。",
    funFact: "太陽の2倍の大きさがあるよ！",
    description: "よるのそらでいちばんかがやく、青白い星"
  },
  {
    id: "vega", name: "ベガ", nameEn: "Vega", emoji: "⭐",
    color: "#c8d8ff", bgColor: "hsl(220,70%,70%)",
    fact: "七夕の「おりひめ星」！\n夏の空で明るく輝くよ。",
    funFact: "「こと座」の中でいちばん明るい星だよ！",
    description: "たなばたのおりひめが住む、なつのおほしさま"
  },
  {
    id: "altair", name: "アルタイル", nameEn: "Altair", emoji: "💫",
    color: "#ffffd0", bgColor: "hsl(60,80%,75%)",
    fact: "七夕の「ひこ星」！\nベガと向かい合ってかがやいているよ。",
    funFact: "すごい速さで自転していてほとんど球じゃないよ！",
    description: "たなばたのひこぼしが住む、夏のおほしさま"
  },
  {
    id: "antares", name: "アンタレス", nameEn: "Antares", emoji: "🌟",
    color: "#ff7744", bgColor: "hsl(20,80%,55%)",
    fact: "さそり座の心臓にある赤い星！\nとても大きな星だよ。",
    funFact: "太陽の700倍も大きな、超巨大な赤い星だよ！",
    description: "さそり座のど真ん中でかがやく、赤い大きな星"
  },
  {
    id: "spica", name: "スピカ", nameEn: "Spica", emoji: "💙",
    color: "#9999ff", bgColor: "hsl(240,70%,65%)",
    fact: "春の空に輝く青白い星！\nおとめ座の中で一番明るいよ。",
    funFact: "実は2つの星がくっついている連星だよ！",
    description: "はるのそらにかがやく、おとめ座のかがやく星"
  },
  {
    id: "deneb", name: "デネブ", nameEn: "Deneb", emoji: "🌠",
    color: "#ffffff", bgColor: "hsl(200,30%,60%)",
    fact: "夏の大三角のひとつ！\nとても遠くにある明るい星だよ。",
    funFact: "地球から2600光年も離れているよ！",
    description: "なつのおそらにかがやく、はくちょう座の星"
  }
];

// 星の種類（星座の各星に使用）
const STAR_TYPES = {
  'red-supergiant':    { label: '赤色超巨星',   color: '#ff7744', tempLabel: 'とても低温（3000〜4000K）' },
  'blue-supergiant':   { label: '青色超巨星',   color: '#aaddff', tempLabel: 'とても高温（20000〜30000K）' },
  'blue-giant':        { label: '青色巨星',     color: '#88ccff', tempLabel: '高温（15000〜25000K）' },
  'white-supergiant':  { label: '白色超巨星',   color: '#f0f0ff', tempLabel: '高温（8000〜12000K）' },
  'white-main':        { label: '白色主系列星', color: '#e8eeff', tempLabel: '中温（7000〜10000K）' },
  'yellow-dwarf':      { label: '黄色矮星',     color: '#ffee88', tempLabel: '中温（5000〜6000K）' },
  'orange-giant':      { label: '橙色巨星',     color: '#ffaa66', tempLabel: '低温（4000〜5000K）' },
  'yellow-supergiant': { label: '黄色超巨星',   color: '#ffdd66', tempLabel: '中温（5000〜7000K）' },
  'blue-white':        { label: '青白色星',     color: '#ccddff', tempLabel: '高温（10000〜20000K）' }
};

const CONSTELLATIONS = [
  {
    id: "orion", name: "オリオン座", nameEn: "Orion", emoji: "🏹",
    season: "冬",
    myth: "強い狩人オリオンの姿を表した星座。三つ星が特徴！",
    stars: [
      { x:50, y:20, name:"ベテルギウス", label:"左肩", starType:"red-supergiant",  distanceLY:700,  desc:"太陽の700倍も大きな赤い超巨星！もうすぐ爆発するかも？" },
      { x:75, y:25, name:"ベラトリクス", label:"右肩", starType:"blue-giant",       distanceLY:250,  desc:"青白く輝く高温の星。アマゾネス星とも呼ばれるよ！" },
      { x:35, y:55, name:"リゲル",       label:"左足", starType:"blue-supergiant",  distanceLY:860,  desc:"夜空で最も明るい星のひとつ。太陽の78000倍も明るい！" },
      { x:65, y:58, name:"サイフ",       label:"右足", starType:"blue-supergiant",  distanceLY:720,  desc:"青い超巨星。オリオンのひざに位置する星だよ！" },
      { x:47, y:40, name:"アルニタク",   label:"三つ星①", starType:"blue-supergiant", distanceLY:800, desc:"三つ星の左端。実は3つの星がくっついた連星なんだよ！" },
      { x:54, y:40, name:"アルニラム",   label:"三つ星②", starType:"blue-supergiant", distanceLY:1340, desc:"三つ星の真ん中。太陽の37万倍も明るい超巨星！" },
      { x:61, y:40, name:"ミンタカ",     label:"三つ星③", starType:"blue-giant",      distanceLY:900,  desc:"三つ星の右端。ほぼ真東から昇り真西に沈む星だよ！" }
    ],
    lines: [[0,4],[0,5],[1,5],[1,6],[4,2],[6,3],[4,5],[5,6]],
    bgGradient: "linear-gradient(135deg,hsl(220,60%,12%),hsl(260,50%,18%))"
  },
  {
    id: "ursa_major", name: "おおぐま座", nameEn: "Ursa Major", emoji: "🐻",
    season: "春",
    myth: "大きなクマの姿。ひしゃく形の「北斗七星」が有名！",
    stars: [
      { x:20, y:55, name:"アルカイド", label:"しっぽ先",  starType:"blue-white",   distanceLY:100, desc:"北斗七星の端の星。青白く輝く若い星だよ！" },
      { x:33, y:48, name:"ミザール",   label:"しっぽ中",  starType:"white-main",   distanceLY:82,  desc:"双眼鏡で見ると隣にアルコルという星があるよ！" },
      { x:45, y:43, name:"アリオト",   label:"しっぽ根元",starType:"white-main",   distanceLY:81,  desc:"北斗七星で一番明るい星。白く輝いているよ！" },
      { x:55, y:42, name:"メグレズ",   label:"ひしゃく角",starType:"white-main",   distanceLY:83,  desc:"北斗七星の中で一番暗い星。でも夜空ではよく見えるよ！" },
      { x:65, y:32, name:"ファクダ",   label:"ひしゃく右上",starType:"white-main", distanceLY:84,  desc:"北斗七星の一つ。白い主系列星だよ！" },
      { x:78, y:35, name:"メラク",     label:"ひしゃく左上",starType:"white-main", distanceLY:79,  desc:"北極星を見つけるための目印になる星だよ！" },
      { x:80, y:48, name:"ドゥベ",     label:"ひしゃく左下",starType:"orange-giant",distanceLY:124, desc:"橙色に輝く巨星。北極星を指し示す大切な星だよ！" }
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],
    bgGradient: "linear-gradient(135deg,hsl(260,50%,10%),hsl(220,60%,15%))"
  },
  {
    id: "cassiopeia", name: "カシオペヤ座", nameEn: "Cassiopeia", emoji: "👑",
    season: "秋",
    myth: "W字形の星座。女王カシオペヤが座っている姿！",
    stars: [
      { x:15, y:65, name:"ε星（セギン）",  label:"端①", starType:"blue-white",  distanceLY:410, desc:"カシオペヤ座のWの端の星。青白く輝いているよ！" },
      { x:30, y:40, name:"δ星（ルクバー）", label:"山①", starType:"blue-white",  distanceLY:99,  desc:"Wの頂点の一つ。青白い高温の星だよ！" },
      { x:50, y:60, name:"γ星（ナビ）",    label:"Wの谷",starType:"white-main",  distanceLY:550, desc:"Wの真ん中の星。明るさが少しずつ変化する変光星だよ！" },
      { x:68, y:38, name:"α星（シェダル）", label:"山②", starType:"orange-giant",distanceLY:228, desc:"橙色に輝く巨星。カシオペヤ座で2番目に明るい星！" },
      { x:85, y:55, name:"β星（カフ）",    label:"端②", starType:"white-main",  distanceLY:54,  desc:"Wのもう一方の端。白く輝く星で、北極星の近くにあるよ！" }
    ],
    lines: [[0,1],[1,2],[2,3],[3,4]],
    bgGradient: "linear-gradient(135deg,hsl(240,60%,10%),hsl(280,50%,15%))"
  },
  {
    id: "scorpius", name: "さそり座", nameEn: "Scorpius", emoji: "🦂",
    season: "夏",
    myth: "Sの字を描く星座。アンタレスという赤い星が心臓！",
    stars: [
      { x:55, y:15, name:"δ星",          label:"爪①",  starType:"blue-giant",       distanceLY:400, desc:"さそりの爪先の星。青い高温の星だよ！" },
      { x:45, y:22, name:"π星",           label:"爪②",  starType:"blue-giant",       distanceLY:580, desc:"さそりのもう一方の爪の星。青く輝いているよ！" },
      { x:50, y:35, name:"アンタレス",    label:"心臓", starType:"red-supergiant",   distanceLY:550, desc:"太陽の700倍！もし太陽の代わりに置いたら火星まで飲み込む巨大星！" },
      { x:55, y:48, name:"τ星（タウ）",   label:"胴体①",starType:"blue-white",       distanceLY:470, desc:"さそりの体の星。青白く明るく輝いているよ！" },
      { x:60, y:60, name:"ε星（ウェイ）", label:"胴体②",starType:"blue-supergiant",  distanceLY:65,  desc:"比較的近い青色の超巨星。夜空でとても明るく見えるよ！" },
      { x:55, y:72, name:"ζ星（ガッラ）", label:"尾①",  starType:"blue-supergiant",  distanceLY:151, desc:"さそりの尾の星。青い超巨星だよ！" },
      { x:45, y:80, name:"η星（パイラン）",label:"尾②", starType:"blue-supergiant",  distanceLY:350, desc:"さそりの尾を構成する青い超巨星！" },
      { x:38, y:88, name:"θ星（サルガス）",label:"しっぽ",starType:"white-main",     distanceLY:300, desc:"さそりの毒針の先端の星。白く輝く主系列星だよ！" }
    ],
    lines: [[0,2],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],
    bgGradient: "linear-gradient(135deg,hsl(0,50%,10%),hsl(30,50%,13%))"
  },
  {
    id: "cygnus", name: "はくちょう座", nameEn: "Cygnus", emoji: "🦢",
    season: "夏",
    myth: "大きな十字の形。白鳥が空を飛ぶ姿！デネブが頭。",
    stars: [
      { x:50, y:12, name:"デネブ",        label:"しっぽ",  starType:"white-supergiant",distanceLY:2600,desc:"地球から2600光年！最も遠い明るい星のひとつ。実際はとてつもなく輝いているよ！" },
      { x:50, y:35, name:"サドル",        label:"胴体",    starType:"yellow-supergiant",distanceLY:1500,desc:"黄色い超巨星。はくちょうの翼の付け根にある星！" },
      { x:50, y:75, name:"アルビレオ",    label:"くちばし",starType:"orange-giant",    distanceLY:430, desc:"双眼鏡で見ると橙色と青色の2色に見える美しい二重星！" },
      { x:20, y:35, name:"ε星（ゴールデンスター）",label:"左翼先",starType:"orange-giant",distanceLY:72,desc:"橙色の巨星。はくちょうの左翼の先にある星だよ！" },
      { x:80, y:35, name:"δ星（ファウアリス）",label:"右翼先",starType:"yellow-supergiant",distanceLY:170,desc:"黄色い超巨星。はくちょうの右翼の先端の星！" }
    ],
    lines: [[0,1],[1,2],[3,1],[1,4]],
    bgGradient: "linear-gradient(135deg,hsl(200,60%,10%),hsl(240,50%,15%))"
  }
];

// クイズ生成
function generateQuiz(items, count = 4) {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  const correct = shuffled[0];
  const wrongChoices = shuffled.slice(1, count);
  const choices = [correct, ...wrongChoices].sort(() => Math.random() - 0.5);
  return { correct, choices };
}

export { PLANETS, STARS, CONSTELLATIONS, STAR_TYPES, generateQuiz };
