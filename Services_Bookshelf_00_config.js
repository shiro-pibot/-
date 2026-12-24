/* ============================================================
   SERVICES BOOKSHELF - CONFIG  (edits file)
   ------------------------------------------------------------
   Per service ("book") you can set:
     title, short, jp, note   texts of the book and its caption
     color, ink               book color and text color
     images: [ ... ]          images of the "View samples" carousel
                              (without it, DEFAULT_IMAGES is used)
     cover:  'url'            custom front cover image  (ideal size 750 x 1350 px, ratio 5:9)
     spine:  'url'            custom spine image        (ideal size 188 x 1089 px, ratio ~1:5.8)
     soon:   true             book that can't be opened ("Coming soon")
     info:   { ... }          own Deliverables / Additional cost (otherwise DEFAULT_INFO)
   Images can be full links (https://...) or files of this repository (./images/name.png).
   ============================================================ */

// Sample images fit inside the 16:9 frame of the carousel:
// 'contain' = the whole image is shown with its own proportions
// 'fill'    = stretches every image to the frame
const IMAGE_FIT = 'contain';

// Images shown in the carousel when a service has no own "images" list.
const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1600673736081-50451fd6e9eb?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1522151656182-013606406818?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1603397271039-4f3f1f863630?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1669843136865-ec263be282d8?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1599753446431-ef1b500f505e?auto=format&fit=crop&w=1600&q=85'
];

// One book per service. Optional fields: note (extra caption line, e.g. a price),
// images: [ 'url', ... ] (carousel images for that book), soon: true (book can't be opened).
const SERVICES = [
  { title: 'Design & Reference Sheet', short: 'Reference Sheet', jp: 'キャラデザ・設定画',   note: 'From 400 USD', color: '#f2a7b7', ink: '#2a1b20', 
            images: ['https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/design%20and%20reference%20sheet/refsheet_design01.jpg']
                                                                                                  },
  { title: 'Portrait',        short: 'Portrait',        jp: 'バストアップ',     note: 'From 100 USD', color: '#1d1d20', ink: '#f3ece4', 
            images: ['https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image01.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image02.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image03.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image04.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image05.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image06.png', 
            'https://file.garden/ainp149KFjGE8fR7/carrd_assets/sample%20images/portraits/image07.png']
                                                                                                  },
  { title: 'Half Character',  short: 'Half Character',  jp: '半身イラスト', note: 'From 150 USD', color: '#c9637f', ink: '#fff4f6' },
  { title: 'Full Character',  short: 'Full Character',  jp: '全身イラスト', note: 'From 200 USD', color: '#efe6dc', ink: '#2a2326',
            images: ['https://file.garden/ainp149KFjGE8fR7/carrd_assets/makane_character_img.png']
                                                                                                  },
  { title: 'Chibi',           short: 'Chibi',           jp: 'ちびキャラ',       note: 'From 150 USD', color: '#f9d3dc', ink: '#2a1b20' },
  { title: 'Sketchpage',      short: 'Sketchpage',      jp: 'ラフスケッチ',   note: 'From 400 USD', color: '#3a3340', ink: '#f3ece4', soon: true },
  { title: 'Coming Soon',     short: 'Coming Soon',     jp: '近日公開',         note: 'In preparation', color: '#8a8588', ink: '#ffffff', soon: true }
];

// Side panels shown in "View samples". Same for every service unless a service has its own "info".
const DEFAULT_INFO = {
  deliverables: [
    'High resolution <b>PNG</b>',
    'Separated <b>PSD</b> (Animated Illustration only)'
  ],
  extras: [
    ['Extra Props', '10 - 100+ USD'],
    ['Complex BG', '100 - 1000+ USD'],
    ['Chara Complexity', '100+ USD'],
    ['L2D Animated Illustration', '300+ USD. See <u>Animated Illustration</u> for more information.']
  ]
};
