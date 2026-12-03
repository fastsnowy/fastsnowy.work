import type { Habit } from './crystal'

// Page copy and lists for the portfolio top page.
// Projects and tools come from the owner's repositories (local survey, 2026-12).

export const person = {
  name: 'fastsnowy',
  role: 'データパイプラインと分析基盤をつくるデータエンジニア。',
  links: {
    github: 'https://github.com/fastsnowy',
    x: 'https://twitter.com/fastsnowy',
    zenn: 'https://zenn.dev/fastsnowy',
  },
}

export const services = [
  'Dagster のパイプライン',
  'dbt のモデリング',
  'BigQuery の分析基盤',
  'Cloud Run Jobs の実行基盤',
  'Next.js の Web アプリ',
]

export const intro = {
  lead: 'データエンジニアの fastsnowy です。あちこちで生まれるデータを集めて検証し、使える形に整えて、決まった時刻に分析基盤へ届ける仕組みをつくっています。',
  columns: [
    {
      runIn: '何をしているか',
      text: 'Python と SQL でデータパイプラインを組んでいます。最近は Dagster から dbt のモデルを Cloud Run Jobs として起動し、BigQuery に積む構成を作りました。',
    },
    {
      runIn: '大事にしていること',
      text: '何度実行しても同じ結果になること。データの出どころをたどれること。ダッシュボードが古いデータを黙って出さないこと。',
    },
    {
      runIn: '仕事の外で',
      text: 'Web アプリも作ります。Anicoy は2023年から続けているアニメの期待度投票サイトで、Supabase の権限設計やセキュリティの見直しも続けています。',
    },
    {
      runIn: '書いていること',
      text: '技術の知見は Zenn に、くだけた話はこのサイトのブログに書いています。連絡は GitHub、X、Zenn のどれからでもどうぞ。',
    },
  ],
}

export interface Work {
  name: string
  kind: string
  note: string
  where: string
  href?: string
  image: string
  alt: string
  external: boolean
}

export const works: Work[] = [
  {
    name: 'Anicoy',
    kind: 'Web アプリ',
    note: '今期のアニメに「コイン」を賭けて期待度を表す投票サイト（旧 coin-for-seasonal-anime）。Next.js と Supabase で作り、作品データは Annict の API から取得。投票は行レベルセキュリティで本人だけが変更できます。',
    where: 'vercel.app',
    href: 'https://coin-for-seasonal-anime.vercel.app/',
    image: '/portfolio/shots/anicoy.webp',
    alt: 'Anicoy のトップページ',
    external: true,
  },
  {
    name: 'Dagster + dbt on Cloud Run',
    kind: 'データパイプライン',
    note: 'Dagster から dbt のモデルを Cloud Run Jobs として起動し、BigQuery に書き込む構成。実行履歴は Cloud SQL、成果物は GCS、認証情報は Secret Manager に置いています。',
    where: '非公開',
    image: '/portfolio/shots/dagster.svg',
    alt: 'Dagster、Cloud Run Jobs、BigQuery をつないだ構成図',
    external: true,
  },
  {
    name: 'Links Share',
    kind: 'Web サービス',
    note: 'X、Misskey、Mastodon へリンクを共有するためのサービス。Next.js と Hono で作り、共有先とサーバーを URL パラメータで指定できます。',
    where: 'vercel.app',
    href: 'https://links-share.vercel.app/',
    image: '/portfolio/shots/links-share.webp',
    alt: 'Links Share のトップページ',
    external: true,
  },
  {
    name: 'fastsnowy.work',
    kind: '個人ブログ',
    note: 'Zenn に載せるほどでもない話を書く場所。fuwari をもとに Astro で組み、このページもここに同居しています。',
    where: 'fastsnowy.work',
    href: '/blog/',
    image: '/portfolio/shots/blog.webp',
    alt: 'fastsnowy.work のブログ一覧ページ',
    external: false,
  },
  {
    name: 'このポートフォリオ',
    kind: 'ポートフォリオ',
    note: '気象データを取り込み、雪の結晶の形を推定する小さなパイプラインが動くページ。',
    where: 'fastsnowy.work',
    href: '#pipeline',
    image: '/portfolio/shots/portfolio.webp',
    alt: 'このポートフォリオのトップページ',
    external: false,
  },
  {
    name: 'Zenn の記事',
    kind: '技術記事',
    note: '技術的な知見をまとめた記事。',
    where: 'zenn.dev',
    href: 'https://zenn.dev/fastsnowy',
    image: '/portfolio/flakes/print/DP351897.webp',
    alt: 'Wilson A. Bentley による雪の結晶のプリント（1890年代）',
    external: true,
  },
]

export const stack: {
  group: string
  items: { name: string; note: string; flake: string }[]
}[] = [
  {
    group: '言語',
    items: [
      { name: 'Python', note: 'Dagster のパイプライン', flake: 'DP351882' },
      { name: 'SQL', note: 'dbt のモデル', flake: 'DP351881' },
      { name: 'TypeScript', note: 'Web アプリとこのサイト', flake: 'DP351889' },
    ],
  },
  {
    group: 'データ基盤',
    items: [
      { name: 'dbt', note: 'BigQuery / DuckDB', flake: 'DP351900' },
      { name: 'Dagster', note: 'オーケストレーション', flake: 'DP351917' },
      { name: 'BigQuery', note: 'DWH', flake: 'DP351884' },
    ],
  },
  {
    group: 'Google Cloud',
    items: [
      { name: 'Cloud Run Jobs', note: 'dbt の実行', flake: 'DP351893' },
      { name: 'Cloud SQL / GCS', note: '実行履歴と成果物', flake: 'DP351901' },
      { name: 'Secret Manager', note: '認証情報', flake: 'DP351916' },
    ],
  },
  {
    group: 'アプリ',
    items: [
      { name: 'Next.js', note: 'Anicoy、Links Share', flake: 'DP351904' },
      { name: 'Hono', note: 'API', flake: 'DP351909' },
      {
        name: 'Supabase',
        note: 'PostgreSQL と行レベルセキュリティ',
        flake: 'DP351885',
      },
      { name: 'Astro', note: 'このサイト', flake: 'DP351906' },
    ],
  },
  {
    group: '配信と道具',
    items: [
      { name: 'Vercel', note: 'Web アプリの配信', flake: 'DP351919' },
      { name: 'Docker', note: 'dbt の実行イメージ', flake: 'DP351887' },
      { name: 'uv', note: 'Python の依存管理', flake: 'DP351911' },
      { name: 'Biome', note: 'lint と整形', flake: 'DP351903' },
    ],
  },
]

// The 41 prints, grouped by crystal habit (visual classification).
export const runs: {
  habit: Exclude<Habit, 'none'>
  range: string
  ids: string[]
}[] = [
  {
    habit: 'dendrite',
    range: '上空 −12〜−17°C、湿った空気で育つ',
    ids: [
      'DP351918',
      'DP351882',
      'DP351889',
      'DP351892',
      'DP351899',
      'DP351904',
      'DP351907',
      'DP351908',
      'DP351909',
      'DP351917',
      'DP351919',
      'DP351920',
    ],
  },
  {
    habit: 'sector',
    range: '上空 −10〜−22°C で育つ',
    ids: [
      'DP351879',
      'DP351880',
      'DP351883',
      'DP351884',
      'DP351890',
      'DP351893',
      'DP351896',
      'DP351900',
      'DP351903',
      'DP351905',
      'DP351906',
      'DP351910',
      'DP351911',
      'DP351912',
      'DP351913',
      'DP351914',
      'DP351915',
    ],
  },
  {
    habit: 'plate',
    range: '上空 0〜−4°C、または乾いた空気で育つ',
    ids: [
      'DP351881',
      'DP351885',
      'DP351888',
      'DP351891',
      'DP351894',
      'DP351897',
      'DP351898',
      'DP351901',
      'DP351902',
      'DP351916',
    ],
  },
  {
    habit: 'column',
    range: '上空 −4〜−10°C、−22°C 以下で育つ',
    ids: ['DP351887', 'DP351895'],
  },
]

export const allPrintIds = runs.flatMap(r => r.ids).sort()

// Pipeline stages, in order. `photo` is a print id or 'video'.
export const stages = [
  {
    id: 'extract',
    caption: '取り込む',
    text: 'Open-Meteo の予報 API から、6都市の地上と上空約1500m の気象を1回のリクエストで取ります。',
    photo: 'DP351899',
    gap: 112,
  },
  {
    id: 'validate',
    caption: '検証する',
    text: '欠損、値の範囲、地点と時刻の重複を確かめます。通らなかった行は次へ進めません。',
    photo: 'DP351881',
    gap: 48,
  },
  {
    id: 'transform',
    caption: '整える',
    text: '上空の気温と湿度を中谷ダイヤグラムに当てて、いま育っている結晶の形を推定します。',
    photo: 'DP351884',
    gap: 136,
  },
  {
    id: 'load',
    caption: '積もらせる',
    text: 'raw、staging、mart の3層に積みます。一度積んだ層は書き換えず、上に重ねていきます。',
    photo: 'video',
    gap: 80,
  },
  {
    id: 'fresh',
    caption: '鮮度を見る',
    text: 'データの時刻と今の時刻を比べます。2時間より古い結果は、表示する前に止めます。',
    photo: 'DP351913',
    gap: 24,
  },
  {
    id: 'serve',
    caption: '届ける',
    text: '結果をこのページに描きます。冒頭の結晶シートに付いた印も、この表から来ています。',
    photo: 'DP351906',
    gap: 104,
  },
]

export const credits = {
  prints:
    '雪の結晶の写真: Wilson A. Bentley, [Snow Crystal], 1890年代, メトロポリタン美術館所蔵, パブリックドメイン（Wikimedia Commons 経由）。正方形に切り抜いて使用。',
  video:
    '降雪の動画: “Snowfall-240fps” by Cody Logan, CC BY 3.0（Wikimedia Commons）。切り抜き、モノクロ化して使用。',
  weather: '気象データ: Open-Meteo.com, CC BY 4.0。',
  avatar: 'アイコン: PushiePaint',
}
