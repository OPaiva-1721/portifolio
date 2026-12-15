// Diagramas dos projetos em destaque, no lugar do print enquanto ele não existe.
// Cada um mostra o mecanismo de verdade do projeto (fatos dos READMEs), em SVG
// 400x300 que escala com a placa. Textos nos dois idiomas.

function Node({ x, y, w, h = 44, label, sub, strong = false }) {
  const cx = x + w / 2;
  return (
    <g className={strong ? 'dg-node dg-strong' : 'dg-node'}>
      <rect x={x} y={y} width={w} height={h} rx="6" />
      <text x={cx} y={sub ? y + h / 2 - 3 : y + h / 2 + 4} textAnchor="middle" className="dg-label">
        {label}
      </text>
      {sub ? (
        <text x={cx} y={y + h / 2 + 12} textAnchor="middle" className="dg-sub">
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Chip({ x, y, w = 80, label }) {
  return (
    <g className="dg-chip">
      <rect x={x} y={y} width={w} height="24" rx="12" />
      <text x={x + w / 2} y={y + 16} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function Arrow({ d, dashed = false }) {
  return <path d={d} className={dashed ? 'dg-arrow dg-dashed' : 'dg-arrow'} markerEnd="url(#dg-head)" />;
}

function Frame({ title, children }) {
  return (
    <svg className="diagram" viewBox="0 0 400 300" role="img" aria-label={title}>
      <defs>
        <marker id="dg-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className="dg-head" />
        </marker>
      </defs>
      {children}
    </svg>
  );
}

const TEXT = {
  pt: {
    recomp: {
      title: 'Diagrama: a cópia do jogo de PS3 passa pelo ps3recomp, vira código C++ e sai como executável nativo de Windows com Direct3D 12.',
      game: ['Cópia do jogo (PS3)', 'executável PowerPC'],
      tool: ['ps3recomp', 'traduz instrução por instrução'],
      cpp: ['Código C++ gerado', 'runtime + SDK travado'],
      exe: ['Executável Windows x64', 'Direct3D 12'],
    },
    barber: {
      title: 'Diagrama: app Flutter e painel React falam com uma API NestJS em DDD com sete contextos, que usa PostgreSQL e filas BullMQ no Redis.',
      app: 'App Flutter',
      panel: 'Painel React',
      api: 'API NestJS em DDD',
      contexts: ['identidade', 'catálogo', 'equipe', 'agenda', 'fidelidade', 'notificações', 'relatórios'],
      tenant: 'toda consulta filtra por tenant_id',
      db: 'PostgreSQL',
      queue: 'Redis + BullMQ',
    },
    visao: {
      title: 'Diagrama: a câmera alimenta o YOLO26 e a estimativa de profundidade; o que estiver perto, na altura da cabeça ou do peito, vira alerta sonoro.',
      cam: ['Câmera', 'nenhuma imagem é salva'],
      yolo: ['YOLO26', 'pessoas e obstáculos'],
      depth: ['Profundidade', 'monocular, por quadro'],
      filter: ['Está perto e na altura', 'da cabeça ou do peito?'],
      alert: 'Alerta sonoro',
    },
    dwload: {
      title: 'Diagrama: o link do vídeo chega à API ASP.NET Core, um job do Hangfire baixa e converte com yt-dlp e ffmpeg, e o arquivo MP4 ou MP3 expira em uma hora; o progresso volta por SSE.',
      link: ['Link do vídeo', 'YouTube, Instagram, TikTok, X'],
      api: ['API ASP.NET Core', 'Clean Architecture + MediatR'],
      job: ['Job no Hangfire', 'yt-dlp + ffmpeg'],
      out: ['MP4 ou MP3', 'expira em 1 hora'],
      sse: 'progresso por SSE',
    },
  },
  en: {
    recomp: {
      title: 'Diagram: the PS3 game copy goes through ps3recomp, becomes C++ code and comes out as a native Windows executable on Direct3D 12.',
      game: ['Game copy (PS3)', 'PowerPC executable'],
      tool: ['ps3recomp', 'translates every instruction'],
      cpp: ['Generated C++', 'runtime + pinned SDK'],
      exe: ['Windows x64 executable', 'Direct3D 12'],
    },
    barber: {
      title: 'Diagram: a Flutter app and a React panel talk to a NestJS DDD API with seven contexts, backed by PostgreSQL and BullMQ queues on Redis.',
      app: 'Flutter app',
      panel: 'React panel',
      api: 'NestJS API with DDD',
      contexts: ['identity', 'catalog', 'team', 'scheduling', 'loyalty', 'notifications', 'reporting'],
      tenant: 'every query filters by tenant_id',
      db: 'PostgreSQL',
      queue: 'Redis + BullMQ',
    },
    visao: {
      title: 'Diagram: the camera feeds YOLO26 and depth estimation; anything close at head or chest height becomes a sound alert.',
      cam: ['Camera', 'no image is stored'],
      yolo: ['YOLO26', 'people and obstacles'],
      depth: ['Depth', 'monocular, per frame'],
      filter: ['Is it close and at', 'head or chest height?'],
      alert: 'Sound alert',
    },
    dwload: {
      title: 'Diagram: the video link reaches the ASP.NET Core API, a Hangfire job downloads and converts it with yt-dlp and ffmpeg, and the MP4 or MP3 expires after one hour; progress streams back over SSE.',
      link: ['Video link', 'YouTube, Instagram, TikTok, X'],
      api: ['ASP.NET Core API', 'Clean Architecture + MediatR'],
      job: ['Hangfire job', 'yt-dlp + ffmpeg'],
      out: ['MP4 or MP3', 'expires after 1 hour'],
      sse: 'progress over SSE',
    },
  },
};

function Recomp({ t }) {
  return (
    <Frame title={t.title}>
      <Node x={70} y={14} w={260} label={t.game[0]} sub={t.game[1]} />
      <Arrow d="M200 58 V82" />
      <Node x={70} y={86} w={260} label={t.tool[0]} sub={t.tool[1]} strong />
      <Arrow d="M200 130 V154" />
      <Node x={70} y={158} w={260} label={t.cpp[0]} sub={t.cpp[1]} />
      <Arrow d="M200 202 V226" />
      <Node x={70} y={230} w={260} h={52} label={t.exe[0]} sub={t.exe[1]} />
    </Frame>
  );
}

function Barber({ t }) {
  const [a, b, c, d, e, f, g] = t.contexts;
  return (
    <Frame title={t.title}>
      <Node x={36} y={12} w={148} h={36} label={t.app} />
      <Node x={216} y={12} w={148} h={36} label={t.panel} />
      <Arrow d="M110 48 V74" />
      <Arrow d="M290 48 V74" />
      <g className="dg-node dg-strong">
        <rect x={16} y={78} width={368} height={142} rx="8" />
      </g>
      <text x={32} y={100} className="dg-label dg-on-strong">
        {t.api}
      </text>
      <Chip x={30} y={112} label={a} />
      <Chip x={116} y={112} label={b} />
      <Chip x={202} y={112} label={c} />
      <Chip x={288} y={112} label={d} />
      <Chip x={30} y={144} label={e} />
      <Chip x={116} y={144} w={96} label={f} />
      <Chip x={218} y={144} label={g} />
      <text x={32} y={204} className="dg-sub dg-on-strong">
        {t.tenant}
      </text>
      <Arrow d="M110 220 V246" />
      <Arrow d="M290 220 V246" />
      <Node x={36} y={250} w={148} h={38} label={t.db} />
      <Node x={216} y={250} w={148} h={38} label={t.queue} />
    </Frame>
  );
}

function Visao({ t }) {
  return (
    <Frame title={t.title}>
      <Node x={110} y={10} w={180} label={t.cam[0]} sub={t.cam[1]} />
      <Arrow d="M170 54 L110 84" />
      <Arrow d="M230 54 L290 84" />
      <Node x={20} y={88} w={176} label={t.yolo[0]} sub={t.yolo[1]} />
      <Node x={204} y={88} w={176} label={t.depth[0]} sub={t.depth[1]} />
      <Arrow d="M110 132 L170 162" />
      <Arrow d="M290 132 L230 162" />
      <Node x={70} y={166} w={260} h={52} label={t.filter[0]} sub={t.filter[1]} />
      <Arrow d="M200 218 V242" />
      <Node x={120} y={246} w={160} h={40} label={t.alert} strong />
    </Frame>
  );
}

function DwLoad({ t }) {
  return (
    <Frame title={t.title}>
      <Node x={40} y={12} w={280} label={t.link[0]} sub={t.link[1]} />
      <Arrow d="M180 56 V80" />
      <Node x={40} y={84} w={280} label={t.api[0]} sub={t.api[1]} strong />
      <Arrow d="M180 128 V152" />
      <Node x={40} y={156} w={280} label={t.job[0]} sub={t.job[1]} />
      <Arrow d="M180 200 V224" />
      <Node x={40} y={228} w={280} h={52} label={t.out[0]} sub={t.out[1]} />
      <Arrow d="M320 178 H362 V34 H326" dashed />
      <text x={372} y={110} className="dg-sub dg-side" transform="rotate(90 372 110)" textAnchor="middle">
        {t.sse}
      </text>
    </Frame>
  );
}

const DIAGRAMS = {
  'naruto-storm-recomp': [Recomp, 'recomp'],
  barberfoundation: [Barber, 'barber'],
  visao: [Visao, 'visao'],
  dwload: [DwLoad, 'dwload'],
};

export function hasDiagram(id) {
  return id in DIAGRAMS;
}

export default function Diagram({ id, lang }) {
  const entry = DIAGRAMS[id];
  if (!entry) return null;
  const [Component, key] = entry;
  return <Component t={TEXT[lang][key]} />;
}
