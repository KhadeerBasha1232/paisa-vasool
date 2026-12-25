import type { ReactNode } from "react"

export interface Look {
  skin: string
  shade: string
  brow: string
  lips: string
  background: string
  /** Hair that falls behind the head */
  back?: ReactNode
  clothes: ReactNode
  /** Hair, hats and anything else in front of the face */
  front: ReactNode
  glasses?: boolean
  lashes?: boolean
  moustache?: string
}

const shoulders = "M20 220C22 182 48 169 84 160Q100 172 116 160C152 169 178 182 180 220Z"

/** What each level's character looks like. The face itself is shared. */
export const looks: Record<string, Look> = {
  landlord: {
    skin: "#e2ac80",
    shade: "#c58a5f",
    brow: "#8f92a3",
    lips: "#a35444",
    background: "linear-gradient(160deg, #ffe9d2, #ffd0a3)",
    glasses: true,
    moustache: "#a9acbb",
    clothes: (
      <>
        <path d={shoulders} fill="#fdfbf6" />
        <path d="M94 166h12v54H94Z" fill="#eee8dc" />
        <circle cx="100" cy="182" r="2" fill="#c98a12" />
        <circle cx="100" cy="196" r="2" fill="#c98a12" />
        <path d="M20 220C22 184 44 171 74 163L90 220Z" fill="#3c4263" />
        <path d="M180 220C178 184 156 171 126 163L110 220Z" fill="#343a58" />
        <path d="M80 157Q100 178 120 157L123 165Q100 188 77 165Z" fill="#ffffff" />
      </>
    ),
    front: (
      <>
        <path d="M62 95C54 74 60 54 80 46C72 58 70 72 69 90Z" fill="#b9bcc9" />
        <path d="M138 95C146 74 140 54 120 46C128 58 130 72 131 90Z" fill="#a9acbb" />
        <path
          d="M68 66C70 46 86 37 104 38C124 39 134 52 132 66C124 55 112 51 98 52C84 53 74 57 68 66Z"
          fill="#c6c9d4"
        />
        <path d="M80 50Q100 40 122 50" stroke="#dfe1e8" strokeWidth="2" fill="none" />
        <path d="M88 66q12-4 24 0" stroke="#c58a5f" strokeWidth="1.5" fill="none" opacity="0.6" />
      </>
    ),
  },
  auto: {
    skin: "#c98d60",
    shade: "#a96c42",
    brow: "#241d1f",
    lips: "#85422f",
    background: "linear-gradient(160deg, #fff3bf, #ffd84d)",
    moustache: "#241d1f",
    clothes: (
      <>
        <path d={shoulders} fill="#c9a866" />
        <path d="M100 176v44" stroke="#a98849" strokeWidth="2" />
        <path d="M130 190h24v18h-24Z" fill="#b99755" />
        <path d="M130 190h24v5h-24Z" fill="#a98849" />
        <path d="M76 158L100 180L88 194L66 166Z" fill="#dabb7d" />
        <path d="M124 158L100 180L112 194L134 166Z" fill="#d2b272" />
        <path d="M80 154Q100 176 120 154L125 163Q100 190 75 163Z" fill="#d8432b" />
        <path d="M108 174l14 26-13 4-9-26Z" fill="#c23820" />
      </>
    ),
    front: (
      <>
        <path
          d="M61 94C55 60 72 36 102 36C132 36 146 60 139 94C137 82 133 74 127 68C112 71 94 69 82 61C73 69 65 79 61 94Z"
          fill="#241d1f"
        />
        <path
          d="M82 48Q100 39 120 47"
          stroke="#4a3e40"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
  },
  friend: {
    skin: "#e6b288",
    shade: "#c98f63",
    brow: "#3b2820",
    lips: "#a9584a",
    background: "linear-gradient(160deg, #e3e8ff, #b9c4ff)",
    clothes: (
      <>
        <path d={shoulders} fill="#6673ea" />
        <path d="M66 163Q100 206 134 163L142 172Q100 226 58 172Z" fill="#525fd2" />
        <path d="M78 156Q100 182 122 156L128 164Q100 198 72 164Z" fill="#7f8bf5" />
        <path d="M89 188v22M111 188v22" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    front: (
      <>
        <path
          d="M61 92C53 66 60 48 74 45C78 34 96 30 107 35C122 30 140 42 140 60C145 70 142 82 139 92C137 82 133 73 127 67C116 68 106 64 100 57C92 65 82 69 73 70C67 76 63 83 61 92Z"
          fill="#3b2820"
        />
        <path
          d="M80 50Q90 40 102 44M108 46Q120 42 128 52"
          stroke="#6a4b3b"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
  },
  gym: {
    skin: "#e8b48c",
    shade: "#cc9168",
    brow: "#4a2b1c",
    lips: "#cf4a5e",
    background: "linear-gradient(160deg, #ffe3e0, #ffb9a8)",
    lashes: true,
    back: (
      <>
        <path
          d="M122 46C152 30 172 54 164 84C160 102 166 114 174 122C150 126 136 106 138 82Z"
          fill="#4a2b1c"
        />
        <path d="M150 52C160 66 156 86 158 104" stroke="#6f4630" strokeWidth="3" fill="none" />
      </>
    ),
    clothes: (
      <>
        <path d={shoulders} fill="#e8b48c" />
        <path
          d="M44 220C46 196 56 180 68 166L80 163C82 188 118 188 120 163L132 166C144 180 154 196 156 220Z"
          fill="#ff7a14"
        />
        <path
          d="M68 166L80 163C82 188 118 188 120 163L132 166C126 200 74 200 68 166Z"
          fill="#ffffff"
          opacity="0.28"
        />
      </>
    ),
    front: (
      <>
        <path
          d="M61 94C55 60 74 37 100 37S145 60 139 94C135 78 124 66 101 62C78 66 65 78 61 94Z"
          fill="#4a2b1c"
        />
        <path d="M64 71C76 47 124 47 136 71" stroke="#2fb58a" strokeWidth="7" fill="none" />
      </>
    ),
  },
  hr: {
    skin: "#dba67c",
    shade: "#bb8258",
    brow: "#2a1c1c",
    lips: "#b8394d",
    background: "linear-gradient(160deg, #dff3ea, #a9dcc6)",
    lashes: true,
    back: (
      <path
        d="M55 96C49 56 70 32 100 32S151 56 145 96C145 122 150 142 154 158C136 170 64 170 46 158C50 142 55 122 55 96Z"
        fill="#2a1c1c"
      />
    ),
    clothes: (
      <>
        <path d={shoulders} fill="#ffffff" />
        <path d="M20 220C22 183 46 170 80 161L98 220Z" fill="#33406b" />
        <path d="M180 220C178 183 154 170 120 161L102 220Z" fill="#2c385f" />
        <path d="M80 161L72 184L84 188L95 211Z" fill="#445388" />
        <path d="M120 161L128 184L116 188L105 211Z" fill="#3d4b7c" />
      </>
    ),
    front: (
      <>
        <path
          d="M61 98C54 62 74 38 100 38S146 62 139 98C137 82 130 69 116 59C104 72 84 77 71 80C66 85 63 91 61 98Z"
          fill="#2a1c1c"
        />
        <path
          d="M76 56Q90 44 108 46"
          stroke="#553c3a"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="63" cy="108" r="3" fill="#f0b429" />
        <circle cx="137" cy="108" r="3" fill="#f0b429" />
      </>
    ),
  },
  scam: {
    skin: "#cd9669",
    shade: "#ab7349",
    brow: "#1c1c26",
    lips: "#874234",
    background: "linear-gradient(160deg, #e3e6f1, #b4bace)",
    moustache: "#1c1c26",
    clothes: (
      <>
        <path d={shoulders} fill="#5b6280" />
        <path d="M100 178v42" stroke="#474d68" strokeWidth="2" />
        <path d="M78 158L100 180L88 196L67 166Z" fill="#6b7393" />
        <path d="M122 158L100 180L112 196L133 166Z" fill="#646b8a" />
        <path d="M30 186l22-13 5 9-24 14ZM170 186l-22-13-5 9 24 14Z" fill="#474d68" />
      </>
    ),
    // A costume cap with a joke badge, so it never looks like a real uniform
    front: (
      <>
        <path
          d="M61 92C59 80 61 72 65 66L70 68C68 76 67 84 67 92ZM139 92C141 80 139 72 135 66L130 68C132 76 133 84 133 92Z"
          fill="#1c1c26"
        />
        <path d="M58 62C44 44 70 28 100 28S156 44 142 62C120 52 80 52 58 62Z" fill="#5b6280" />
        <path d="M59 61C80 51 120 51 141 61L138 72C118 63 82 63 62 72Z" fill="#343950" />
        <path d="M66 71C84 62 116 62 134 71C120 79 80 79 66 71Z" fill="#171927" />
        <circle cx="100" cy="47" r="8" fill="#ffd166" />
        <path
          d="M97 45q0-3 3-3t3 2.6q0 2-3 3.400v1.5"
          stroke="#7a5a10"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="100" cy="52" r="0.9" fill="#7a5a10" />
      </>
    ),
  },
}
