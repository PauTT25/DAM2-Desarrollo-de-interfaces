export const constellations = [
  {
    id: "orion",
    name: "Orión",
    figureName: "El cazador",
    stars: [
      { name: "Betelgeuse", x: 0.29, y: 0.28 },
      { name: "Bellatrix", x: 0.70, y: 0.30 },
      { name: "Meissa", x: 0.50, y: 0.16 },
      { name: "Alnitak", x: 0.42, y: 0.49 },
      { name: "Alnilam", x: 0.50, y: 0.47 },
      { name: "Mintaka", x: 0.58, y: 0.45 },
      { name: "Saiph", x: 0.35, y: 0.75 },
      { name: "Rigel", x: 0.69, y: 0.73 }
    ],
    connections: [[2, 0], [2, 1], [0, 3], [1, 5], [3, 4], [4, 5], [3, 6], [5, 7], [6, 7]],
    figurePaths: [
      "M194 38L164 74L183 103L154 148L199 162L244 130L264 154L232 174L201 162L174 231L115 274M174 231L218 282",
      "M169 83L91 126M229 86L320 69M251 132C316 145 336 213 294 248",
      "M181 103L231 106"
    ]
  },
  {
    id: "ursa-major",
    name: "Osa Mayor",
    figureName: "La gran osa",
    stars: [
      { name: "Dubhe", x: 0.58, y: 0.32 },
      { name: "Merak", x: 0.58, y: 0.54 },
      { name: "Phecda", x: 0.42, y: 0.56 },
      { name: "Megrez", x: 0.40, y: 0.37 },
      { name: "Alioth", x: 0.30, y: 0.35 },
      { name: "Mizar", x: 0.22, y: 0.30 },
      { name: "Alkaid", x: 0.12, y: 0.20 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    figurePaths: [
      "M68 158C82 111 139 91 204 111L244 91L275 111L260 145C291 166 306 203 291 222L262 217L250 270L227 270L218 219L158 217L148 270L125 270L119 212C84 204 63 185 68 158Z",
      "M243 96L251 74L266 94M87 154L117 149M271 145L297 137"
    ]
  },
  {
    id: "ursa-minor",
    name: "Osa Menor",
    figureName: "La pequeña osa",
    stars: [
      { name: "Polaris", x: 0.74, y: 0.24 },
      { name: "Yildun", x: 0.64, y: 0.30 },
      { name: "Epsilon Ursae Minoris", x: 0.53, y: 0.36 },
      { name: "Zeta Ursae Minoris", x: 0.43, y: 0.43 },
      { name: "Eta Ursae Minoris", x: 0.32, y: 0.49 },
      { name: "Pherkad", x: 0.34, y: 0.64 },
      { name: "Kochab", x: 0.47, y: 0.59 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    figurePaths: [
      "M92 159C102 126 146 111 190 127L220 105L246 119L238 145C264 161 276 189 263 205L239 201L228 244L210 244L202 204L158 202L150 244L132 244L126 199C106 193 91 178 92 159Z",
      "M218 108L226 91L241 107M111 153L132 151M247 145L270 139"
    ]
  },
  {
    id: "cassiopeia",
    name: "Casiopea",
    figureName: "La reina",
    stars: [
      { name: "Caph", x: 0.16, y: 0.37 },
      { name: "Schedar", x: 0.32, y: 0.60 },
      { name: "Gamma Cassiopeiae", x: 0.49, y: 0.37 },
      { name: "Ruchbah", x: 0.66, y: 0.61 },
      { name: "Segin", x: 0.83, y: 0.39 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [3, 4]],
    figurePaths: [
      "M88 97L109 60L132 91L155 53L179 91L202 60L224 97L208 119L215 183L248 242L99 242L132 183L139 119Z",
      "M141 124L182 124M131 183L208 183M104 242V268M242 242V268",
      "M99 97L69 77M224 97L254 77"
    ]
  },
  {
    id: "canis-major",
    name: "Can Mayor",
    figureName: "El perro mayor",
    stars: [
      { name: "Sirius", x: 0.49, y: 0.62 },
      { name: "Mirzam", x: 0.34, y: 0.56 },
      { name: "Muliphein", x: 0.52, y: 0.35 },
      { name: "Wezen", x: 0.64, y: 0.52 },
      { name: "Adhara", x: 0.75, y: 0.60 },
      { name: "Aludra", x: 0.80, y: 0.34 },
      { name: "Furud", x: 0.28, y: 0.76 }
    ],
    connections: [[0, 1], [0, 3], [3, 2], [3, 4], [4, 5], [0, 6]],
    figurePaths: [
      "M73 174L110 124L150 139L184 108L215 122L241 112L268 144L250 172L279 192L247 211L228 265L208 265L210 215L165 206L142 264L121 264L131 198L91 211L70 195Z",
      "M108 126L90 91L122 114M245 145L281 135M77 174L53 157"
    ]
  },
  {
    id: "taurus",
    name: "Tauro",
    figureName: "El toro",
    stars: [
      { name: "Aldebaran", x: 0.34, y: 0.52 },
      { name: "Ain", x: 0.40, y: 0.43 },
      { name: "Hyadum", x: 0.24, y: 0.42 },
      { name: "Epsilon Tauri", x: 0.25, y: 0.32 },
      { name: "Elnath", x: 0.78, y: 0.20 },
      { name: "Zeta Tauri", x: 0.67, y: 0.36 },
      { name: "Maia", x: 0.53, y: 0.26 },
      { name: "Alcyone", x: 0.57, y: 0.30 },
      { name: "Electra", x: 0.61, y: 0.24 },
      { name: "Taygeta", x: 0.63, y: 0.31 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [1, 5], [5, 4], [6, 7], [7, 8], [8, 9], [9, 6]],
    figurePaths: [
      "M79 102C104 73 145 76 172 100L207 83L241 96L264 72L284 81L274 117L250 135L232 205L207 205L207 153L164 148L143 205L119 205L129 143L97 127Z",
      "M83 103L52 64L58 125M264 75L302 49L285 104",
      "M126 112L153 110M210 110L244 102"
    ]
  },
  {
    id: "leo",
    name: "Leo",
    figureName: "El león",
    stars: [
      { name: "Regulus", x: 0.23, y: 0.65 },
      { name: "Eta Leonis", x: 0.30, y: 0.51 },
      { name: "Algieba", x: 0.40, y: 0.35 },
      { name: "Adhafera", x: 0.31, y: 0.22 },
      { name: "Rasalas", x: 0.24, y: 0.31 },
      { name: "Ras Elased", x: 0.18, y: 0.39 },
      { name: "Zosma", x: 0.61, y: 0.39 },
      { name: "Chertan", x: 0.72, y: 0.50 },
      { name: "Denebola", x: 0.82, y: 0.60 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8]],
    figurePaths: [
      "M61 155C70 114 106 88 150 94L176 71L199 90L191 118C225 131 249 157 248 188L221 203L201 260L179 260L173 213L135 211L120 261L98 261L106 207L77 194Z",
      "M74 139L48 122M91 114L80 87M110 101L111 72M180 77L201 56"
    ]
  },
  {
    id: "scorpius",
    name: "Escorpio",
    figureName: "El escorpión",
    stars: [
      { name: "Graffias", x: 0.72, y: 0.24 },
      { name: "Dschubba", x: 0.66, y: 0.32 },
      { name: "Antares", x: 0.57, y: 0.42 },
      { name: "Sigma Scorpii", x: 0.63, y: 0.52 },
      { name: "Epsilon Scorpii", x: 0.71, y: 0.60 },
      { name: "Mu Scorpii", x: 0.68, y: 0.69 },
      { name: "Zeta Scorpii", x: 0.59, y: 0.76 },
      { name: "Shaula", x: 0.49, y: 0.78 },
      { name: "Lesath", x: 0.44, y: 0.72 },
      { name: "Pi Scorpii", x: 0.54, y: 0.32 }
    ],
    connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [1, 9]],
    figurePaths: [
      "M210 76L244 94L235 119L204 125L187 157L213 184L237 211L230 238L205 252L184 239L192 222L207 232",
      "M205 125L162 119L137 139L154 162L187 157",
      "M240 94L269 72M217 79L225 49M205 76L186 54",
      "M229 238C284 242 301 206 277 190"
    ]
  }
];

export function createConstellationIllustration(constellation) {
  const paths = constellation.figurePaths
    .map(path => `<path d="${path}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 300">
    <defs>
      <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <g fill="none" stroke="#f6c453" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
      ${paths}
    </g>
    <g fill="#fff6d8">
      <circle cx="170" cy="40" r="4"/><circle cx="80" cy="125" r="3"/>
      <circle cx="265" cy="205" r="3"/><circle cx="105" cy="265" r="2.5"/>
    </g>
  </svg>`;
}
